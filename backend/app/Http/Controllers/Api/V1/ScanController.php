<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Scanner\StoreScanRequest;
use App\Http\Resources\ScanResource;
use App\Models\Scan;
use App\Models\User;
use App\Repositories\ScanRepository;
use App\Services\Scanner\ScanOrchestratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ScanController extends Controller
{
    public function __construct(
        private readonly ScanRepository $scans,
        private readonly ScanOrchestratorService $orchestrator,
    ) {}

    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $paginator = $this->scans->paginateActiveForUser($user->id, [
            'risk_level' => is_string($request->query('risk_level')) ? $request->query('risk_level') : null,
            'search' => is_string($request->query('search')) ? $request->query('search') : null,
            'per_page' => 8,
        ]);

        return response()->json([
            'data' => ScanResource::collection($paginator->items()),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function store(StoreScanRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var array{content: string, input_type?: string|null} $validated */
        $validated = $request->validated();

        $result = $this->orchestrator->analyze(
            $user,
            $validated['content'],
            $validated['input_type'] ?? 'auto',
        );

        return response()->json([
            'data' => new ScanResource($result['scan']),
        ], $result['status']);
    }

    public function show(Scan $scan): JsonResponse
    {
        $this->authorize('view', $scan);

        if ($scan->expires_at->isPast()) {
            abort(404, 'Scan record has expired.');
        }

        return response()->json([
            'data' => new ScanResource($scan),
        ]);
    }

    public function destroy(Scan $scan): Response
    {
        $this->authorize('delete', $scan);
        $scan->delete();

        return response()->noContent();
    }

    public function destroyAll(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $this->scans->deleteAllForUser($user->id);

        return response()->noContent();
    }
}
