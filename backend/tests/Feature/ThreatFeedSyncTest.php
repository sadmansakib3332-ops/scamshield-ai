<?php

namespace Tests\Feature;

use App\Models\ThreatIndicator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ThreatFeedSyncTest extends TestCase
{
    use RefreshDatabase;

    public function test_syncs_openphish_and_phishtank_feeds_idempotently(): void
    {
        config()->set('services.threat_feeds.openphish_url', 'https://feeds.test/openphish.txt');
        config()->set('services.threat_feeds.phishtank_url', 'https://feeds.test/phishtank.json');

        Http::fake([
            'https://feeds.test/openphish.txt' => Http::response(
                "https://phish-one.xyz/login\nhttp://BDPOST-FEE.XYZ/pay\n",
                200,
            ),
            'https://feeds.test/phishtank.json' => Http::response([
                ['url' => 'https://bkash-steal.top/otp'],
                ['url' => 'https://phish-one.xyz/login'],
            ], 200),
        ]);

        $this->artisan('threat-feeds:sync')->assertExitCode(0);

        $this->assertDatabaseCount('threat_indicators', 3);
        $this->assertDatabaseHas('threat_indicators', [
            'indicator_hash' => hash('sha256', 'http://bdpost-fee.xyz/pay'),
            'source' => 'openphish',
            'severity' => 'high',
        ]);
        $this->assertDatabaseHas('threat_indicators', [
            'indicator_hash' => hash('sha256', 'https://bkash-steal.top/otp'),
            'source' => 'phishtank',
            'severity' => 'high',
        ]);

        $this->artisan('threat-feeds:sync')->assertExitCode(0);
        $this->assertSame(3, ThreatIndicator::query()->count());
    }

    public function test_handles_feed_outages_gracefully(): void
    {
        config()->set('services.threat_feeds.openphish_url', 'https://feeds.test/down.txt');
        config()->set('services.threat_feeds.phishtank_url', '');

        Http::fake([
            'https://feeds.test/down.txt' => Http::response('Service Unavailable', 503),
        ]);

        $this->artisan('threat-feeds:sync')->assertExitCode(0);
        $this->assertDatabaseCount('threat_indicators', 0);
    }
}
