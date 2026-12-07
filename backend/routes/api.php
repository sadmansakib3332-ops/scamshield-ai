<?php

use App\Http\Controllers\Api\V1\AdminController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ScamReportController;
use App\Http\Controllers\Api\V1\ScanController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::middleware('throttle:auth')->prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    Route::middleware(['auth:sanctum', 'active.user'])->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::get('/scans', [ScanController::class, 'index']);
        Route::post('/scans', [ScanController::class, 'store'])->middleware('throttle:scans');
        Route::get('/scans/{scan}', [ScanController::class, 'show']);
        Route::delete('/scans/{scan}', [ScanController::class, 'destroy']);
        Route::delete('/scans', [ScanController::class, 'destroyAll']);

        Route::get('/reports', [ScamReportController::class, 'index']);
        Route::post('/reports', [ScamReportController::class, 'store']);

        Route::middleware('admin')->prefix('admin')->group(function (): void {
            Route::get('/analytics', [AdminController::class, 'analytics']);
            Route::get('/reports', [AdminController::class, 'reports']);
            Route::patch('/reports/{report}', [AdminController::class, 'moderate']);
            Route::get('/users', [AdminController::class, 'users']);
            Route::patch('/users/{user}', [AdminController::class, 'updateUser']);
            Route::post('/threat-feeds/sync', [AdminController::class, 'syncFeeds']);
        });
    });
});
