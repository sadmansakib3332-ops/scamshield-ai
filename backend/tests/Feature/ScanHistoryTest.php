<?php

namespace Tests\Feature;

use App\Models\Scan;
use App\Models\ScanCache;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScanHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_filter_view_and_delete_own_scans_with_idor_protection(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $highScan = Scan::query()->create([
            'user_id' => $owner->id,
            'input_type' => 'text',
            'sanitized_content' => 'High risk scam message',
            'extracted_urls' => [],
            'detected_language' => 'en',
            'risk_level' => 'high',
            'confidence_score' => 95,
            'scam_category' => 'credential_theft',
            'explanation' => 'High risk explanation',
            'red_flags' => ['Urgency'],
            'recommended_actions' => ['Ignore'],
            'detection_sources' => ['heuristics_fallback'],
            'deterministic_override' => false,
            'prompt_injection_flagged' => false,
            'ai_degraded' => false,
            'cached' => false,
            'expires_at' => now()->addDays(7),
        ]);

        $lowScan = Scan::query()->create([
            'user_id' => $owner->id,
            'input_type' => 'text',
            'sanitized_content' => 'Team meeting tomorrow',
            'extracted_urls' => [],
            'detected_language' => 'en',
            'risk_level' => 'low',
            'confidence_score' => 92,
            'scam_category' => 'benign',
            'explanation' => 'Safe message',
            'red_flags' => [],
            'recommended_actions' => [],
            'detection_sources' => ['groq_ai'],
            'deterministic_override' => false,
            'prompt_injection_flagged' => false,
            'ai_degraded' => false,
            'cached' => false,
            'expires_at' => now()->addDays(7),
        ]);

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/v1/scans?risk_level=high')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $highScan->id);

        $this->actingAs($otherUser, 'sanctum')
            ->getJson("/api/v1/scans/{$highScan->id}")
            ->assertStatus(403);

        $this->actingAs($otherUser, 'sanctum')
            ->deleteJson("/api/v1/scans/{$highScan->id}")
            ->assertStatus(403);

        $this->actingAs($owner, 'sanctum')
            ->deleteJson("/api/v1/scans/{$highScan->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('scans', ['id' => $highScan->id]);
        $this->assertDatabaseHas('scans', ['id' => $lowScan->id]);

        $this->actingAs($owner, 'sanctum')
            ->deleteJson('/api/v1/scans')
            ->assertNoContent();

        $this->assertDatabaseCount('scans', 0);
    }

    public function test_expired_scans_are_hidden_immediately_and_pruned_by_command(): void
    {
        $user = User::factory()->create();

        $scan = Scan::query()->create([
            'user_id' => $user->id,
            'input_type' => 'text',
            'sanitized_content' => 'Old scan',
            'extracted_urls' => [],
            'detected_language' => 'en',
            'risk_level' => 'low',
            'confidence_score' => 90,
            'scam_category' => 'benign',
            'explanation' => 'Safe',
            'red_flags' => [],
            'recommended_actions' => [],
            'detection_sources' => ['groq_ai'],
            'deterministic_override' => false,
            'prompt_injection_flagged' => false,
            'ai_degraded' => false,
            'cached' => false,
            'expires_at' => now()->addDays(7),
        ]);

        ScanCache::query()->create([
            'payload_hash' => hash('sha256', 'text|Old scan'),
            'input_type' => 'text',
            'detected_language' => 'en',
            'verdict_payload' => ['risk_level' => 'low'],
            'expires_at' => now()->addHours(12),
        ]);

        $this->travel(8)->days();

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/scans')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->actingAs($user, 'sanctum')
            ->getJson("/api/v1/scans/{$scan->id}")
            ->assertStatus(404);

        $this->artisan('scans:prune-expired')->assertExitCode(0);

        $this->assertDatabaseCount('scans', 0);
        $this->assertDatabaseCount('scan_caches', 0);
    }
}
