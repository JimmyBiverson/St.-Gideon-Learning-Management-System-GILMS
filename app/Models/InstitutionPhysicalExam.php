<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InstitutionPhysicalExam extends Model
{
    protected $fillable = ['institution_id', 'teaching_assignment_id', 'created_by', 'title', 'maximum_score'];

    protected $casts = ['maximum_score' => 'decimal:2'];
}
