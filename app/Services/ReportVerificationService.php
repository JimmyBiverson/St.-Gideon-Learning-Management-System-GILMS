<?php

namespace App\Services;

use App\Models\AcademicReport;
use App\Models\AcademicReportVersion;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Support\Str;

final class ReportVerificationService
{
    public function issue(AcademicReport $report): AcademicReportVersion
    {
        $token = Str::random(48);

        return $report->versions()->create([
            'revision' => $report->revision, 'reference' => 'RC-'.strtoupper(Str::random(16)),
            'verification_hash' => hash('sha256', $token), 'verification_token' => $token,
            'status' => 'published', 'snapshot' => $report->attributesToArray(),
        ]);
    }

    public function qr(AcademicReportVersion $version): string
    {
        $options = new QROptions(['outputType' => QRCode::OUTPUT_IMAGE_PNG, 'scale' => 5, 'imageBase64' => true]);

        return (new QRCode($options))->render(route('academic-report.verify', $version->verification_token));
    }
}
