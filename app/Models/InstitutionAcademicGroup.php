<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InstitutionAcademicGroup extends Model
{
    /** @use HasFactory<\Database\Factories\InstitutionAcademicGroupFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'parent_id',
        'name',
        'group_type',
        'level_snapshot',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(InstitutionAcademicEnrollment::class, 'academic_group_id');
    }

    public function teachingAssignments(): HasMany
    {
        return $this->hasMany(InstitutionTeachingAssignment::class, 'academic_group_id');
    }
}
