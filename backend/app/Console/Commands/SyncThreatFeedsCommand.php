<?php

namespace App\Console\Commands;

use App\Services\Scanner\ThreatFeedSyncService;
use Illuminate\Console\Command;

class SyncThreatFeedsCommand extends Command
{
    protected $signature = 'threat-feeds:sync';

    protected $description = 'Sync PhishTank and OpenPhish URLs into threat_indicators';

    public function handle(ThreatFeedSyncService $syncService): int
    {
        $result = $syncService->sync();
        $this->info("Synced {$result['synced_count']} threat indicators at {$result['synced_at']}.");

        return self::SUCCESS;
    }
}
