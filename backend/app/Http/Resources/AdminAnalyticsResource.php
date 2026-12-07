<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminAnalyticsResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var array<string, mixed> $payload */
        $payload = is_array($this->resource) ? $this->resource : [];

        return [
            'total_scans' => $payload['total_scans'] ?? 0,
            'risk_breakdown' => $payload['risk_breakdown'] ?? ['low' => 0, 'medium' => 0, 'high' => 0],
            'daily_trend' => $payload['daily_trend'] ?? [],
            'top_categories' => $payload['top_categories'] ?? [],
            'pending_reports' => $payload['pending_reports'] ?? 0,
            'active_threat_indicators' => $payload['active_threat_indicators'] ?? 0,
            'last_feed_sync_at' => $payload['last_feed_sync_at'] ?? null,
        ];
    }
}
