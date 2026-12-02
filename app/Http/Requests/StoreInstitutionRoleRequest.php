<?php

namespace App\Http\Requests;

use App\Services\InstitutionRoleAccess;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInstitutionRoleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null
            && app(InstitutionRoleAccess::class)->hasPermission(
                $this->user(),
                'institution.roles.manage',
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
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', Rule::in(['Administration', 'Academics', 'Leadership', 'Finance', 'Teaching', 'Support', 'Learners'])],
            'description' => ['nullable', 'string', 'max:1000'],
            'permissions' => ['present', 'array'],
            'permissions.*' => ['required', 'string', 'distinct', Rule::in(array_keys(app(InstitutionRoleCatalog::class)->permissions()))],
            'available_levels' => ['nullable', 'array'],
            'available_levels.*' => ['required', 'string', 'distinct', Rule::in(['primary', 'secondary', 'tertiary'])],
        ];
    }
}
