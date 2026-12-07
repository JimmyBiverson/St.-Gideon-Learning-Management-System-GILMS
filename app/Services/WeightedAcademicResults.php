<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;
use Brick\Math\BigRational;
use Brick\Math\RoundingMode;

final class WeightedAcademicResults
{
    public static function primaryDefaults(): array
    {
        return [
            'precision' => 0, 'aggregate_method' => 'best', 'aggregate_count' => 4,
            'compulsory_codes' => [], 'ranking' => 'aggregate', 'ranking_scope' => 'stream',
            'assessments' => [
                ['code' => 'MOT', 'maximum' => 100, 'weight' => 40],
                ['code' => 'EOT', 'maximum' => 100, 'weight' => 60],
            ],
            'grades' => [
                ['minimum' => 0, 'maximum' => 39, 'grade' => 'F9', 'points' => 9, 'remark' => 'Weak'],
                ['minimum' => 40, 'maximum' => 44, 'grade' => 'P8', 'points' => 8, 'remark' => 'Needs improvement'],
                ['minimum' => 45, 'maximum' => 49, 'grade' => 'P7', 'points' => 7, 'remark' => 'Pass'],
                ['minimum' => 50, 'maximum' => 54, 'grade' => 'C6', 'points' => 6, 'remark' => 'Fair'],
                ['minimum' => 55, 'maximum' => 59, 'grade' => 'C5', 'points' => 5, 'remark' => 'Fairly good'],
                ['minimum' => 60, 'maximum' => 69, 'grade' => 'C4', 'points' => 4, 'remark' => 'Good'],
                ['minimum' => 70, 'maximum' => 79, 'grade' => 'C3', 'points' => 3, 'remark' => 'Good'],
                ['minimum' => 80, 'maximum' => 89, 'grade' => 'D2', 'points' => 2, 'remark' => 'Very good'],
                ['minimum' => 90, 'maximum' => 100, 'grade' => 'D1', 'points' => 1, 'remark' => 'Excellent'],
            ],
            'division_subject_count' => 4,
            'divisions' => [
                ['minimum' => 4, 'maximum' => 12, 'label' => 'I'],
                ['minimum' => 13, 'maximum' => 23, 'label' => 'II'],
                ['minimum' => 24, 'maximum' => 29, 'label' => 'III'],
                ['minimum' => 30, 'maximum' => 34, 'label' => 'IV'],
                ['minimum' => 35, 'maximum' => 36, 'label' => 'Ungraded'],
            ],
        ];
    }

    public function validate(array $policy): array
    {
        $codes = array_column($policy['assessments'], 'code');
        if (count($codes) !== count(array_unique($codes)) || array_sum(array_map(
            fn ($paper) => (int) round((float) $paper['weight'] * 100),
            $policy['assessments'],
        )) !== 10000) {
            throw ValidationException::withMessages(['assessments' => 'Assessment codes must be unique and their weights must total exactly 100%.']);
        }
        usort($policy['grades'], fn ($a, $b) => $a['minimum'] <=> $b['minimum']);
        $next = 0;
        foreach ($policy['grades'] as $band) {
            if ((int) $band['minimum'] !== $next || $band['maximum'] < $band['minimum']) {
                throw ValidationException::withMessages(['grades' => 'Grade bands must cover 0 to 100 without gaps or overlaps.']);
            }
            $next = (int) $band['maximum'] + 1;
        }
        if ($next !== 101 || count(array_unique(array_column($policy['grades'], 'grade'))) !== count($policy['grades'])) {
            throw ValidationException::withMessages(['grades' => 'Use unique grade names and cover 0 through 100.']);
        }
        $compulsory = $policy['compulsory_codes'];
        $required = (int) $policy['aggregate_count'];
        if (count($compulsory) > $required || ($policy['aggregate_method'] === 'compulsory' && count($compulsory) !== $required)) {
            throw ValidationException::withMessages(['compulsory_codes' => 'Map the required number of distinct compulsory subject codes.']);
        }
        usort($policy['divisions'], fn ($a, $b) => $a['minimum'] <=> $b['minimum']);
        $minimum = $policy['division_subject_count'] * min(array_column($policy['grades'], 'points'));
        foreach ($policy['divisions'] as $band) {
            if ((int) $band['minimum'] !== $minimum || $band['maximum'] < $band['minimum']) {
                throw ValidationException::withMessages(['divisions' => 'Division bands must be contiguous for the selected subject count and grade points.']);
            }
            $minimum = (int) $band['maximum'] + 1;
        }
        if ($policy['divisions'] && $minimum !== 1 + $policy['division_subject_count'] * max(array_column($policy['grades'], 'points'))) {
            throw ValidationException::withMessages(['divisions' => 'Division bands must cover the full possible aggregate.']);
        }

        return $policy;
    }

