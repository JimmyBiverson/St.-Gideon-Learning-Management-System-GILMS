<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('academic_periods', fn (Blueprint $table) => $table->string('academic_year', 24)->nullable());
        Schema::table('institution_physical_exams', function (Blueprint $table): void {
            $table->string('assessment_code', 20)->nullable();
            $table->unique(['teaching_assignment_id', 'assessment_code'], 'physical_exam_assignment_assessment_unique');
        });
        Schema::table('institution_academic_mark_submissions', fn (Blueprint $table) => $table->string('assessment_state', 12)->default('completed'));
        Schema::table('institution_academic_enrollments', function (Blueprint $table): void {
            $table->string('admission_number', 40)->nullable();
            $table->string('sex', 20)->nullable();
        });
        Schema::table('institution_teaching_assignments', function (Blueprint $table): void {
            $table->boolean('include_in_total')->default(true);
            $table->boolean('include_in_aggregate')->default(true);
        });
        Schema::table('academic_reports', function (Blueprint $table): void {
            $table->json('academic_summary')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->unsignedInteger('revision')->default(1);
        });
        Schema::create('academic_report_versions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('academic_report_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('revision');
            $table->string('reference', 45)->unique();
            $table->char('verification_hash', 64)->unique();
            $table->text('verification_token');
            $table->string('status', 12);
            $table->json('snapshot');
            $table->timestamps();
            $table->unique(['academic_report_id', 'revision']);
        });
        Schema::create('institution_guardian_learners', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('institution_id')->constrained()->restrictOnDelete();
            $table->foreignId('guardian_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->unique(['institution_id', 'guardian_id', 'student_id'], 'guardian_school_learner_unique');
        });
    }

    public function down(): void
    {
        Schema::table('academic_periods', fn (Blueprint $table) => $table->dropColumn('academic_year'));
        Schema::dropIfExists('institution_guardian_learners');
        Schema::dropIfExists('academic_report_versions');
        Schema::table('academic_reports', fn (Blueprint $table) => $table->dropColumn(['academic_summary', 'reviewed_by', 'reviewed_at', 'revision']));
        Schema::table('institution_teaching_assignments', fn (Blueprint $table) => $table->dropColumn(['include_in_total', 'include_in_aggregate']));
        Schema::table('institution_academic_enrollments', fn (Blueprint $table) => $table->dropColumn(['admission_number', 'sex']));
        Schema::table('institution_academic_mark_submissions', fn (Blueprint $table) => $table->dropColumn('assessment_state'));
        Schema::table('institution_physical_exams', function (Blueprint $table): void {
            $table->dropUnique('physical_exam_assignment_assessment_unique');
            $table->dropColumn('assessment_code');
        });
    }
};
