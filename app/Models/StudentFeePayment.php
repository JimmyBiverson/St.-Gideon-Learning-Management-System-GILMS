<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentFeePayment extends Model
{
    /** @use HasFactory<\Database\Factories\StudentFeePaymentFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'academic_period_id',
        'student_id',
        'confirmed_by',
        'reversed_by',
        'reference',
        'method',
        'status',
        'amount_ugx',
        'confirmed_at',
        'reversed_at',
        'reversal_reason',
    ];

    protected $casts = [
        'amount_ugx' => 'integer',
        'confirmed_at' => 'datetime',
        'reversed_at' => 'datetime',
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
        return $this->hasMany(FeePaymentAllocation::class);
    }

    public function confirmedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'confirmed_by');
    }

    public function reversedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reversed_by');
    }
}
