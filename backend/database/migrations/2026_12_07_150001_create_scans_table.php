<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scans', function (Blueprint $table): void {
            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_unicode_ci';

            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->enum('input_type', ['url', 'text', 'email', 'mixed']);
            $table->text('sanitized_content');
            $table->json('extracted_urls');
            $table->string('detected_language', 32);
            $table->enum('risk_level', ['low', 'medium', 'high'])->index();
            $table->unsignedTinyInteger('confidence_score');
            $table->string('scam_category', 64);
            $table->text('explanation');
            $table->json('red_flags');
            $table->json('recommended_actions');
            $table->json('detection_sources');
            $table->boolean('deterministic_override')->default(false);
            $table->boolean('prompt_injection_flagged')->default(false);
            $table->boolean('ai_degraded')->default(false);
            $table->boolean('cached')->default(false);
            $table->timestamp('expires_at')->index();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scans');
    }
};
