<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $indicator_type
 * @property string $raw_value
 * @property string $indicator_hash
 * @property string $source
 * @property string $severity
 * @property bool $is_active
 * @property Carbon $last_seen_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class ThreatIndicator extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'indicator_type',
        'raw_value',
        'indicator_hash',
        'source',
        'severity',
        'is_active',
        'last_seen_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'last_seen_at' => 'datetime',
        ];
    }
}
