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
        Schema::create('institution_academic_groups', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('institution_id');
            $table->unsignedBigInteger('parent_id')->nullable();
            $table->string('name', 100);
            $table->string('group_type', 30);
            $table->string('level_snapshot', 20);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['institution_id', 'id'], 'academic_groups_institution_id_unique');
            $table->index(['institution_id', 'level_snapshot', 'is_active'], 'academic_groups_institution_level_active_index');
            $table->foreign('institution_id', 'academic_groups_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'parent_id'], 'academic_groups_institution_parent_fk')
                ->references(['institution_id', 'id'])
                ->on('institution_academic_groups')
                ->restrictOnDelete();
        });

        Schema::create('institution_academic_enrollments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('institution_id');
            $table->unsignedBigInteger('academic_period_id');
            $table->unsignedBigInteger('academic_group_id');
            $table->unsignedBigInteger('student_id');
            $table->unsignedBigInteger('enrolled_by')->nullable();
            $table->string('status')->default('active');
            $table->string('period_name_snapshot');
            $table->string('level_snapshot', 20);
            $table->string('group_name_snapshot');
            $table->string('group_type_snapshot', 30);
            $table->timestamps();

            $table->unique(
                ['institution_id', 'academic_period_id', 'student_id'],
                'academic_enrollments_institution_period_student_unique',
            );
            $table->index(
                ['institution_id', 'academic_group_id', 'status'],
                'academic_enrollments_institution_group_status_index',
            );
            $table->foreign('institution_id', 'academic_enrollments_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'academic_enrollments_institution_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_group_id'], 'academic_enrollments_institution_group_fk')
                ->references(['institution_id', 'id'])
                ->on('institution_academic_groups')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'student_id'], 'academic_enrollments_institution_student_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->restrictOnDelete();
            $table->foreign('enrolled_by', 'academic_enrollments_enrolled_by_fk')
                ->references('id')
                ->on('users')
                ->nullOnDelete();
        });

        Schema::create('institution_teaching_assignments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('institution_id');
            $table->unsignedBigInteger('academic_period_id');
            $table->unsignedBigInteger('academic_group_id');
            $table->unsignedBigInteger('teacher_user_id');
            $table->unsignedBigInteger('assigned_by')->nullable();
            $table->string('learning_area', 100);
            $table->string('course_code', 30)->nullable();
            $table->string('active_area_key', 100)->nullable();
            $table->string('period_name_snapshot');
            $table->string('level_snapshot', 20);
            $table->string('group_name_snapshot');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(
                ['institution_id', 'academic_period_id', 'academic_group_id', 'active_area_key'],
                'teaching_assignments_active_area_unique',
            );
            $table->unique(['institution_id', 'id'], 'teaching_assignments_institution_id_unique');
            $table->index(
                ['institution_id', 'teacher_user_id', 'academic_period_id', 'is_active'],
                'teaching_assignments_teacher_period_active_index',
            );
            $table->foreign('institution_id', 'teaching_assignments_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'teaching_assignments_institution_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_group_id'], 'teaching_assignments_institution_group_fk')
                ->references(['institution_id', 'id'])
                ->on('institution_academic_groups')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'teacher_user_id'], 'teaching_assignments_institution_teacher_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->restrictOnDelete();
            $table->foreign('assigned_by', 'teaching_assignments_assigned_by_fk')
                ->references('id')
                ->on('users')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_teaching_assignments');
        Schema::dropIfExists('institution_academic_enrollments');
        Schema::dropIfExists('institution_academic_groups');
    }
};
