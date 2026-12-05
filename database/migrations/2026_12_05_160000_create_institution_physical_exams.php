<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('institution_physical_exams', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('institution_id');
            $table->unsignedBigInteger('teaching_assignment_id');
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('title', 150);
            $table->decimal('maximum_score', 8, 2);
            $table->timestamps();
            $table->foreign(['institution_id', 'teaching_assignment_id'], 'physical_exam_institution_assignment_fk')
                ->references(['institution_id', 'id'])->on('institution_teaching_assignments')->restrictOnDelete();
            $table->unique(['institution_id', 'teaching_assignment_id', 'title'], 'physical_exam_assignment_title_unique');
        });
        Schema::table('institution_academic_mark_submissions', function (Blueprint $table): void {
            $table->foreignId('physical_exam_id')->nullable()->constrained('institution_physical_exams')->restrictOnDelete();
            $table->unique(
                ['institution_id', 'teaching_assignment_id', 'student_id', 'physical_exam_id'],
                'academic_mark_assignment_student_exam_unique',
            );
        });
        Schema::table('institution_academic_mark_submissions', function (Blueprint $table): void {
            $table->dropUnique('academic_mark_submissions_assignment_student_unique');
        });
    }

    public function down(): void
    {
        Schema::table('institution_academic_mark_submissions', function (Blueprint $table): void {
            $table->unique(['institution_id', 'teaching_assignment_id', 'student_id'], 'academic_mark_submissions_assignment_student_unique');
        });
        Schema::table('institution_academic_mark_submissions', function (Blueprint $table): void {
            $table->dropUnique('academic_mark_assignment_student_exam_unique');
            $table->dropConstrainedForeignId('physical_exam_id');
        });
        Schema::dropIfExists('institution_physical_exams');
    }
};
