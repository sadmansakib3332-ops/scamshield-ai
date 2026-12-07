<?php

namespace App\Services\Scanner;

use App\Models\Scan;
use App\Models\User;
use App\Repositories\ScanCacheRepository;
use App\Repositories\ScanRepository;

class ScanOrchestratorService
{
    public function __construct(
        private readonly PiiMaskingService $piiMasking,
        private readonly UrlExtractorAndHeuristicService $urlAndHeuristics,
        private readonly ThreatIntelligenceService $threatIntelligence,
        private readonly GroqAnalyzerService $groqAnalyzer,
        private readonly ScanCacheRepository $scanCacheRepository,
        private readonly ScanRepository $scanRepository,
    ) {}

    /**
     * Orchestrate PII masking -> URL extraction & heuristics -> 12h cache / threat intel ->
     * Groq two-tier AI -> deterministic High override -> 7-day persisted Scan.
     *
     * @return array{scan: Scan, status: int}
     */
    public function analyze(User $user, string $rawContent, string $requestedInputType = 'auto'): array
    {
        // Step 1: Always mask raw PII before caching, DB persistence, logging, or external calls.
        $sanitizedContent = $this->piiMasking->mask($rawContent);

        // Step 2: Extract URLs, compute SHA-256 indicator hashes, and run lexical heuristics (no SSRF).
        $urlAnalysis = $this->urlAndHeuristics->analyze($sanitizedContent);
        $extractedUrls = $urlAnalysis['extracted_urls'];
        $hashes = $urlAnalysis['hashes'];

        $resolvedInputType = $this->urlAndHeuristics->resolveInputType(
            $requestedInputType,
            $sanitizedContent,
            $extractedUrls,
        );
        $detectedLanguage = $this->urlAndHeuristics->detectLanguage($sanitizedContent);

        // Always run local MySQL threat_indicators hash check so newly approved reports override caches.
        $localThreatCheck = $this->threatIntelligence->check($extractedUrls, $hashes, localOnly: true);

        $payloadHash = hash('sha256', "{$resolvedInputType}|{$sanitizedContent}");
        $cachedEntry = $this->scanCacheRepository->findValidByHash($payloadHash);

        if ($cachedEntry !== null) {
            /** @var array<string, mixed> $verdict */
            $verdict = $cachedEntry->verdict_payload;
            $riskLevel = (string) ($verdict['risk_level'] ?? 'low');
            $confidenceScore = (int) ($verdict['confidence_score'] ?? 80);
            $deterministicOverride = (bool) ($verdict['deterministic_override'] ?? false);
            $detectionSources = is_array($verdict['detection_sources'] ?? null)
                ? array_values(array_map('strval', $verdict['detection_sources']))
                : ['scan_cache'];
            $redFlags = is_array($verdict['red_flags'] ?? null)
                ? array_values(array_map('strval', $verdict['red_flags']))
                : [];

            if ($localThreatCheck['matched']) {
                $detectionSources = array_values(array_unique([...$detectionSources, ...$localThreatCheck['sources']]));
                if ($localThreatCheck['severity'] === 'high') {
                    $riskLevel = 'high';
                    $confidenceScore = max($confidenceScore, 97);
                    $deterministicOverride = true;
                    $redFlags = array_values(array_unique([
                        ...$redFlags,
                        ...array_map(
                            static fn (string $m): string => "Matched verified threat indicator: {$m}",
                            $localThreatCheck['matches'],
                        ),
                    ]));
                }
            }

            $scan = $this->scanRepository->createForUser($user, [
                'input_type' => $resolvedInputType,
                'sanitized_content' => $sanitizedContent,
                'extracted_urls' => $extractedUrls,
                'detected_language' => (string) ($verdict['detected_language'] ?? $detectedLanguage),
                'risk_level' => $riskLevel,
                'confidence_score' => $confidenceScore,
                'scam_category' => (string) ($verdict['scam_category'] ?? 'suspicious_message'),
                'explanation' => (string) ($verdict['explanation'] ?? ''),
                'red_flags' => $redFlags,
                'recommended_actions' => is_array($verdict['recommended_actions'] ?? null)
                    ? array_values(array_map('strval', $verdict['recommended_actions']))
                    : [],
                'detection_sources' => $detectionSources,
                'deterministic_override' => $deterministicOverride,
                'prompt_injection_flagged' => (bool) ($verdict['prompt_injection_flagged'] ?? false),
                'ai_degraded' => (bool) ($verdict['ai_degraded'] ?? false),
                'cached' => true,
                'expires_at' => now()->addDays(7),
            ]);

            return ['scan' => $scan, 'status' => 200];
        }

        // Step 3: Threat intelligence (local DB already checked + Google Safe Browsing API v5)
        $threatResult = $this->threatIntelligence->check($extractedUrls, $hashes, localOnly: false);

        // Step 4: Two-tier Groq AI evaluation
        $aiResult = $this->groqAnalyzer->analyze(
            $sanitizedContent,
            $extractedUrls,
            $urlAnalysis['flags'],
            $urlAnalysis['heuristic_risk'],
            $detectedLanguage,
        );

        $riskLevel = $aiResult['risk_level'];
        $confidenceScore = $aiResult['confidence_score'];
        $redFlags = array_values(array_unique([...$urlAnalysis['flags'], ...$aiResult['red_flags']]));
        $detectionSources = ['lexical_heuristics'];

        if ($aiResult['ai_degraded']) {
            $detectionSources[] = 'heuristics_fallback';
        } else {
            $detectionSources[] = 'groq_ai';
        }

        if ($threatResult['matched']) {
            $detectionSources = array_values(array_unique([...$detectionSources, ...$threatResult['sources']]));
        }

        // Step 5: Prompt-injection safety floor (never allow prompt injection to stay Low)
        if ($aiResult['prompt_injection_flagged'] && $riskLevel === 'low') {
            $riskLevel = 'medium';
            $confidenceScore = max($confidenceScore, 75);
        }

        // Step 6: Deterministic High override — LLM can NEVER downgrade a verified High threat match
        $deterministicOverride = false;
        if ($threatResult['matched'] && $threatResult['severity'] === 'high') {
            $riskLevel = 'high';
            $confidenceScore = max($confidenceScore, 96);
            $deterministicOverride = true;
            $redFlags = array_values(array_unique([
                ...array_map(
                    static fn (string $match): string => "Matched verified threat indicator: {$match}",
                    $threatResult['matches'],
                ),
                ...$redFlags,
            ]));
        } elseif ($threatResult['matched'] && $threatResult['severity'] === 'medium' && $riskLevel === 'low') {
            $riskLevel = 'medium';
            $confidenceScore = max($confidenceScore, 78);
        }

        $verdictPayload = [
            'detected_language' => $aiResult['detected_language'],
            'risk_level' => $riskLevel,
            'confidence_score' => $confidenceScore,
            'scam_category' => $aiResult['scam_category'],
            'explanation' => $aiResult['explanation'],
            'red_flags' => $redFlags,
            'recommended_actions' => $aiResult['recommended_actions'],
            'detection_sources' => $detectionSources,
            'deterministic_override' => $deterministicOverride,
            'prompt_injection_flagged' => $aiResult['prompt_injection_flagged'],
            'ai_degraded' => $aiResult['ai_degraded'],
        ];

        // Only cache non-degraded AI verdicts for 12 hours
        if (! $aiResult['ai_degraded']) {
            $this->scanCacheRepository->upsertCache(
                $payloadHash,
                $resolvedInputType,
                $aiResult['detected_language'],
                $verdictPayload,
                ttlHours: 12,
            );
        }

        $scan = $this->scanRepository->createForUser($user, [
            'input_type' => $resolvedInputType,
            'sanitized_content' => $sanitizedContent,
            'extracted_urls' => $extractedUrls,
            ...$verdictPayload,
            'cached' => false,
            'expires_at' => now()->addDays(7),
        ]);

        return [
            'scan' => $scan,
            'status' => $aiResult['ai_degraded'] ? 200 : 201,
        ];
    }
}
