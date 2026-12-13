<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Modules\Course\Models\Course;

class InstitutionAcademicEnrollment extends Model
{
    /** @use HasFactory<\Database\Factories\InstitutionAcademicEnrollmentFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'academic_period_id',
        'academic_group_id',
        'student_id',
        'enrolled_by',
        'status',
        'period_name_snapshot',
        'level_snapshot',
        'group_name_snapshot',
        'group_type_snapshot',
        'admission_number',
        'sex',
    ];

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function academicGroup(): BelongsTo
    {
        return $this->belongsTo(InstitutionAcademicGroup::class, 'academic_group_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function enrolledBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'enrolled_by');
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Course::class, 'institution_subject_enrollments', 'academic_enrollment_id')
            ->withoutGlobalScope('order')->withTimestamps();
    }
}
