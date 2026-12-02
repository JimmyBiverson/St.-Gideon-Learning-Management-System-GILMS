<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeePaymentAllocation extends Model
{
    /** @use HasFactory<\Database\Factories\FeePaymentAllocationFactory> */
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'student_fee_payment_id',
        'student_fee_charge_id',
        'amount_ugx',
    ];

    protected $casts = [
        'amount_ugx' => 'integer',
    ];

    public function payment(): BelongsTo
    {
        return $this->belongsTo(StudentFeePayment::class, 'student_fee_payment_id');
    }

    public function charge(): BelongsTo
    {
        return $this->belongsTo(StudentFeeCharge::class, 'student_fee_charge_id');
    }
}
