<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InstitutionPhysicalExam extends Model
{
    protected $fillable = ['institution_id', 'teaching_assignment_id', 'created_by', 'title', 'maximum_score', 'scheduled_on', 'instructions', 'assessment_code'];

    protected $casts = ['maximum_score' => 'decimal:2', 'scheduled_on' => 'date'];

    public function teachingAssignment(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(InstitutionTeachingAssignment::class);
    }
}
