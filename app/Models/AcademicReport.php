<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AcademicReport extends Model
{
    /** @use HasFactory<\Database\Factories\AcademicReportFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'academic_period_id',
        'student_id',
        'submitted_by',
        'approved_by',
        'published_by',
        'period_name_snapshot',
        'level_snapshot',
        'grading_rules_snapshot',
        'results',
        'online_results',
        'summary',
        'staff_comments',
        'template_snapshot',
        'status',
        'submitted_at',
        'approved_at',
        'published_at',
        'academic_summary',
        'reviewed_by',
        'reviewed_at',
        'revision',
    ];

    protected $casts = [
        'grading_rules_snapshot' => 'array',
        'results' => 'array',
        'staff_comments' => 'array',
        'template_snapshot' => 'array',
        'online_results' => 'array',
        'submitted_at' => 'datetime',
        'approved_at' => 'datetime',
        'published_at' => 'datetime',
        'academic_summary' => 'array',
        'reviewed_at' => 'datetime',
    ];

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function publishedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'published_by');
    }

    public function markSubmissions(): HasMany
    {
        return $this->hasMany(InstitutionAcademicMarkSubmission::class);
    }

    public function versions(): HasMany
    {
        return $this->hasMany(AcademicReportVersion::class);
    }
}
