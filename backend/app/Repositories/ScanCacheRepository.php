<?php

namespace App\Repositories;

use App\Models\ScanCache;

class ScanCacheRepository
{
    public function findValidByHash(string $payloadHash): ?ScanCache
    {
        return ScanCache::query()
            ->where('payload_hash', $payloadHash)
            ->where('expires_at', '>', now())
            ->first();
    }

    /**
     * @param  array<string, mixed>  $verdictPayload
     */
    public function upsertCache(
        string $payloadHash,
        string $inputType,
        string $detectedLanguage,
        array $verdictPayload,
        int $ttlHours = 12,
    ): ScanCache {
        return ScanCache::query()->updateOrCreate(
            ['payload_hash' => $payloadHash],
            [
                'input_type' => $inputType,
                'detected_language' => $detectedLanguage,
                'verdict_payload' => $verdictPayload,
                'expires_at' => now()->addHours($ttlHours),
            ],
        );
    }

    public function deleteExpired(): int
    {
        return (int) ScanCache::query()->where('expires_at', '<=', now())->delete();
    }
}
