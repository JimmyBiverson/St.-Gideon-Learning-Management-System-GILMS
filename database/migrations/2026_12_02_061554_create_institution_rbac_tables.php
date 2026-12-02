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
        Schema::create('institution_roles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_id')->constrained()->cascadeOnDelete();
            $table->string('key');
            $table->string('name');
            $table->string('category');
            $table->text('description')->nullable();
            $table->json('permissions');
            $table->json('available_levels')->nullable();
            $table->boolean('is_system')->default(false);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['institution_id', 'key'], 'institution_roles_institution_key_unique');
            $table->unique(['institution_id', 'id'], 'institution_role_institution_id_unique');
            $table->index(['institution_id', 'is_system']);
        });

        Schema::create('institution_role_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('role_id');
            $table->foreignId('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign(['institution_id', 'user_id'], 'institution_role_member_fk')
                ->references(['institution_id', 'user_id'])
                ->on('institution_memberships')
                ->cascadeOnDelete();
            $table->foreign(['institution_id', 'role_id'], 'institution_role_same_tenant_fk')
                ->references(['institution_id', 'id'])
                ->on('institution_roles')
                ->cascadeOnDelete();
            $table->unique(['institution_id', 'user_id', 'role_id'], 'institution_user_role_unique');
            $table->index(['user_id', 'is_active']);
            $table->index(['institution_id', 'is_active']);
        });

        Schema::create('platform_role_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('role_key');
            $table->foreignId('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['user_id', 'role_key'], 'platform_role_user_unique');
            $table->index(['role_key', 'is_active']);
        });

        Schema::create('institution_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_id')->constrained()->cascadeOnDelete();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('subject_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action');
            $table->json('details')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['institution_id', 'created_at'], 'institution_audit_institution_created_index');
            $table->index(['subject_user_id', 'created_at'], 'institution_audit_subject_created_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_audit_logs');
        Schema::dropIfExists('platform_role_assignments');
        Schema::dropIfExists('institution_role_assignments');
        Schema::dropIfExists('institution_roles');
    }
};
