<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionOnlineExamMapping extends Model
{
    protected $fillable = [
        'institution_id',
        'academic_period_id',
        'academic_group_id',
        'exam_id',
        'exam_title_snapshot',
        'learning_area_snapshot',
        'total_marks_snapshot',
        'is_active',
        'created_by',
    ];

    protected $casts = [
        'total_marks_snapshot' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function academicGroup(): BelongsTo
    {
        return $this->belongsTo(InstitutionAcademicGroup::class, 'academic_group_id');
    }

    public function exam(): BelongsTo
    {
        return $this->belongsTo(\Modules\Exam\Models\Exam::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
