<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('academic_periods', fn (Blueprint $table) => $table->unsignedBigInteger('report_balance_limit_ugx')->nullable());
    }

    public function down(): void
    {
        Schema::table('academic_periods', fn (Blueprint $table) => $table->dropColumn('report_balance_limit_ugx'));
    }
};
