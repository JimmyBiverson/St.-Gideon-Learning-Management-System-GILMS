<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('assignment_submissions', function (Blueprint $table) {
            $table->string('attachment_path')->nullable()->change();
            $table->string('attachment_name')->nullable()->after('attachment_path');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('assignment_submissions')
            ->whereNull('attachment_path')
            ->update(['attachment_path' => '']);

        Schema::table('assignment_submissions', function (Blueprint $table) {
            $table->dropColumn('attachment_name');
            $table->string('attachment_path')->nullable(false)->change();
        });
    }
};
