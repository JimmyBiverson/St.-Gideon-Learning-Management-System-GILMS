<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('institutions', function (Blueprint $table): void {
            $table->json('admissions_profile')->nullable();
        });

        Schema::create('institution_admission_applications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('institution_id')->constrained()->restrictOnDelete();
            $table->string('applicant_name', 160);
            $table->string('guardian_name', 160);
            $table->string('guardian_phone', 40);
            $table->string('guardian_email', 254)->nullable();
            $table->timestamp('consented_at')->nullable();
            $table->string('requested_class', 100);
            $table->string('previous_school', 160)->nullable();
            $table->unsignedInteger('interview_fee_ugx')->default(0);
            $table->boolean('interview_fee_paid')->default(false);
            $table->boolean('guardian_present')->default(false);
            $table->json('required_documents_snapshot')->nullable();
            $table->json('document_statuses')->nullable();
            $table->string('status', 32)->default('submitted');
            $table->text('decision_note')->nullable();
            $table->foreignId('linked_student_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['institution_id', 'status', 'created_at'], 'admission_applications_institution_status_created_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('institution_admission_applications');

        Schema::table('institutions', function (Blueprint $table): void {
            $table->dropColumn('admissions_profile');
        });
    }
};
