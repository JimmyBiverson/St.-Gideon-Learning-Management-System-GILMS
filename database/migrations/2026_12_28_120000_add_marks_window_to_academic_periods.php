<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('academic_periods', function (Blueprint $table): void {
            $table->dateTime('marks_open_at')->nullable();
            $table->dateTime('marks_close_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('academic_periods', fn (Blueprint $table) => $table->dropColumn(['marks_open_at', 'marks_close_at']));
    }
};
