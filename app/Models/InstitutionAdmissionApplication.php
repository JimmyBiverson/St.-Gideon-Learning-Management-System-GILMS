<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionAdmissionApplication extends Model
{
    protected $fillable = [
        'institution_id',
        'applicant_name',
        'guardian_name',
        'guardian_phone',
        'guardian_email',
        'consented_at',
        'requested_class',
        'previous_school',
        'interview_fee_ugx',
        'interview_fee_paid',
        'guardian_present',
        'required_documents_snapshot',
        'document_statuses',
        'status',
        'decision_note',
        'linked_student_id',
        'reviewed_by',
        'reviewed_at',
    ];

    protected $casts = [
        'interview_fee_paid' => 'boolean',
        'guardian_present' => 'boolean',
        'consented_at' => 'immutable_datetime',
        'required_documents_snapshot' => 'array',
        'document_statuses' => 'array',
        'reviewed_at' => 'immutable_datetime',
    ];

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function linkedStudent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'linked_student_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
