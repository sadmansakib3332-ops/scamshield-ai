<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModerateScamReportRequest;
use App\Http\Requests\Admin\UpdateUserAccessRequest;
use App\Http\Resources\AdminAnalyticsResource;
use App\Http\Resources\ScamReportResource;
use App\Http\Resources\UserResource;
use App\Models\ScamReport;
use App\Models\User;
use App\Repositories\ScamReportRepository;
use App\Repositories\ScanRepository;
use App\Repositories\ThreatIndicatorRepository;
use App\Repositories\UserRepository;
use App\Services\Scanner\ThreatFeedSyncService;
use App\Services\Scanner\UrlExtractorAndHeuristicService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function __construct(
        private readonly ScanRepository $scans,
        private readonly ScamReportRepository $reports,
        private readonly ThreatIndicatorRepository $indicators,
        private readonly UserRepository $users,
        private readonly UrlExtractorAndHeuristicService $urlService,
        private readonly ThreatFeedSyncService $feedSync,
    ) {}

    public function analytics(): JsonResponse
    {
        return response()->json([
            'data' => new AdminAnalyticsResource([
                'total_scans' => $this->scans->totalScansCount(),
                'risk_breakdown' => $this->scans->riskBreakdown(),
                'daily_trend' => $this->scans->dailyTrend(7),
                'top_categories' => $this->scans->topCategories(5),
                'pending_reports' => $this->reports->pendingCount(),
                'active_threat_indicators' => $this->indicators->activeCount(),
                'last_feed_sync_at' => $this->indicators->lastFeedSyncAt(),
            ]),
        ]);
    }

    public function reports(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $filter = is_string($status) && $status !== '' ? $status : 'pending';

        return response()->json([
            'data' => ScamReportResource::collection($this->reports->listByStatus($filter)),
        ]);
    }

    public function moderate(ModerateScamReportRequest $request, ScamReport $report): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var array{action: string, severity?: string|null, admin_notes?: string|null} $validated */
        $validated = $request->validated();

        $approved = $validated['action'] === 'approve';
        $severity = $validated['severity'] ?? 'high';

        $report->status = $approved ? 'approved' : 'rejected';
        $report->reviewed_by = $admin->id;
        $report->reviewed_at = now();
        $report->admin_notes = $validated['admin_notes'] ?? null;
        $report->save();

        if ($approved) {
            $candidates = $this->urlService->extractUrls($report->sanitized_payload);
            if ($report->extracted_url !== null) {
                $candidates[] = $report->extracted_url;
            }

            if ($candidates === [] && $report->report_type === 'url') {
                $raw = trim((string) strtok($report->sanitized_payload, " \t\n\r"));
                if ($raw !== '') {
                    $candidates[] = str_starts_with($raw, 'http') ? $raw : "https://{$raw}";
                }
            }

            foreach (array_unique($candidates) as $candidateUrl) {
                $analysis = $this->urlService->analyze($candidateUrl);
                foreach ($analysis['indicator_entries'] as $entry) {
                    $this->indicators->upsertIndicator([
                        'indicator_type' => $entry['type'],
                        'raw_value' => $entry['value'],
                        'indicator_hash' => $entry['hash'],
                        'source' => 'community_approved',
                        'severity' => $severity,
                        'is_active' => true,
                    ]);
                }
            }
        }

        $report->load('user');

        return response()->json([
            'data' => new ScamReportResource($report),
        ]);
    }

    public function users(Request $request): JsonResponse
    {
        $search = is_string($request->query('search')) ? $request->query('search') : null;

        return response()->json([
            'data' => UserResource::collection($this->users->listWithSearch($search)),
        ]);
    }

    public function updateUser(UpdateUserAccessRequest $request, User $user): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        if ($user->id === $admin->id) {
            return response()->json([
                'message' => 'You cannot change your own access.',
            ], 422);
        }

        /** @var array{is_active?: bool, role?: string} $validated */
        $validated = $request->validated();

        $updated = $this->users->updateAccess($user, $validated);
        if (! $updated->is_active) {
            $updated->tokens()->delete();
        }

        return response()->json([
            'data' => new UserResource($updated),
        ]);
    }

    public function syncFeeds(): JsonResponse
    {
        return response()->json([
            'data' => $this->feedSync->sync(),
        ]);
    }
}
