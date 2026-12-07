<?php

namespace App\Console\Commands;

use App\Repositories\ScanCacheRepository;
use App\Repositories\ScanRepository;
use Illuminate\Console\Command;

class PruneExpiredScansCommand extends Command
{
    protected $signature = 'scans:prune-expired';

    protected $description = 'Permanently delete expired scans and scan_caches rows';

    public function handle(ScanRepository $scans, ScanCacheRepository $caches): int
    {
        $deletedScans = $scans->deleteExpired();
        $deletedCaches = $caches->deleteExpired();

        $this->info("Pruned {$deletedScans} expired scans and {$deletedCaches} expired scan caches.");

        return self::SUCCESS;
    }
}
