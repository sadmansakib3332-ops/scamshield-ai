<?php

namespace App\Services\Scanner;

use App\Repositories\ThreatIndicatorRepository;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class ThreatIntelligenceService
{
    public function __construct(
        private readonly ThreatIndicatorRepository $threatIndicatorRepository,
    ) {}

    /**
     * Check local MySQL threat_indicators hashes and optionally Google Safe Browsing API v5.
     * Never throws on external outage; logs warnings without raw PII.
     *
     * @param  list<string>  $urls
     * @param  list<string>  $hashes
     * @return array{
     *     matched: bool,
     *     severity: string,
     *     sources: list<string>,
     *     matches: list<string>
     * }
     */
    public function check(array $urls, array $hashes, bool $localOnly = false): array
    {
        $matched = false;
        $severity = 'none';
        $sources = [];
        $matches = [];

        $localIndicators = $this->threatIndicatorRepository->findActiveByHashes($hashes);
        foreach ($localIndicators as $indicator) {
            $matched = true;
            $sources[] = $indicator->source;
            $matches[] = $indicator->raw_value;
            if ($indicator->severity === 'high') {
                $severity = 'high';
            } elseif ($severity !== 'high') {
                $severity = 'medium';
            }
        }

        if (! $localOnly && $urls !== []) {
            $safeBrowsingHits = $this->queryGoogleSafeBrowsing($urls);
            if ($safeBrowsingHits !== []) {
                $matched = true;
                $severity = 'high';
                $sources[] = 'google_safe_browsing';
                $matches = array_merge($matches, $safeBrowsingHits);
            }
        }

        return [
            'matched' => $matched,
            'severity' => $severity,
            'sources' => array_values(array_unique($sources)),
            'matches' => array_values(array_unique($matches)),
        ];
    }

    /**
     * @param  list<string>  $urls
     * @return list<string>
     */
    private function queryGoogleSafeBrowsing(array $urls): array
    {
        $enabled = (bool) config('services.google_safe_browsing.enabled', true);
        $apiKey = (string) config('services.google_safe_browsing.api_key', '');
        if (! $enabled || trim($apiKey) === '') {
            return [];
        }

        $timeout = (int) config('services.google_safe_browsing.timeout', 4);
        $endpoint = 'https://safebrowsing.googleapis.com/v5/urls:search';

        try {
            $query = http_build_query(['key' => $apiKey]);
            foreach ($urls as $url) {
                $query .= '&urls='.rawurlencode($url);
            }

            $response = Http::timeout($timeout)->get("{$endpoint}?{$query}");
            if (! $response->successful()) {
                Log::warning('Google Safe Browsing API returned non-success status.', [
                    'status' => $response->status(),
                ]);

                return [];
            }

            /** @var array<string, mixed> $body */
            $body = $response->json() ?? [];
            $threats = $body['threats'] ?? [];
            if (! is_array($threats)) {
                return [];
            }

            $flaggedUrls = [];
            foreach ($threats as $threat) {
                if (is_array($threat) && isset($threat['url']) && is_string($threat['url'])) {
                    $flaggedUrls[] = $threat['url'];
                }
            }

            return $flaggedUrls;
        } catch (Throwable $e) {
            Log::warning('Google Safe Browsing lookup skipped after error.', [
                'exception' => $e->getMessage(),
            ]);

            return [];
        }
    }
}
