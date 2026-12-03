<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('individual_result_policies', function (Blueprint $table) {
            $table->foreignId('academic_period_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedTinyInteger('target');
            $table->boolean('held')->default(false);
            $table->primary(['academic_period_id', 'student_id']);
        });
        Schema::table('academic_periods', fn (Blueprint $table) => $table->json('report_comment_rules')->nullable());
        Schema::table('academic_reports', fn (Blueprint $table) => $table->json('staff_comments')->nullable());
        $this->syncCommentPermissions(true);
    }

    public function down(): void
    {
        $this->syncCommentPermissions(false);
        Schema::table('academic_reports', fn (Blueprint $table) => $table->dropColumn('staff_comments'));
        Schema::table('academic_periods', fn (Blueprint $table) => $table->dropColumn('report_comment_rules'));
        Schema::dropIfExists('individual_result_policies');
    }

    private function syncCommentPermissions(bool $add): void
    {
        $leadership = 'reports.comments.leadership';
        $academics = 'reports.comments.academics';
        $roles = [
            'institution_administrator' => [$leadership, $academics],
            'headteacher' => [$leadership],
            'principal' => [$leadership],
            'vice_chancellor' => [$leadership],
            'academic_registrar' => [$academics],
            'exams_officer' => [$academics],
        ];
        \DB::table('institution_roles')->where('is_system', true)->whereIn('key', array_keys($roles))
            ->orderBy('id')->chunkById(200, function ($rows) use ($add, $roles): void {
                foreach ($rows as $row) {
                    $permissions = json_decode($row->permissions, true) ?? [];
                    $new = $add ? array_unique([...$permissions, ...$roles[$row->key]]) : array_diff($permissions, $roles[$row->key]);
                    \DB::table('institution_roles')->where('id', $row->id)->update(['permissions' => json_encode(array_values($new))]);
                }
            });
    }
};
