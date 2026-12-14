<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ClassTuitionPlan extends Model
{
    protected $fillable = ['academic_period_id', 'academic_group_id', 'issued_by', 'amount_ugx', 'due_on'];

    protected $casts = ['amount_ugx' => 'integer', 'due_on' => 'date'];

    public function period(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class, 'academic_period_id');
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(InstitutionAcademicGroup::class, 'academic_group_id');
    }

    public function issuer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'issued_by');
    }

    public function charges(): HasMany
    {
        return $this->hasMany(StudentFeeCharge::class);
    }
}
