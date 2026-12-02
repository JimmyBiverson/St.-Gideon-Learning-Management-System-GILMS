<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('institutions', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('academic_level')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
        });

        Schema::create('institution_memberships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('status')->default('active');
            $table->boolean('is_default')->default(false);
            $table->timestamps();

            $table->unique(['institution_id', 'user_id']);
            $table->index(['institution_id', 'status']);
            $table->index(['user_id', 'status']);
        });

        $this->bootstrapExistingInstitution();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_memberships');
        Schema::dropIfExists('institutions');
    }

    private function bootstrapExistingInstitution(): void
    {
        $systemFields = $this->settingFields('system');
        $academicFields = $this->settingFields('academic_terminology');
        $name = trim((string) ($systemFields['name'] ?? ''));
        $name = $name !== '' ? $name : 'Institution';
        $level = $academicFields['level'] ?? null;
        $level = in_array($level, ['primary', 'secondary', 'tertiary'], true) ? $level : null;
        $now = now();

        DB::transaction(function () use ($name, $level, $now): void {
            $institutionId = DB::table('institutions')->insertGetId([
                'name' => $name,
                'slug' => Str::slug($name) ?: 'institution',
                'academic_level' => $level,
                'status' => 'active',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('institution_memberships')->insertUsing(
                ['institution_id', 'user_id', 'status', 'is_default', 'created_at', 'updated_at'],
                DB::table('users')->selectRaw('? as institution_id, id as user_id, ? as status, ? as is_default, ? as created_at, ? as updated_at', [
                    $institutionId,
                    'active',
                    true,
                    $now,
                    $now,
                ]),
            );
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function settingFields(string $type): array
    {
        if (! Schema::hasTable('settings')) {
            return [];
        }

        $fields = DB::table('settings')->where('type', $type)->value('fields');
        $decoded = is_string($fields) ? json_decode($fields, true) : $fields;

        return is_array($decoded) ? $decoded : [];
    }
};
