<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InstitutionTeachingAssignment extends Model
{
    /** @use HasFactory<\Database\Factories\InstitutionTeachingAssignmentFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'academic_period_id',
        'academic_group_id',
        'teacher_user_id',
        'assigned_by',
        'learning_area',
        'course_code',
        'lms_course_id',
        'include_in_total',
        'include_in_aggregate',
        'active_area_key',
        'period_name_snapshot',
        'level_snapshot',
        'group_name_snapshot',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'include_in_total' => 'boolean',
        'include_in_aggregate' => 'boolean',
    ];

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function academicGroup(): BelongsTo
    {
        return $this->belongsTo(InstitutionAcademicGroup::class, 'academic_group_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_user_id');
    }

    public function lmsCourse(): BelongsTo
    {
        return $this->belongsTo(\Modules\Course\Models\Course::class, 'lms_course_id');
    }

    public function assigner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function markSubmissions(): HasMany
    {
        return $this->hasMany(InstitutionAcademicMarkSubmission::class, 'teaching_assignment_id');
    }
}
