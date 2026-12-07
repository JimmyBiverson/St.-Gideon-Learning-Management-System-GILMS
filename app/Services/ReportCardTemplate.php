<?php

namespace App\Services;

use App\Models\Institution;
use Illuminate\Support\Facades\Storage;

final class ReportCardTemplate
{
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
            'show_grade_key' => false,
            'show_teacher_comment' => true,
            'show_head_comment' => true,
            'show_online' => true,
            'logo_path' => null,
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
        if (! $template['logo'] && $institution->exists && Institution::where('status', 'active')->count() === 1) {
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

        return $template;
    }
}
