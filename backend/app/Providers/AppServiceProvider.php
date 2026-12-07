<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureRateLimiting();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );
    }

    protected function configureRateLimiting(): void
    {
        RateLimiter::for('scans', function (Request $request): Limit {
            $user = $request->user();
            $key = $user !== null ? (string) $user->id : (string) $request->ip();

            return Limit::perMinute(20)
                ->by($key)
                ->response(function () {
                    return response()->json([
                        'message' => 'Too many scan requests. Please wait before scanning again.',
                    ], 429);
                });
        });

        RateLimiter::for('auth', function (Request $request): Limit {
            return Limit::perMinute(10)
                ->by((string) $request->ip())
                ->response(function () {
                    return response()->json([
                        'message' => 'Too many authentication attempts. Please wait a moment and try again.',
                    ], 429);
                });
        });
    }
}
