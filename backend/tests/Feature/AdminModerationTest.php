<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AdminModerationTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_access_admin_endpoints(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/admin/analytics')
            ->assertStatus(403);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/admin/reports')
            ->assertStatus(403);
    }

    public function test_report_submission_and_admin_approval_promotes_threat_indicator(): void
    {
        config()->set('services.groq.api_key', '');
        config()->set('services.google_safe_browsing.enabled', false);

        $reporter = User::factory()->create(['role' => 'user']);
        $admin = User::factory()->admin()->create();

        $reportRes = $this->actingAs($reporter, 'sanctum')->postJson('/api/v1/reports', [
            'report_type' => 'url',
            'payload' => 'Check https://new-phish-domain.test/auth call 01712345678',
            'user_notes' => 'Email me at victim@example.com',
        ]);

        $reportRes->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $this->assertStringContainsString('[REDACTED_PHONE]', (string) $reportRes->json('data.payload'));
        $this->assertStringContainsString('[REDACTED_EMAIL]', (string) $reportRes->json('data.user_notes'));

        $reportId = (int) $reportRes->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/reports?status=pending')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/reports/{$reportId}", [
                'action' => 'approve',
                'severity' => 'high',
                'admin_notes' => 'Confirmed phishing domain.',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'approved');

        $this->assertDatabaseHas('threat_indicators', [
            'indicator_hash' => hash('sha256', 'new-phish-domain.test'),
            'source' => 'community_approved',
            'severity' => 'high',
            'is_active' => true,
        ]);

        $scanRes = $this->actingAs($reporter, 'sanctum')->postJson('/api/v1/scans', [
            'content' => 'https://new-phish-domain.test/auth',
            'input_type' => 'url',
        ]);

        $scanRes->assertOk()
            ->assertJsonPath('data.risk_level', 'high')
            ->assertJsonPath('data.deterministic_override', true);
    }

    public function test_admin_can_manage_users_view_analytics_and_sync_feeds(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->create(['name' => 'Target User', 'is_active' => true]);

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/users/{$admin->id}", ['role' => 'user'])
            ->assertStatus(422);

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/users/{$target->id}", [
                'is_active' => false,
                'role' => 'admin',
            ])
            ->assertOk()
            ->assertJsonPath('data.is_active', false)
            ->assertJsonPath('data.role', 'admin');

        config()->set('services.threat_feeds.openphish_url', 'https://feeds.test/openphish.txt');
        config()->set('services.threat_feeds.phishtank_url', '');
        Http::fake([
            'https://feeds.test/openphish.txt' => Http::response("https://feed-phish.xyz/login\n", 200),
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/threat-feeds/sync')
            ->assertOk()
            ->assertJsonPath('data.synced_count', 1);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/analytics')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'total_scans',
                    'risk_breakdown' => ['low', 'medium', 'high'],
                    'daily_trend',
                    'top_categories',
                    'pending_reports',
                    'active_threat_indicators',
                    'last_feed_sync_at',
                ],
            ]);
    }
}