    public function subject(array $policy, array $marks): array
    {
        $sum = BigRational::zero();
        $statuses = [];
        $details = [];
        foreach ($policy['assessments'] as $paper) {
            $mark = $marks[$paper['code']] ?? ['state' => 'pending'];
            $state = $mark['state'];
            $score = $mark['score'] ?? null;
            $statuses[] = $state;
            if ($state === 'completed') {
                if (! is_numeric($score) || (float) $score < 0 || (float) $score > $paper['maximum']) {
                    throw ValidationException::withMessages(['marks' => "Enter a valid score for {$paper['code']}."]);
                }
                $sum = $sum->plus(BigRational::of($score)->multipliedBy($paper['weight'])->dividedBy($paper['maximum']));
            }
            $details[] = ['title' => $paper['code'], 'score' => $state === 'completed' ? (float) $score : null,
                'maximum' => $paper['maximum'], 'weight' => $paper['weight'], 'state' => $state, 'grade' => null];
        }
        $state = count(array_unique($statuses)) === 1 ? $statuses[0] : 'incomplete';
        $score = $state === 'completed' ? $sum->toScale((int) $policy['precision'], RoundingMode::HalfUp)->toFloat() : null;
        $grade = $score === null ? null : collect($policy['grades'])->first(
            fn ($band) => floor($score + 1e-9) >= $band['minimum'] && floor($score + 1e-9) <= $band['maximum']);

        return ['state' => $state, 'score' => $score, 'grade' => $grade['grade'] ?? null,
            'points' => isset($grade['points']) ? (int) $grade['points'] : null,
            'remark' => $grade['remark'] ?? null, 'assessments' => $details];
    }

    public function term(array $policy, array $subjects): array
    {
        $eligible = collect($subjects)->where('state', '!=', 'exempted');
        $completed = $eligible->isNotEmpty() && $eligible->every(fn ($row) => $row['state'] === 'completed');
        $counts = $eligible->filter(fn ($row) => $row['include_in_total'] ?? true);
        $total = $completed && $counts->isNotEmpty() ? round($counts->sum('score'), (int) $policy['precision']) : null;
        $maximum = $counts->count() * 100;
        $average = $total === null ? null : round($total * 100 / $maximum, 1, PHP_ROUND_HALF_UP);
        $aggregate = $division = null;
        if ($completed) {
            $candidates = $eligible->whereNotNull('points')->filter(fn ($row) => $row['include_in_aggregate'] ?? true);
            $compulsory = collect($policy['compulsory_codes']);
            $fixed = $candidates->whereIn('course_code', $compulsory)->unique('course_code');
            $remaining = $policy['aggregate_count'] - $fixed->count();
            $best = $policy['aggregate_method'] === 'best'
                ? $fixed->concat($candidates->whereNotIn('course_code', $compulsory)->sortBy('points')->take($remaining))
                : $fixed;
            if ($fixed->count() === $compulsory->count() && $best->count() === (int) $policy['aggregate_count']) {
                $aggregate = $best->sum('points');
                if ((int) $policy['aggregate_count'] === (int) $policy['division_subject_count']) {
                    $division = collect($policy['divisions'])->first(fn ($band) => $aggregate >= $band['minimum']
                        && $aggregate <= $band['maximum'] && $fixed->every(fn ($row) => $row['points'] <= ($band['max_compulsory_points'] ?? PHP_INT_MAX)))['label'] ?? null;
                }
            }
        }

        return ['complete' => $completed, 'total' => $total, 'maximum' => $maximum, 'average' => $average,
            'aggregate' => $aggregate, 'division' => $division, 'subject_set' => $counts->pluck('item')->sort()->values()->all()];
    }

    public function rank(array $policy, array $results): array
    {
        $results = array_filter($results, fn ($row) => $row['complete'] && $row['average'] !== null
            && ($policy['ranking'] === 'average' || $row['aggregate'] !== null));
        $comparable = collect($results)->pluck('subject_set')->map(fn ($set) => json_encode($set))->unique()->count() === 1;
        $key = fn ($row) => $policy['ranking'] === 'average' ? [-$row['average']]
            : [$row['aggregate'], $comparable ? -$row['total'] : -$row['average']];
        uasort($results, fn ($a, $b) => $key($a) <=> $key($b));
        $positions = [];
        $last = null;
        $counter = $position = 0;
        foreach ($results as $id => $row) {
            $counter++;
            $value = $key($row);
            if ($value !== $last) {
                $last = $value;
                $position = $counter;
            }
            $positions[$id] = ['position' => $position, 'ranked' => count($results)];
        }

        return $positions;
    }
}
