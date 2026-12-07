<?php

use App\Services\WeightedAcademicResults;
use Illuminate\Validation\ValidationException;

it('reproduces the five weighted primary results and both aggregate methods', function () {
    $engine = new WeightedAcademicResults;
    $policy = $engine->validate(WeightedAcademicResults::primaryDefaults());
    $scores = ['ENG' => [88, 92], 'MATH' => [94, 99], 'SCI' => [80, 86], 'SST' => [88, 95], 'RE' => [94, 97]];
    $rows = [];
    foreach ($scores as $subject => [$mot, $eot]) {
        $rows[] = ['item' => $subject, 'course_code' => $subject, ...$engine->subject($policy, [
            'MOT' => ['state' => 'completed', 'score' => $mot], 'EOT' => ['state' => 'completed', 'score' => $eot],
        ])];
    }
    expect(array_column($rows, 'score'))->toBe([90.0, 97.0, 84.0, 92.0, 96.0])
        ->and(array_column($rows, 'grade'))->toBe(['D1', 'D1', 'D2', 'D1', 'D1']);
    $summary = $engine->term($policy, $rows);
    expect($summary['total'])->toBe(459.0)->and($summary['maximum'])->toBe(500)
        ->and($summary['average'])->toBe(91.8)->and($summary['aggregate'])->toBe(4)->and($summary['division'])->toBe('I');
    $compulsory = $engine->term([...$policy, 'aggregate_method' => 'compulsory', 'compulsory_codes' => ['ENG', 'MATH', 'SCI', 'SST']], $rows);
    expect($compulsory['aggregate'])->toBe(5)->and($compulsory['division'])->toBe('I');
    expect($engine->term([...$policy, 'aggregate_count' => 5], $rows)['division'])->toBeNull();
});

it('checks every grade boundary, half-up rounding, normalization and incomplete or exempt marks', function () {
    $engine = new WeightedAcademicResults;
    $policy = WeightedAcademicResults::primaryDefaults();
    $subject = fn ($a, $b) => $engine->subject($policy, [
        'MOT' => ['state' => 'completed', 'score' => $a], 'EOT' => ['state' => 'completed', 'score' => $b],
    ]);
    foreach ($policy['grades'] as $band) {
        expect($subject($band['minimum'], $band['minimum'])['grade'])->toBe($band['grade']);
        expect($subject($band['maximum'], $band['maximum'])['grade'])->toBe($band['grade']);
    }
    expect($subject(59.5, 59.5)['score'])->toBe(60.0)->and($subject(59.5, 59.5)['grade'])->toBe('C4');
    expect(fn () => $subject(-1, 10))->toThrow(ValidationException::class);
    expect(fn () => $subject(100, 101))->toThrow(ValidationException::class);
    $normalized = $engine->subject([...$policy, 'assessments' => [
        ['code' => 'MOT', 'maximum' => 20, 'weight' => 40], ['code' => 'EOT', 'maximum' => 50, 'weight' => 60],
    ]], ['MOT' => ['state' => 'completed', 'score' => 10], 'EOT' => ['state' => 'completed', 'score' => 50]]);
    expect($normalized['score'])->toBe(80.0);
    $missing = $engine->subject($policy, ['MOT' => ['state' => 'completed', 'score' => 0]]);
    $absent = $engine->subject($policy, ['MOT' => ['state' => 'absent'], 'EOT' => ['state' => 'absent']]);
    $exempt = $engine->subject($policy, ['MOT' => ['state' => 'exempted'], 'EOT' => ['state' => 'exempted']]);
    foreach ([$missing, $absent] as $incomplete) {
        expect($incomplete['score'])->toBeNull()->and($incomplete['grade'])->toBeNull();
        expect($engine->term($policy, [['item' => 'English', ...$incomplete]])['aggregate'])->toBeNull();
    }
    $term = $engine->term($policy, [['item' => 'English', ...$subject(100, 100)], ['item' => 'Science', ...$exempt]]);
    expect($term['maximum'])->toBe(100)->and($term['average'])->toBe(100.0)->and($term['aggregate'])->toBeNull();
    $invalid = $policy;
    $invalid['assessments'][0]['weight'] = 39;
    expect(fn () => $engine->validate($invalid))->toThrow(ValidationException::class);
    $invalid = $policy;
    $invalid['grades'][0]['maximum'] = 40;
    expect(fn () => $engine->validate($invalid))->toThrow(ValidationException::class);
});

it('uses competition ranking for ties and excludes incomplete results', function () {
    $engine = new WeightedAcademicResults;
    $policy = WeightedAcademicResults::primaryDefaults();
    $row = fn ($points, $total, $complete = true) => ['aggregate' => $points, 'total' => $total, 'average' => $total / 5,
        'subject_set' => ['A', 'B', 'C', 'D', 'E'], 'complete' => $complete];
    $results = [11 => $row(4, 459), 22 => $row(5, 448), 33 => $row(5, 448), 44 => $row(6, 437), 55 => $row(4, 490, false)];
    expect(array_column($engine->rank($policy, $results), 'position'))->toBe([1, 2, 2, 4]);
    expect($engine->rank([...$policy, 'ranking' => 'average'], $results)[22]['ranked'])->toBe(4);
});
