<?php

namespace App\Repositories;

use App\Models\ScamReport;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class ScamReportRepository
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function createReport(User $user, array $data): ScamReport
    {
        return $user->scamReports()->create($data);
    }

    /**
     * @return Collection<int, ScamReport>
     */
    public function listForUser(int $userId): Collection
    {
        return ScamReport::query()
            ->with('user')
            ->where('user_id', $userId)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @return Collection<int, ScamReport>
     */
    public function listByStatus(?string $status = 'pending'): Collection
    {
        $query = ScamReport::query()
            ->with('user')
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if ($status !== null && in_array($status, ['pending', 'approved', 'rejected'], true)) {
            $query->where('status', $status);
        }

        return $query->get();
    }

    public function pendingCount(): int
    {
        return ScamReport::query()->where('status', 'pending')->count();
    }
}
