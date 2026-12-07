<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SplFileInfo;

class FrontendController extends Controller
{
    /**
     * Serve the compiled ScamShield AI single-page application entry HTML.
     * In local development, automatically rebuild when frontend sources change.
     */
    public function __invoke(): Response
    {
        $spaEntry = public_path('spa.html');

        if (app()->isLocal() && ! app()->runningUnitTests()) {
            $this->ensureFreshFrontendBuild($spaEntry);
        }

        if (! File::exists($spaEntry)) {
            abort(503, 'Frontend build not found. Run npm run build inside frontend/.');
        }

        return response(File::get($spaEntry), 200, [
            'Content-Type' => 'text/html; charset=UTF-8',
        ]);
    }

    private function ensureFreshFrontendBuild(string $spaEntry): void
    {
        $frontendDir = realpath(base_path('../frontend'));

        if ($frontendDir === false) {
            return;
        }

        $buildScript = $frontendDir.DIRECTORY_SEPARATOR.'scripts'.DIRECTORY_SEPARATOR.'build-laravel.mjs';

        if (! is_file($buildScript)) {
            return;
        }

        if (! $this->isBuildStale($frontendDir, $spaEntry)) {
            return;
        }

        $lockFile = storage_path('framework/frontend-build.lock');
        File::ensureDirectoryExists(dirname($lockFile));

        $handle = fopen($lockFile, 'c');

        if ($handle === false) {
            return;
        }

        try {
            if (! flock($handle, LOCK_EX)) {
                return;
            }

            clearstatcache(true, $spaEntry);

            $this->rebuildIfStale($frontendDir, $buildScript, $spaEntry);
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
        }
    }

    private function rebuildIfStale(string $frontendDir, string $buildScript, string $spaEntry): void
    {
        if (! $this->isBuildStale($frontendDir, $spaEntry)) {
            return;
        }

        $process = Process::path($frontendDir)->timeout(120);

        if (PHP_OS_FAMILY === 'Windows') {
            $systemRoot = getenv('SystemRoot') ?: getenv('SYSTEMROOT') ?: 'C:\\Windows';
            $tempDir = getenv('TEMP') ?: getenv('TMP') ?: sys_get_temp_dir();
            $systemDrive = getenv('SystemDrive') ?: substr($systemRoot, 0, 2);

            $process = $process->env([
                'SystemRoot' => $systemRoot,
                'SYSTEMROOT' => $systemRoot,
                'WINDIR' => $systemRoot,
                'SystemDrive' => $systemDrive,
                'TEMP' => $tempDir,
                'TMP' => $tempDir,
                'LOCALAPPDATA' => $tempDir,
                'NODE_COMPILE_CACHE' => $tempDir.DIRECTORY_SEPARATOR.'node-compile-cache',
            ]);
        }

        $result = $process->run(['node', $buildScript]);

        if (! $result->successful()) {
            abort(500, 'Automatic frontend build failed: '.trim($result->errorOutput() ?: $result->output()));
        }
    }

    private function isBuildStale(string $frontendDir, string $spaEntry): bool
    {
        if (! is_file($spaEntry)) {
            return true;
        }

        $builtMtime = filemtime($spaEntry);

        if ($builtMtime === false) {
            return true;
        }

        return $this->latestSourceMtime($frontendDir) > $builtMtime;
    }

    private function latestSourceMtime(string $frontendDir): int
    {
        $latest = 0;

        $watchFiles = [
            $frontendDir.DIRECTORY_SEPARATOR.'package.json',
            $frontendDir.DIRECTORY_SEPARATOR.'vite.config.ts',
            $frontendDir.DIRECTORY_SEPARATOR.'index.html',
        ];

        foreach ($watchFiles as $file) {
            if (is_file($file)) {
                $mtime = filemtime($file);
                if ($mtime !== false && $mtime > $latest) {
                    $latest = $mtime;
                }
            }
        }

        $watchDirs = [
            $frontendDir.DIRECTORY_SEPARATOR.'src',
            $frontendDir.DIRECTORY_SEPARATOR.'public',
        ];

        foreach ($watchDirs as $dir) {
            if (! is_dir($dir)) {
                continue;
            }

            $iterator = new RecursiveIteratorIterator(
                new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
            );

            foreach ($iterator as $item) {
                if (! $item instanceof SplFileInfo || ! $item->isFile()) {
                    continue;
                }

                $mtime = $item->getMTime();
                if ($mtime > $latest) {
                    $latest = $mtime;
                }
            }
        }

        return $latest;
    }
}
