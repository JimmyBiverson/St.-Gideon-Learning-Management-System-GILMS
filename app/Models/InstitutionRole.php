<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InstitutionRole extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'institution_id',
        'key',
        'name',
        'category',
        'description',
        'permissions',
        'available_levels',
        'is_system',
        'created_by',
    ];

    /**
     * @var array<string, string>
     */
    protected $casts = [
        'permissions' => 'array',
        'available_levels' => 'array',
        'is_system' => 'boolean',
    ];

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(InstitutionRoleAssignment::class, 'role_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
