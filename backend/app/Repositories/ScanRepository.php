<?php

namespace App\Repositories;

use App\Models\Scan;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;

class ScanRepository
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function createForUser(User $user, array $attributes): Scan
    {
        return $user->scans()->create($attributes);
    }

    public function findActiveById(int $id): ?Scan
    {
        return Scan::query()
            ->where('expires_at', '>', now())
            ->find($id);
    }

    /**
     * @param  array{risk_level?: string|null, search?: string|null, per_page?: int}  $filters
     * @return LengthAwarePaginator<int, Scan>
     */
    public function paginateActiveForUser(int $userId, array $filters): LengthAwarePaginator
    {
        $query = Scan::query()
            ->where('user_id', $userId)
            ->where('expires_at', '>', now())
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        $risk = $filters['risk_level'] ?? null;
        if (is_string($risk) && in_array($risk, ['low', 'medium', 'high'], true)) {
            $query->where('risk_level', $risk);
        }

        $search = $filters['search'] ?? null;
        if (is_string($search) && trim($search) !== '') {
            $term = '%'.trim($search).'%';
            $query->where(function ($q) use ($term): void {
                $q->where('sanitized_content', 'like', $term)
                    ->orWhere('scam_category', 'like', $term)
                    ->orWhere('explanation', 'like', $term);
            });
        }

        return $query->paginate($filters['per_page'] ?? 8);
    }

    public function deleteAllForUser(int $userId): int
    {
        return (int) Scan::query()->where('user_id', $userId)->delete();
    }

    public function deleteExpired(): int
    {
        return (int) Scan::query()->where('expires_at', '<=', now())->delete();
    }

    public function totalScansCount(): int
    {
        return Scan::query()->where('expires_at', '>', now())->count();
    }

    /**
     * @return array{low: int, medium: int, high: int}
     */
    public function riskBreakdown(): array
    {
        $rows = Scan::query()
            ->where('expires_at', '>', now())
            ->selectRaw('risk_level, COUNT(*) as aggregate')
            ->groupBy('risk_level')
            ->pluck('aggregate', 'risk_level');

        return [
            'low' => (int) ($rows['low'] ?? 0),
            'medium' => (int) ($rows['medium'] ?? 0),
            'high' => (int) ($rows['high'] ?? 0),
        ];
    }

    /**
     * @return array<int, array{day: string, low: int, medium: int, high: int}>
     */
    public function dailyTrend(int $days = 7): array
    {
        $start = Carbon::now()->subDays($days - 1)->startOfDay();
        $scans = Scan::query()
            ->where('expires_at', '>', now())
            ->where('created_at', '>=', $start)
            ->get(['risk_level', 'created_at']);

        $buckets = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            $key = $date->format('Y-m-d');
            $buckets[$key] = [
                'day' => $date->format('D'),
                'low' => 0,
                'medium' => 0,
                'high' => 0,
            ];
        }

        foreach ($scans as $scan) {
            $key = $scan->created_at?->format('Y-m-d');
            if ($key !== null && isset($buckets[$key]) && in_array($scan->risk_level, ['low', 'medium', 'high'], true)) {
                $buckets[$key][$scan->risk_level]++;
            }
        }

        return array_values($buckets);
    }

    /**
     * @return array<int, array{name: string, count: int}>
     */
    public function topCategories(int $limit = 5): array
    {
        return Scan::query()
            ->where('expires_at', '>', now())
            ->where('risk_level', '!=', 'low')
            ->selectRaw('scam_category, COUNT(*) as aggregate')
            ->groupBy('scam_category')
            ->orderByDesc('aggregate')
            ->limit($limit)
            ->get()
            ->map(fn (Scan $row): array => [
                'name' => $row->scam_category,
                'count' => (int) $row->getAttribute('aggregate'),
            ])
            ->values()
            ->all();
    }
}
