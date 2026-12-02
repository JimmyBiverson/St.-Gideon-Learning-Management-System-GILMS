<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('academic_periods', function (Blueprint $table): void {
            $table->unsignedTinyInteger('fee_clearance_percentage')->default(100);
            $table->unsignedSmallInteger('online_exam_allowance')->default(0);
            $table->boolean('physical_results_locked')->default(false);
        });

        Schema::table('exams', function (Blueprint $table): void {
            $table->foreignId('academic_period_id')
                ->nullable()
                ->constrained('academic_periods')
                ->nullOnDelete();
        });

        Schema::table('academic_reports', function (Blueprint $table): void {
            $table->json('online_results')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('academic_periods', function (Blueprint $table): void {
            $table->dropColumn([
                'fee_clearance_percentage',
                'online_exam_allowance',
                'physical_results_locked',
            ]);
        });

        Schema::table('exams', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('academic_period_id');
        });

        Schema::table('academic_reports', function (Blueprint $table): void {
            $table->dropColumn('online_results');
        });
    }
};
