<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentFeeCharge extends Model
{
    /** @use HasFactory<\Database\Factories\StudentFeeChargeFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'academic_period_id',
        'student_id',
        'issued_by',
        'class_tuition_plan_id',
        'description',
        'amount_ugx',
        'due_on',
        'period_name_snapshot',
        'level_snapshot',
    ];

    protected $casts = [
        'amount_ugx' => 'integer',
        'due_on' => 'date',
    ];

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(FeePaymentAllocation::class, 'student_fee_charge_id');
    }
}
