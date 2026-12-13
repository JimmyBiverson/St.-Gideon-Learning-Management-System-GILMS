<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('institution_subject_enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_enrollment_id')->constrained('institution_academic_enrollments')->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['academic_enrollment_id', 'course_id'], 'institution_subject_enrollment_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('institution_subject_enrollments');
    }
};
