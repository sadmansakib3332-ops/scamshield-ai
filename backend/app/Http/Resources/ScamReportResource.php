<?php

namespace App\Http\Resources;

use App\Models\ScamReport;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ScamReport
 */
class ScamReportResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'report_type' => $this->report_type,
            'payload' => $this->sanitized_payload,
            'user_notes' => $this->user_notes ?? '',
            'scan_id' => $this->scan_id,
            'status' => $this->status,
            'reporter_email' => $this->user->email,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
