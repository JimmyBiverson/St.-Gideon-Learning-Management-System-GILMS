<?php

namespace App\Services;

use App\Enums\LevelType;
use App\Models\Institution;
use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class AcademicTerminology
{
    private string $settingsKey = 'academic_terminology';

    private ?string $level = null;

    public function forInstitution(?Institution $institution): self
    {
        // The original school owns the pre-existing public website settings.
        $key = 'academic_terminology';
        if ($institution && $institution->id !== (int) Institution::min('id')) {
            $key .= '_'.$institution->id;
        }
        if ($this->settingsKey !== $key || $this->level !== $institution?->academic_level) {
            $this->resolvedLabels = null;
        }
        $this->settingsKey = $key;
        $this->level = $institution?->academic_level;

        return $this;
    }

    /** @var array{singular: string, plural: string}|null */
    private ?array $resolvedLabels = null;

    /** @return array{singular: string, plural: string} */
    public function labels(): array
    {
        return $this->resolvedLabels ??= Cache::rememberForever($this->settingsKey, function (): array {
            $fields = Setting::where('type', $this->settingsKey)->first()?->fields ?? [];

            return [
                'singular' => $fields['singular'] ?? ($this->level === 'tertiary' ? 'Course' : 'Subject'),
                'plural' => $fields['plural'] ?? ($this->level === 'tertiary' ? 'Courses' : 'Subjects'),
            ];
        });
    }

    /** @return array<string, string> */
    public function courseLevelLabels(): array
    {
        return Cache::rememberForever($this->settingsKey.'.course_levels', function (): array {
            $saved = Setting::where('type', $this->settingsKey)->first()?->fields['course_levels'] ?? [];
            $labels = [];
            foreach (LevelType::cases() as $level) {
                $labels[$level->value] = $saved[$level->value] ?? $level->getLabel();
            }

            return $labels;
        });
    }

    /** @param array{singular: string, plural: string, level?: string, course_levels?: array<string, string>} $labels */
    public function save(array $labels): void
    {
        $setting = Setting::firstOrNew(['type' => $this->settingsKey]);
        $setting->fill([
            'title' => 'Academic Terminology Settings',
            'fields' => array_merge($setting->fields ?? [], $labels),
        ])->save();
        Cache::forget($this->settingsKey.'.level');
        Cache::forget($this->settingsKey.'.course_levels');

        Cache::forget($this->settingsKey);
        $this->resolvedLabels = null;
    }

    public function institutionLevel(): string
    {
        return Cache::rememberForever($this->settingsKey.'.level', fn (): string => Setting::where('type', $this->settingsKey)->first()?->fields['level'] ?? $this->level ?? '');
    }

    public function label(bool $plural = false, bool $lowercase = false): string
    {
        $label = $this->labels()[$plural ? 'plural' : 'singular'];

        return $lowercase ? Str::lower($label) : $label;
    }

    /** Only call with display copy known to describe the academic entity. */
    public function text(string $text): string
    {
        return preg_replace_callback('/\b(subjects?|courses?)\b/i', function (array $match): string {
            $word = $match[0];
            $label = $this->label(str_ends_with(strtolower($word), 's'));

            if ($word === strtoupper($word)) {
                return Str::upper($label);
            }

            return $word === strtolower($word) ? Str::lower($label) : $label;
        }, $text);
    }

    /** @param array<string, mixed> $translations @return array<string, mixed> */
    public function translations(array $translations): array
    {
        foreach ($translations as $key => $value) {
            if (is_array($value)) {
                $translations[$key] = $this->translations($value);
            } elseif (is_string($value) && preg_match('/(^|_)(courses?|subjects?)(_|$)/', $key)
                && ! preg_match('/mail|email|message/', $key)) {
                $translations[$key] = $this->text($value);
            }
        }

        return $translations;
    }
}
