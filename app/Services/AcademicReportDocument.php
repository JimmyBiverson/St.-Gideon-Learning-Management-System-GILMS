<?php

namespace App\Services;

use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\InstitutionAcademicEnrollment;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Support\Facades\Storage;

final class AcademicReportDocument
{
    public function __construct(private AcademicReportAccessService $access, private ReportVerificationService $verification) {}

    public function data(AcademicReport $report): array
    {
        $report->loadMissing(['student.media', 'academicPeriod']);
        $institution = Institution::findOrFail($report->institution_id);
        $version = $report->versions()->where('revision', $report->revision)->where('status', 'published')->first();
        $settings = $report->template_snapshot ?? ($report->status === 'published' ? null : $institution->report_template);
        $template = ReportCardTemplate::preview($institution, $settings);
        $enrollment = InstitutionAcademicEnrollment::where('institution_id', $report->institution_id)
            ->where('academic_period_id', $report->academic_period_id)->where('student_id', $report->student_id)->first();
        $photo = null;
        $media = $report->student->getMedia('*', ['name' => 'profile'])->first();
        if ($media && in_array($media->mime_type, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            $disk = Storage::disk($media->disk);
            $path = $media->getPathRelativeToRoot();
            if ($disk->exists($path) && $disk->size($path) <= 8 * 1024 * 1024) {
                $bytes = $disk->get($path);
                $source = is_string($bytes) ? @imagecreatefromstring($bytes) : false;
                if ($source) {
                    $thumbnail = imagescale($source, 300);
                    if ($thumbnail) {
                        ob_start();
                        imagejpeg($thumbnail, null, 85);
                        $photo = 'data:image/jpeg;base64,'.base64_encode(ob_get_clean());
                    }
                }
            }
        }
        $policy = $report->grading_rules_snapshot['weighted'] ?? null;
        $summary = $report->academic_summary ?? [];

        return [
            'template' => $template, 'photo' => $photo, 'learner' => $report->student->name,
            'period' => $report->period_name_snapshot, 'year' => $report->academicPeriod->academic_year ?? $report->academicPeriod->starts_on?->format('Y'),
            'group' => $summary['group_name'] ?? $enrollment?->group_name_snapshot,
            'admission' => $summary['admission_number'] ?? $enrollment?->admission_number,
            'sex' => $summary['sex'] ?? $enrollment?->sex, 'summary' => $summary,
            'results' => $report->results, 'comments' => $report->staff_comments ?? [],
            'assessments' => $policy['assessments'] ?? [],
            'grades' => $policy ? array_reverse($policy['grades']) : AcademicGradingScale::display($report->grading_rules_snapshot ?? [])['bands'],
            'reference' => $version?->reference, 'qr' => $version ? $this->verification->qr($version) : null,
            'balance' => $this->access->accessDecision($report->student, $report->academic_period_id)['balance_ugx'],
            'nextTerm' => \App\Models\AcademicPeriod::where('institution_id', $report->institution_id)
                ->where('level', $report->level_snapshot)->where('starts_on', '>', $report->academicPeriod->ends_on)
                ->orderBy('starts_on')->first()?->starts_on?->format('l, j F Y'),
            'draft' => $report->status !== 'published',
        ];
    }

    public function sample(Institution $institution): array
    {
        $policy = WeightedAcademicResults::primaryDefaults();
        $engine = new WeightedAcademicResults;
        $subjects = [
            ['English', 88, 92], ['Mathematics', 94, 99], ['Integrated Science', 80, 86],
            ['Social Studies', 88, 95], ['Religious Education', 94, 97],
        ];
        $results = array_map(fn ($row) => ['item' => $row[0], 'course_code' => $row[0],
            ...$engine->subject($policy, ['MOT' => ['state' => 'completed', 'score' => $row[1]], 'EOT' => ['state' => 'completed', 'score' => $row[2]]])], $subjects);
        $template = ReportCardTemplate::preview($institution, $institution->report_template);
        $template['signature'] = null;
        $template['signer_name'] = null;
        $template['teacher_name'] = null;
        $template['show_grade_key'] = true;

        return [
            'template' => $template, 'photo' => null, 'learner' => 'Sample Learner', 'period' => 'Term II',
            'year' => (string) now()->year, 'group' => 'Primary 6', 'admission' => 'DEMO', 'sex' => null,
            'summary' => $engine->term($policy, $results), 'reference' => null, 'qr' => null,
            'results' => $results, 'comments' => ['academics' => 'A strong term. Keep building confidence in Science.', 'leadership' => 'Good progress across the assessed subjects.'],
            'assessments' => $policy['assessments'], 'grades' => array_reverse($policy['grades']), 'balance' => 0,
            'draft' => true, 'isSample' => true,
        ];
    }

    public function pdf(array $cards): string
    {
        $options = new Options(['isRemoteEnabled' => false, 'isPhpEnabled' => false, 'defaultFont' => 'DejaVu Sans', 'defaultMediaType' => 'print']);
        $pdf = new Dompdf($options);
        $pdf->loadHtml(view('academic.report-cards', ['cards' => $cards, 'pdf' => true])->render(), 'UTF-8');
        $pdf->setPaper('A4', 'portrait');
        $pdf->render();

        return $pdf->output();
    }
}
