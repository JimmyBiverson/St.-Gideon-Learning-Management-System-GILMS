<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionAcademicMarkSubmission extends Model
{
    /** @use HasFactory<\Database\Factories\InstitutionAcademicMarkSubmissionFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'academic_period_id',
        'academic_group_id',
        'teaching_assignment_id',
        'physical_exam_id',
        'assessment_state',
        'student_id',
        'submitted_by',
        'reviewed_by',
        'academic_report_id',
        'period_name_snapshot',
        'level_snapshot',
        'group_name_snapshot',
        'learning_area_snapshot',
        'course_code_snapshot',
        'grading_rules_snapshot',
        'score',
        'grade',
        'comment',
        'status',
        'review_note',
        'submitted_at',
        'reviewed_at',
    ];

    protected $casts = [
        'grading_rules_snapshot' => 'array',
        'score' => 'decimal:2',
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
    ];

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function academicGroup(): BelongsTo
    {
        return $this->belongsTo(InstitutionAcademicGroup::class, 'academic_group_id');
    }

    public function teachingAssignment(): BelongsTo
    {
        return $this->belongsTo(InstitutionTeachingAssignment::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function physicalExam(): BelongsTo
    {
        return $this->belongsTo(InstitutionPhysicalExam::class);
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function academicReport(): BelongsTo
    {
        return $this->belongsTo(AcademicReport::class);
    }
}
