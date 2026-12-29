<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Institution extends Model
{
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'academic_level',
        'status',
        'report_template',
        'admissions_profile',
    ];

    protected $casts = [
        'report_template' => 'array',
        'academic_defaults' => 'array',
        'admissions_profile' => 'array',
    ];

    public function academicDefaults(): array
    {
        return $this->academic_defaults[$this->academic_level] ?? [];
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(InstitutionMembership::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'institution_memberships')
            ->withPivot(['status', 'is_default'])
            ->withTimestamps();
    }

    public function roles(): HasMany
    {
        return $this->hasMany(InstitutionRole::class);
    }

    public function roleAssignments(): HasMany
    {
        return $this->hasMany(InstitutionRoleAssignment::class);
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(InstitutionAuditLog::class);
    }

    public function academicPeriods(): HasMany
    {
        return $this->hasMany(AcademicPeriod::class);
    }

    public function academicGroups(): HasMany
    {
        return $this->hasMany(InstitutionAcademicGroup::class);
    }

    public function academicEnrollments(): HasMany
    {
        return $this->hasMany(InstitutionAcademicEnrollment::class);
    }

    public function admissionApplications(): HasMany
    {
        return $this->hasMany(InstitutionAdmissionApplication::class);
    }

    public function teachingAssignments(): HasMany
    {
        return $this->hasMany(InstitutionTeachingAssignment::class);
    }
}
