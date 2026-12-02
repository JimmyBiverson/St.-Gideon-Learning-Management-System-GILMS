<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('institution_academic_mark_submissions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('institution_id');
            $table->unsignedBigInteger('academic_period_id');
            $table->unsignedBigInteger('academic_group_id');
            $table->unsignedBigInteger('teaching_assignment_id');
            $table->unsignedBigInteger('student_id');
            $table->unsignedBigInteger('submitted_by');
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->unsignedBigInteger('academic_report_id')->nullable();
            $table->string('period_name_snapshot');
            $table->string('level_snapshot', 20);
            $table->string('group_name_snapshot');
            $table->string('learning_area_snapshot', 100);
            $table->string('course_code_snapshot', 30)->nullable();
            $table->json('grading_rules_snapshot')->nullable();
            $table->decimal('score', 8, 2)->nullable();
            $table->string('grade', 12)->nullable();
            $table->text('comment')->nullable();
            $table->string('status')->default('draft');
            $table->text('review_note')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->unique(
                ['institution_id', 'teaching_assignment_id', 'student_id'],
                'academic_mark_submissions_assignment_student_unique',
            );
            $table->index(
                ['institution_id', 'academic_period_id', 'status'],
                'academic_mark_submissions_institution_period_status_index',
            );
            $table->foreign('institution_id', 'academic_mark_submissions_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'academic_mark_submissions_institution_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_group_id'], 'academic_mark_submissions_institution_group_fk')
                ->references(['institution_id', 'id'])
                ->on('institution_academic_groups')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'teaching_assignment_id'], 'academic_mark_submissions_institution_assignment_fk')
                ->references(['institution_id', 'id'])
                ->on('institution_teaching_assignments')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'student_id'], 'academic_mark_submissions_institution_student_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->restrictOnDelete();
            $table->foreign('submitted_by', 'academic_mark_submissions_submitted_by_fk')
                ->references('id')
                ->on('users')
                ->restrictOnDelete();
            $table->foreign('reviewed_by', 'academic_mark_submissions_reviewed_by_fk')
                ->references('id')
                ->on('users')
                ->nullOnDelete();
            $table->foreign(['institution_id', 'academic_report_id'], 'academic_mark_submissions_institution_report_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_reports')
                ->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_academic_mark_submissions');
    }
};
