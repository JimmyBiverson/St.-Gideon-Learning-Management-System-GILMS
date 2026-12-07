<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AcademicReportVersion extends Model
{
    protected $fillable = ['academic_report_id', 'revision', 'reference', 'verification_hash', 'verification_token', 'status', 'snapshot'];

    protected $hidden = ['verification_token', 'verification_hash', 'snapshot'];

    protected $casts = ['verification_token' => 'encrypted', 'snapshot' => 'array'];
}
