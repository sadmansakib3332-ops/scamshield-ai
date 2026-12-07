<?php

namespace App\Services\Scanner;

use App\Repositories\ThreatIndicatorRepository;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class ThreatFeedSyncService
{
    public function __construct(
        private readonly ThreatIndicatorRepository $threatIndicatorRepository,
        private readonly UrlExtractorAndHeuristicService $urlService,
    ) {}

    /**
     * Ingest external PhishTank and OpenPhish URLs, canonicalize, compute CHAR(64) SHA-256
     * indicator_hash, and upsert into threat_indicators.
     *
     * @return array{synced_count: int, synced_at: string}
     */
    public function sync(): array
    {
        $syncedCount = 0;

        $openPhishUrl = (string) config('services.threat_feeds.openphish_url', '');
        if (trim($openPhishUrl) !== '') {
            $syncedCount += $this->ingestPlainFeed($openPhishUrl, 'openphish');
        }

        $phishTankUrl = (string) config('services.threat_feeds.phishtank_url', '');
        if (trim($phishTankUrl) !== '') {
            $syncedCount += $this->ingestPhishTankFeed($phishTankUrl);
        }

        return [
            'synced_count' => $syncedCount,
            'synced_at' => now()->toIso8601String(),
        ];
    }

    private function ingestPlainFeed(string $feedUrl, string $source): int
    {
        try {
            $response = Http::timeout(10)->get($feedUrl);
            if (! $response->successful()) {
                Log::warning("Threat feed {$source} returned HTTP {$response->status()}.");

                return 0;
            }

            $lines = preg_split('/\r\n|\r|\n/', $response->body()) ?: [];

            return $this->upsertUrls($lines, $source);
        } catch (Throwable $e) {
            Log::warning("Threat feed {$source} sync failed.", ['exception' => $e->getMessage()]);

            return 0;
        }
    }

    private function ingestPhishTankFeed(string $feedUrl): int
    {
        try {
            $response = Http::timeout(10)->get($feedUrl);
            if (! $response->successful()) {
                Log::warning("Threat feed phishtank returned HTTP {$response->status()}.");

                return 0;
            }

            $body = trim($response->body());
            if ($body === '') {
                return 0;
            }

            $decoded = json_decode($body, true);
            $urls = [];
            if (is_array($decoded)) {
                foreach ($decoded as $entry) {
                    if (is_array($entry) && isset($entry['url']) && is_string($entry['url'])) {
                        $urls[] = $entry['url'];
                    } elseif (is_string($entry)) {
                        $urls[] = $entry;
                    }
                }
            } else {
                $lines = preg_split('/\r\n|\r|\n/', $body) ?: [];
                foreach ($lines as $line) {
                    $columns = str_getcsv($line);
                    foreach ($columns as $cell) {
                        if (is_string($cell) && str_starts_with(trim($cell), 'http')) {
                            $urls[] = trim($cell);
                            break;
                        }
                    }
                }
            }

            return $this->upsertUrls($urls, 'phishtank');
        } catch (Throwable $e) {
            Log::warning('Threat feed phishtank sync failed.', ['exception' => $e->getMessage()]);

            return 0;
        }
    }

    /**
     * @param  array<int, string>  $rawUrls
     */
    private function upsertUrls(array $rawUrls, string $source): int
    {
        $count = 0;

        foreach ($rawUrls as $rawUrl) {
            $trimmed = trim($rawUrl);
            if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                continue;
            }

            $canonical = $this->urlService->canonicalizeUrl($trimmed);
            if ($canonical === null) {
                continue;
            }

            $this->threatIndicatorRepository->upsertIndicator([
                'indicator_type' => 'url',
                'raw_value' => $canonical,
                'indicator_hash' => hash('sha256', $canonical),
                'source' => $source,
                'severity' => 'high',
                'is_active' => true,
            ]);
            $count++;
        }

        return $count;
    }
}
