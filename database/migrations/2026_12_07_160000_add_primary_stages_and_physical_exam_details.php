<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['institution_academic_groups', 'institution_memberships'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->string('primary_stage', 20)->nullable());
        }
        Schema::table('institution_physical_exams', function (Blueprint $table): void {
            $table->date('scheduled_on')->nullable();
            $table->text('instructions')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('institution_physical_exams', fn (Blueprint $table) => $table->dropColumn(['scheduled_on', 'instructions']));
        foreach (['institution_academic_groups', 'institution_memberships'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->dropColumn('primary_stage'));
        }
    }
};
