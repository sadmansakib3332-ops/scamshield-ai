<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Reports\StoreScamReportRequest;
use App\Http\Resources\ScamReportResource;
use App\Models\Scan;
use App\Models\User;
use App\Repositories\ScamReportRepository;
use App\Services\Scanner\PiiMaskingService;
use App\Services\Scanner\UrlExtractorAndHeuristicService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScamReportController extends Controller
{
    public function __construct(
        private readonly ScamReportRepository $reports,
        private readonly PiiMaskingService $piiMasking,
        private readonly UrlExtractorAndHeuristicService $urlService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'data' => ScamReportResource::collection($this->reports->listForUser($user->id)),
        ]);
    }

    public function store(StoreScamReportRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var array{report_type: string, payload: string, user_notes?: string|null, scan_id?: int|null} $validated */
        $validated = $request->validated();

        $scanId = $validated['scan_id'] ?? null;
        if ($scanId !== null) {
            $scan = Scan::query()->find($scanId);
            if ($scan !== null && $scan->user_id !== $user->id) {
                return response()->json([
                    'message' => 'You cannot link another user\'s scan.',
                ], 403);
            }
        }

        $sanitizedPayload = $this->piiMasking->mask($validated['payload']);
        $sanitizedNotes = isset($validated['user_notes']) && trim($validated['user_notes']) !== ''
            ? $this->piiMasking->mask($validated['user_notes'])
            : null;

        $urls = $this->urlService->extractUrls($sanitizedPayload);
        $extractedUrl = $urls[0] ?? null;

        if ($extractedUrl === null && $validated['report_type'] === 'url') {
            $candidate = trim((string) strtok($sanitizedPayload, " \t\n\r"));
            if ($candidate !== '') {
                $extractedUrl = str_starts_with($candidate, 'http') ? $candidate : "https://{$candidate}";
            }
        }

        $canonicalUrl = $extractedUrl !== null ? $this->urlService->canonicalizeUrl($extractedUrl) : null;
        $indicatorHash = $canonicalUrl !== null ? hash('sha256', $canonicalUrl) : null;

        $report = $this->reports->createReport($user, [
            'scan_id' => $scanId,
            'report_type' => $validated['report_type'],
            'sanitized_payload' => $sanitizedPayload,
            'extracted_url' => $canonicalUrl,
            'indicator_hash' => $indicatorHash,
            'user_notes' => $sanitizedNotes,
            'status' => 'pending',
        ]);

        $report->load('user');

        return response()->json([
            'data' => new ScamReportResource($report),
        ], 201);
    }
}
