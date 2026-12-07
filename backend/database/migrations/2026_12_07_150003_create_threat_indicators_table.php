<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('threat_indicators', function (Blueprint $table): void {
            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_unicode_ci';

            $table->id();
            $table->enum('indicator_type', ['url', 'domain']);
            $table->text('raw_value');
            $table->char('indicator_hash', 64)->unique();
            $table->enum('source', [
                'phishtank',
                'openphish',
                'google_safe_browsing',
                'community_approved',
                'admin_manual',
            ]);
            $table->enum('severity', ['medium', 'high'])->default('high');
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_seen_at');
            $table->timestamps();

            $table->index(['is_active', 'source']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('threat_indicators');
    }
};
