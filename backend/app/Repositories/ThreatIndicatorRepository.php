<?php

namespace App\Repositories;

use App\Models\ThreatIndicator;
use Illuminate\Database\Eloquent\Collection;

class ThreatIndicatorRepository
{
    /**
     * @param  array<int, string>  $hashes
     * @return Collection<int, ThreatIndicator>
     */
    public function findActiveByHashes(array $hashes): Collection
    {
        if ($hashes === []) {
            return new Collection;
        }

        return ThreatIndicator::query()
            ->where('is_active', true)
            ->whereIn('indicator_hash', $hashes)
            ->get();
    }

    /**
     * @param  array{indicator_type: string, raw_value: string, indicator_hash: string, source: string, severity: string, is_active?: bool}  $data
     */
    public function upsertIndicator(array $data): ThreatIndicator
    {
        return ThreatIndicator::query()->updateOrCreate(
            ['indicator_hash' => $data['indicator_hash']],
            [
                'indicator_type' => $data['indicator_type'],
                'raw_value' => $data['raw_value'],
                'source' => $data['source'],
                'severity' => $data['severity'],
                'is_active' => $data['is_active'] ?? true,
                'last_seen_at' => now(),
            ],
        );
    }

    public function activeCount(): int
    {
        return ThreatIndicator::query()->where('is_active', true)->count();
    }

    public function lastFeedSyncAt(): ?string
    {
        $latest = ThreatIndicator::query()
            ->whereIn('source', ['phishtank', 'openphish'])
            ->max('last_seen_at');

        if ($latest === null) {
            $latest = ThreatIndicator::query()->max('last_seen_at');
        }

        return $latest !== null ? (string) $latest : null;
    }
}
