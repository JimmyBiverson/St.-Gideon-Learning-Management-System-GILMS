<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('institution_curriculum_subjects', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('institution_id')->constrained()->restrictOnDelete();
            $table->unsignedBigInteger('academic_group_id');
            $table->string('code', 30);
            $table->string('name', 100);
            $table->boolean('aggregate_eligible');
            $table->foreign(['institution_id', 'academic_group_id'], 'curriculum_school_group_fk')
                ->references(['institution_id', 'id'])->on('institution_academic_groups')->restrictOnDelete();
            $table->unique(['institution_id', 'academic_group_id', 'code'], 'curriculum_group_subject_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('institution_curriculum_subjects');
    }
};
