<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InstitutionPhysicalExam extends Model
{
    protected $fillable = ['institution_id', 'teaching_assignment_id', 'created_by', 'title', 'maximum_score', 'scheduled_on', 'instructions', 'assessment_code'];

    protected $casts = ['maximum_score' => 'decimal:2', 'scheduled_on' => 'date'];

    public function teachingAssignment(): BelongsTo
    {
        return $this->belongsTo(InstitutionTeachingAssignment::class);
    }

    public function markSubmissions(): HasMany
    {
        return $this->hasMany(InstitutionAcademicMarkSubmission::class, 'physical_exam_id');
    }
}
