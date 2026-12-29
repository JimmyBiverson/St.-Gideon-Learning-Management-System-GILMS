<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AcademicPeriod extends Model
{
    /** @use HasFactory<\Database\Factories\AcademicPeriodFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'name',
        'level',
        'starts_on',
        'ends_on',
        'academic_year',
        'grading_rules',
        'report_balance_limit_ugx',
        'fee_clearance_percentage',
        'online_exam_allowance',
        'physical_results_locked',
    ];

    public function marksRestriction(): ?string
    {
        $instant = now();
        $zone = config('app.academic_timezone');
        if ($this->marks_open_at && $instant->lt($this->marks_open_at)) {
            return 'Marks entry opens '.$this->marks_open_at->timezone($zone)->format('d M Y H:i T').'.';
        }
        if ($this->marks_close_at && $instant->gte($this->marks_close_at)) {
            return 'Marks entry closed on '.$this->marks_close_at->timezone($zone)->format('d M Y H:i T').'. Contact the administrator for an extension.';
        }

        return null;
    }

    public function requireMarksEntry(): void
    {
        if ($reason = $this->marksRestriction()) {
            throw \Illuminate\Validation\ValidationException::withMessages(['marks_entry' => $reason]);
        }
    }

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    protected $casts = [
        'marks_open_at' => 'datetime',
        'marks_close_at' => 'datetime',
        'starts_on' => 'date',
        'ends_on' => 'date',
        'grading_rules' => 'array',
        'report_comment_rules' => 'array',
        'report_balance_limit_ugx' => 'integer',
        'fee_clearance_percentage' => 'integer',
        'online_exam_allowance' => 'integer',
        'physical_results_locked' => 'boolean',
    ];

    public function charges(): HasMany
    {
        return $this->hasMany(StudentFeeCharge::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(StudentFeePayment::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(AcademicReport::class);
    }

    public function markSubmissions(): HasMany
    {
        return $this->hasMany(InstitutionAcademicMarkSubmission::class);
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(InstitutionAcademicEnrollment::class);
    }

    public function teachingAssignments(): HasMany
    {
        return $this->hasMany(InstitutionTeachingAssignment::class);
    }
}
