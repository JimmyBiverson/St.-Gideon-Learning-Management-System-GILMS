<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_periods', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('level');
            $table->date('starts_on');
            $table->date('ends_on');
            $table->json('grading_rules')->nullable();
            $table->timestamps();

            $table->index(['level', 'starts_on']);
        });

        Schema::create('student_fee_charges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('description');
            $table->unsignedBigInteger('amount_ugx');
            $table->date('due_on')->nullable();
            $table->string('period_name_snapshot');
            $table->string('level_snapshot');
            $table->timestamps();

            $table->index(['student_id', 'academic_period_id']);
        });

        Schema::create('student_fee_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('confirmed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('reversed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('reference')->unique();
            $table->string('method');
            $table->string('status')->default('pending');
            $table->unsignedBigInteger('amount_ugx');
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('reversed_at')->nullable();
            $table->text('reversal_reason')->nullable();
            $table->timestamps();

            $table->index(['student_id', 'academic_period_id', 'status']);
        });

        Schema::create('fee_payment_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_fee_payment_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_fee_charge_id')->constrained()->restrictOnDelete();
            $table->unsignedBigInteger('amount_ugx');
            $table->timestamps();

            $table->unique(['student_fee_payment_id', 'student_fee_charge_id'], 'fee_allocation_unique_charge');
        });

        Schema::create('academic_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('submitted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('published_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('period_name_snapshot');
            $table->string('level_snapshot');
            $table->json('grading_rules_snapshot')->nullable();
            $table->json('results');
            $table->text('summary')->nullable();
            $table->string('status')->default('draft');
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'academic_period_id']);
            $table->index(['student_id', 'status']);
        });

        Schema::create('report_access_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('decided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('reason');
            $table->text('decision_reason')->nullable();
            $table->string('status')->default('pending');
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();

            $table->index(
                ['student_id', 'academic_period_id', 'status'],
                'report_access_requests_student_period_status_index',
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_access_requests');
        Schema::dropIfExists('academic_reports');
        Schema::dropIfExists('fee_payment_allocations');
        Schema::dropIfExists('student_fee_payments');
        Schema::dropIfExists('student_fee_charges');
        Schema::dropIfExists('academic_periods');
    }
};
