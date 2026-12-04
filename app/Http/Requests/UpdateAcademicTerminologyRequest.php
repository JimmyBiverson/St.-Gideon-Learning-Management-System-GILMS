<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use App\Models\User;
use App\Services\InstitutionRoleAccess;

class UpdateAcademicTerminologyRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();

        return $user instanceof User
            && app(InstitutionRoleAccess::class)->hasPermission(
                $user,
                'institution.settings.manage',
                request: $this,
            );
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'level' => ['sometimes', 'required', 'in:primary,secondary,tertiary'],
            'singular' => ['required', 'string', 'max:40', 'regex:/^[\pL\pN][\pL\pN\s\-]*$/u'],
            'plural' => ['required', 'string', 'max:40', 'different:singular', 'regex:/^[\pL\pN][\pL\pN\s\-]*$/u'],
            'course_levels' => ['sometimes', 'required', 'array:beginner,intermediate,advanced', 'required_array_keys:beginner,intermediate,advanced'],
            'course_levels.*' => ['required', 'string', 'max:50', 'distinct:ignore_case', 'regex:/^[\pL\pN][\pL\pN .&()\/\-]*$/u'],
        ];
    }
}
