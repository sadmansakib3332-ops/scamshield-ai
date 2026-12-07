<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $payload_hash
 * @property string $input_type
 * @property string $detected_language
 * @property array<string, mixed> $verdict_payload
 * @property Carbon $expires_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class ScanCache extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'payload_hash',
        'input_type',
        'detected_language',
        'verdict_payload',
        'expires_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'verdict_payload' => 'array',
            'expires_at' => 'datetime',
        ];
    }
}
