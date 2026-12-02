<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('institutions') || DB::table('institutions')->count() !== 1) {
            throw new \RuntimeException(
                'School finance ownership can only be backfilled while exactly one institution exists. Resolve existing institution ownership before migrating.',
            );
        }

        $institutionId = DB::table('institutions')->value('id');
        $tables = [
            'academic_periods',
            'student_fee_charges',
            'student_fee_payments',
            'fee_payment_allocations',
            'academic_reports',
            'report_access_requests',
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table): void {
                $table->unsignedBigInteger('institution_id')->nullable();
            });

            DB::table($tableName)->whereNull('institution_id')->update([
                'institution_id' => $institutionId,
            ]);
        }

        Schema::table('academic_periods', function (Blueprint $table): void {
            $table->unsignedBigInteger('institution_id')->nullable(false)->change();
            $table->unique(['institution_id', 'id'], 'academic_periods_institution_id_unique');
            $table->foreign('institution_id', 'academic_periods_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
        });

        Schema::table('student_fee_charges', function (Blueprint $table): void {
            $table->unsignedBigInteger('institution_id')->nullable(false)->change();
            $table->unique(['institution_id', 'id'], 'fee_charges_institution_id_unique');
            $table->foreign('institution_id', 'fee_charges_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'fee_charges_institution_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'student_id'], 'fee_charges_institution_student_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->restrictOnDelete();
        });

        Schema::table('student_fee_payments', function (Blueprint $table): void {
            $table->unsignedBigInteger('institution_id')->nullable(false)->change();
            $table->unique(['institution_id', 'id'], 'fee_payments_institution_id_unique');
            $table->foreign('institution_id', 'fee_payments_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'fee_payments_institution_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'student_id'], 'fee_payments_institution_student_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->restrictOnDelete();
        });

        Schema::table('fee_payment_allocations', function (Blueprint $table): void {
            $table->unsignedBigInteger('institution_id')->nullable(false)->change();
            $table->foreign(['institution_id', 'student_fee_payment_id'], 'fee_allocations_institution_payment_fk')
                ->references(['institution_id', 'id'])
                ->on('student_fee_payments')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'student_fee_charge_id'], 'fee_allocations_institution_charge_fk')
                ->references(['institution_id', 'id'])
                ->on('student_fee_charges')
                ->restrictOnDelete();
        });

        Schema::table('academic_reports', function (Blueprint $table): void {
            $table->unsignedBigInteger('institution_id')->nullable(false)->change();
            $table->unique(['institution_id', 'id'], 'academic_reports_institution_id_unique');
            $table->foreign('institution_id', 'academic_reports_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'academic_reports_institution_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'student_id'], 'academic_reports_institution_student_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->restrictOnDelete();
        });

        Schema::table('report_access_requests', function (Blueprint $table): void {
            $table->unsignedBigInteger('institution_id')->nullable(false)->change();
            $table->foreign('institution_id', 'report_requests_institution_fk')
                ->references('id')
                ->on('institutions')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'academic_period_id'], 'report_requests_institution_period_fk')
                ->references(['institution_id', 'id'])
                ->on('academic_periods')
                ->restrictOnDelete();
            $table->foreign(['institution_id', 'student_id'], 'report_requests_institution_student_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('report_access_requests', function (Blueprint $table): void {
            $table->dropForeign('report_requests_institution_period_fk');
            $table->dropForeign('report_requests_institution_student_fk');
            $table->dropForeign('report_requests_institution_fk');
            $table->dropColumn('institution_id');
        });

        Schema::table('academic_reports', function (Blueprint $table): void {
            $table->dropForeign('academic_reports_institution_period_fk');
            $table->dropForeign('academic_reports_institution_student_fk');
            $table->dropForeign('academic_reports_institution_fk');
            $table->dropUnique('academic_reports_institution_id_unique');
            $table->dropColumn('institution_id');
        });

        Schema::table('fee_payment_allocations', function (Blueprint $table): void {
            $table->dropForeign('fee_allocations_institution_payment_fk');
            $table->dropForeign('fee_allocations_institution_charge_fk');
            $table->dropColumn('institution_id');
        });

        Schema::table('student_fee_payments', function (Blueprint $table): void {
            $table->dropForeign('fee_payments_institution_period_fk');
            $table->dropForeign('fee_payments_institution_student_fk');
            $table->dropForeign('fee_payments_institution_fk');
            $table->dropUnique('fee_payments_institution_id_unique');
            $table->dropColumn('institution_id');
        });

        Schema::table('student_fee_charges', function (Blueprint $table): void {
            $table->dropForeign('fee_charges_institution_period_fk');
            $table->dropForeign('fee_charges_institution_student_fk');
            $table->dropForeign('fee_charges_institution_fk');
            $table->dropUnique('fee_charges_institution_id_unique');
            $table->dropColumn('institution_id');
        });

        Schema::table('academic_periods', function (Blueprint $table): void {
            $table->dropForeign('academic_periods_institution_fk');
            $table->dropUnique('academic_periods_institution_id_unique');
            $table->dropColumn('institution_id');
        });
    }
};
