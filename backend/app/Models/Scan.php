<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $user_id
 * @property string $input_type
 * @property string $sanitized_content
 * @property array<int, string> $extracted_urls
 * @property string $detected_language
 * @property string $risk_level
 * @property int $confidence_score
 * @property string $scam_category
 * @property string $explanation
 * @property array<int, string> $red_flags
 * @property array<int, string> $recommended_actions
 * @property array<int, string> $detection_sources
 * @property bool $deterministic_override
 * @property bool $prompt_injection_flagged
 * @property bool $ai_degraded
 * @property bool $cached
 * @property CarbonInterface $expires_at
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class Scan extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'user_id',
        'input_type',
        'sanitized_content',
        'extracted_urls',
        'detected_language',
        'risk_level',
        'confidence_score',
        'scam_category',
        'explanation',
        'red_flags',
        'recommended_actions',
        'detection_sources',
        'deterministic_override',
        'prompt_injection_flagged',
        'ai_degraded',
        'cached',
        'expires_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'extracted_urls' => 'array',
            'confidence_score' => 'integer',
            'red_flags' => 'array',
            'recommended_actions' => 'array',
            'detection_sources' => 'array',
            'deterministic_override' => 'boolean',
            'prompt_injection_flagged' => 'boolean',
            'ai_degraded' => 'boolean',
            'cached' => 'boolean',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @param  Builder<Scan>  $query
     * @return Builder<Scan>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('expires_at', '>', now());
    }
}
