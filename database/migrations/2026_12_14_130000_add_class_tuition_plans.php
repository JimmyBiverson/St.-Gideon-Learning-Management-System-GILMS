<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('class_tuition_plans', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('academic_period_id')->constrained()->restrictOnDelete();
            $table->foreignId('academic_group_id')->constrained('institution_academic_groups')->restrictOnDelete();
            $table->foreignId('issued_by')->constrained('users')->restrictOnDelete();
            $table->unsignedBigInteger('amount_ugx');
            $table->date('due_on')->nullable();
            $table->timestamps();
            $table->unique(['academic_period_id', 'academic_group_id']);
        });
        Schema::table('student_fee_charges', function (Blueprint $table): void {
            $table->foreignId('class_tuition_plan_id')->nullable()->constrained()->restrictOnDelete();
            $table->unique(['class_tuition_plan_id', 'student_id'], 'class_tuition_per_student');
        });
    }

    public function down(): void
    {
        Schema::table('student_fee_charges', function (Blueprint $table): void {
            $table->dropUnique('class_tuition_per_student');
            $table->dropConstrainedForeignId('class_tuition_plan_id');
        });
        Schema::dropIfExists('class_tuition_plans');
    }
};
