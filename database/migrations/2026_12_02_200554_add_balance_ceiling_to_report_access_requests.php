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
        Schema::table('report_access_requests', function (Blueprint $table) {
            $table->unsignedBigInteger('balance_ceiling_ugx')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('report_access_requests', function (Blueprint $table) {
            $table->dropColumn('balance_ceiling_ugx');
        });
    }
};
