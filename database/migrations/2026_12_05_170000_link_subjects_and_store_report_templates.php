<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('institution_teaching_assignments', function (Blueprint $table): void {
            $table->foreignId('lms_course_id')->nullable()->constrained('courses')->nullOnDelete();
        });
        Schema::table('institutions', function (Blueprint $table): void {
            $table->json('report_template')->nullable();
        });
        Schema::table('academic_reports', function (Blueprint $table): void {
            $table->json('template_snapshot')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('academic_reports', fn (Blueprint $table) => $table->dropColumn('template_snapshot'));
        Schema::table('institutions', fn (Blueprint $table) => $table->dropColumn('report_template'));
        Schema::table('institution_teaching_assignments', fn (Blueprint $table) => $table->dropConstrainedForeignId('lms_course_id'));
    }
};
