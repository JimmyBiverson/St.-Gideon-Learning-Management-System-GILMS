<?php

namespace App\Services;

final class AcademicGradingScale
{
    /** @return array{maximum: float, bands: list<array{minimum: float, grade: string}>} */
    public static function display(array $rules): array
    {
        $maximum = $rules['maximum_score'] ?? $rules['max_score'] ?? 100;
        $bands = [];
        $entries = is_array($rules['scale'] ?? null) ? $rules['scale'] : [];

        foreach ($entries as $key => $entry) {
            $minimum = is_array($entry) ? ($entry['minimum'] ?? null) : $entry;
            $grade = is_array($entry) ? ($entry['grade'] ?? null) : $key;
            if (is_numeric($minimum) && is_scalar($grade) && (string) $grade !== '') {
                $bands[] = ['minimum' => (float) $minimum, 'grade' => (string) $grade];
            }
        }

        usort($bands, fn (array $left, array $right): int => $right['minimum'] <=> $left['minimum']);

        return ['maximum' => is_numeric($maximum) && $maximum > 0 ? (float) $maximum : 100.0, 'bands' => $bands];
    }

    public static function grade(float $score, array $scale): ?string
    {
        $percentage = 100 * $score / $scale['maximum'];
        foreach ($scale['bands'] as $band) {
            if ($percentage >= $band['minimum']) {
                return $band['grade'];
            }
        }

        return null;
    }
}
