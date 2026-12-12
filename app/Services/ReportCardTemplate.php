<?php

namespace App\Services;

use App\Models\Institution;
use Illuminate\Support\Facades\Storage;

final class ReportCardTemplate
{
    public static function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:80'], 'school_name' => ['required', 'string', 'max:160'],
            'title' => ['required', 'string', 'max:80'], 'accent' => ['required', 'regex:/^#[a-f0-9]{6}$/i'],
            'footer' => ['nullable', 'string', 'max:180'], 'signer_name' => ['nullable', 'string', 'max:100'],
            'motto' => ['nullable', 'string', 'max:120'], 'address' => ['nullable', 'string', 'max:180'],
            'telephone' => ['nullable', 'string', 'max:80'], 'contact_email' => ['nullable', 'email', 'max:120'],
            'teacher_name' => ['nullable', 'string', 'max:100'], 'teacher_label' => ['nullable', 'string', 'max:60'],
            'signer_title' => ['nullable', 'string', 'max:60'],
            'show_grade_key' => ['required', 'boolean'], 'show_teacher_comment' => ['required', 'boolean'],
            'show_head_comment' => ['required', 'boolean'], 'show_online' => ['required', 'boolean'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:512'],
            'signature' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:256'],
            'remove_logo' => ['nullable', 'boolean'], 'remove_signature' => ['nullable', 'boolean'],
        ];
    }

    public static function defaults(Institution $institution): array
    {
        return [
            'name' => 'Academic report',
            'school_name' => $institution->name,
            'title' => 'Academic Report Card',
            'accent' => '#1245BD',
            'motto' => 'WHERE THERE IS A WILL THERE IS A WAY',
            'address' => '', 'telephone' => '', 'contact_email' => '',
            'teacher_name' => '', 'teacher_label' => 'Class teacher',
            'footer' => '',
            'signer_name' => '',
            'signer_title' => 'Headteacher',
            'show_grade_key' => true,
            'show_teacher_comment' => true,
            'show_head_comment' => true,
            'show_online' => true,
            'logo_path' => null,
            'logo_removed' => false,
            'signature_path' => null,
        ];
    }

    public static function preview(Institution $institution, ?array $settings): array
    {
        $template = array_replace(self::defaults($institution), $settings ?? []);
        $disk = Storage::disk('local');
        foreach (['logo', 'signature'] as $kind) {
            $path = $template["{$kind}_path"];
            $template[$kind] = null;
            if ($path && $disk->exists($path)) {
                $mime = $disk->mimeType($path);
                if (in_array($mime, ['image/png', 'image/jpeg', 'image/webp'], true)) {
                    $template[$kind] = 'data:'.$mime.';base64,'.base64_encode($disk->get($path));
                }
            }
            unset($template["{$kind}_path"]);
        }
        if (! $template['logo'] && ! $template['logo_removed'] && $institution->exists && Institution::where('status', 'active')->count() === 1) {
            $fields = \App\Models\Setting::where('type', 'system')->first()?->fields ?? [];
            $url = $fields['logo_light'] ?? $fields['logo_dark'] ?? '';
            $path = parse_url($url, PHP_URL_PATH) ?: '';
            if (preg_match('~^/storage/[0-9]+/[^/%\\\\]+\.(?:png|jpe?g|webp)$~i', $path)) {
                $path = substr($path, strlen('/storage/'));
                $public = Storage::disk('public');
                if ($public->exists($path) && $public->size($path) <= 1024 * 1024
                    && in_array($mime = $public->mimeType($path), ['image/png', 'image/jpeg', 'image/webp'], true)) {
                    $template['logo'] = 'data:'.$mime.';base64,'.base64_encode($public->get($path));
                }
            }
        }

        unset($template['logo_removed']);

        return $template;
    }
}
