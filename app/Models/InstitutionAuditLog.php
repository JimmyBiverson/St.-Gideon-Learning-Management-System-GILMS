<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionAuditLog extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'institution_id',
        'actor_user_id',
        'subject_user_id',
        'action',
        'details',
        'created_at',
    ];

    /**
     * @var array<string, string>
     */
    protected $casts = [
        'details' => 'array',
        'created_at' => 'immutable_datetime',
    ];

    public $timestamps = false;

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(User::class, 'subject_user_id');
    }
}
