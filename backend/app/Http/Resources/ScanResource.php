<?php

namespace App\Http\Resources;

use App\Models\Scan;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Scan
 */
class ScanResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'input_type' => $this->input_type,
            'sanitized_content' => $this->sanitized_content,
            'extracted_urls' => $this->extracted_urls ?? [],
            'detected_language' => $this->detected_language,
            'risk_level' => $this->risk_level,
            'confidence_score' => $this->confidence_score,
            'scam_category' => $this->scam_category,
            'explanation' => $this->explanation,
            'red_flags' => $this->red_flags ?? [],
            'recommended_actions' => $this->recommended_actions ?? [],
            'detection_sources' => $this->detection_sources ?? [],
            'deterministic_override' => (bool) $this->deterministic_override,
            'prompt_injection_flagged' => (bool) $this->prompt_injection_flagged,
            'ai_degraded' => (bool) $this->ai_degraded,
            'cached' => (bool) $this->cached,
            'expires_at' => $this->expires_at->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
