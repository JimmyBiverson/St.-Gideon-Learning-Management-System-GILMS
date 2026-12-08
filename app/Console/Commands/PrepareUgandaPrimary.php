<?php

namespace App\Console\Commands;

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Services\InstitutionRoleCatalog;
use App\Services\WeightedAcademicResults;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class PrepareUgandaPrimary extends Command
{
    protected $signature = 'gilms:prepare-uganda-primary {institution} {--apply : Create missing curriculum and term records}';

    protected $description = 'Prepare Uganda primary classes, learning areas and the verified 2026 term calendar';

    public function handle(InstitutionRoleCatalog $roles): int
    {
        $school = Institution::where('status', 'active')->where('academic_level', 'primary')->find($this->argument('institution'));
        if (! $school) {
            $this->error('Choose an active primary institution ID.');

            return self::FAILURE;
        }
        if (! $this->option('apply')) {
            $this->info("Preview for {$school->name}: three nursery classes, Primary 1–7, the learning-area catalogue, the official 2026 terms, and system role definitions. Run with --apply to save.");

            return self::SUCCESS;
        }
        $counts = DB::transaction(function () use ($school, $roles): array {
            $school = Institution::query()->lockForUpdate()->findOrFail($school->id);
            $counts = ['classes_added' => 0, 'stages_filled' => 0, 'subjects_added' => 0, 'terms_added' => 0];
            foreach (config('uganda_primary.classes') as $name => $stage) {
                $aliases = preg_match('/^P\.(\d)$/', $name, $matches) ? [$name, 'P'.$matches[1], 'Primary '.$matches[1], 'P '.$matches[1]] : [$name];
                $group = InstitutionAcademicGroup::where('institution_id', $school->id)->whereNull('parent_id')
                    ->where('level_snapshot', 'primary')->where('group_type', 'class')->whereIn('name', $aliases)->first();
                if (! $group) {
                    $group = InstitutionAcademicGroup::create(['institution_id' => $school->id, 'name' => $name,
                        'group_type' => 'class', 'level_snapshot' => 'primary', 'is_active' => true]);
                    $counts['classes_added']++;
                }
                if ($group->primary_stage === null) {
                    $group->forceFill(['primary_stage' => $stage])->save();
                    $counts['stages_filled']++;
                }
                foreach (config("uganda_primary.learning_areas.{$stage}") as [$code, $subject, $eligible]) {
                    $key = ['institution_id' => $school->id, 'academic_group_id' => $group->id, 'code' => $code];
                    if (! DB::table('institution_curriculum_subjects')->where($key)->exists()) {
                        DB::table('institution_curriculum_subjects')->insert($key + ['name' => $subject, 'aggregate_eligible' => $eligible]);
                        $counts['subjects_added']++;
                    }
                }
            }
            foreach (config('uganda_primary.terms') as [$name, $start, $end]) {
                $query = AcademicPeriod::where('institution_id', $school->id)->where('level', 'primary')
                    ->whereDate('starts_on', $start)->whereDate('ends_on', $end);
                if (! $query->exists()) {
                    AcademicPeriod::create(['institution_id' => $school->id, 'level' => 'primary', 'starts_on' => $start, 'ends_on' => $end,
                        'name' => $name.' · 2026', 'academic_year' => '2026',
                        'grading_rules' => ['weighted' => WeightedAcademicResults::primaryDefaults()], 'fee_clearance_percentage' => 100]);
                    $counts['terms_added']++;
                }
            }
            $branding = [
                'title' => 'End-of-Term Report', 'accent' => '#1245BD', 'show_grade_key' => true,
                'school_name' => str_contains(strtolower($school->name), 'gideon') ? 'St. Gideon Junior School' : $school->name,
            ];
            $template = array_replace($branding, $school->report_template ?? []);
            if ($template['title'] === 'Academic Report Card') {
                $template['title'] = $branding['title'];
            }
            $school->update(['report_template' => $template]);
            $roles->provision($school);

            return $counts;
        });
        $this->table(array_keys($counts), [array_values($counts)]);

        return self::SUCCESS;
    }
}
