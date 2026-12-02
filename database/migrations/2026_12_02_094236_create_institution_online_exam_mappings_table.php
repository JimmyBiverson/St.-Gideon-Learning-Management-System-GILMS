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
        Schema::create('institution_online_exam_mappings', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('institution_id');
            $table->unsignedBigInteger('academic_period_id');
            $table->unsignedBigInteger('academic_group_id');
            $table->unsignedBigInteger('exam_id');
            $table->string('exam_title_snapshot');
            $table->string('learning_area_snapshot', 100);
            $table->decimal('total_marks_snapshot', 10, 2);
            $table->boolean('is_active')->default(true);
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();

            $table->unique(
                ['institution_id', 'academic_period_id', 'academic_group_id', 'exam_id'],
                'online_exam_mappings_scope_exam_unique',
            );
            $table->index(
                ['institution_id', 'academic_period_id', 'academic_group_id', 'is_active'],
                'online_exam_mappings_active_scope_index',
            );
            $table->foreign('institution_id', 'online_exam_mappings_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'online_exam_mappings_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_group_id'], 'online_exam_mappings_group_fk')
                ->references(['institution_id', 'id'])
                ->on('institution_academic_groups')
                ->restrictOnDelete();
            $table->foreign('exam_id', 'online_exam_mappings_exam_fk')
                ->references('id')
                ->on('exams')
                ->restrictOnDelete();
            $table->foreign('created_by', 'online_exam_mappings_created_by_fk')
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
        Schema::dropIfExists('institution_online_exam_mappings');
    }
};
