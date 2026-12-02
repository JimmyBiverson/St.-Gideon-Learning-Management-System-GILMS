<?php

namespace App\Http\Requests;

use App\Services\InstitutionRoleAccess;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SyncInstitutionRolesRequest extends FormRequest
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
            'role_ids' => ['required', 'array'],
            'role_ids.*' => ['required', 'integer', 'distinct'],
        ];
    }
}
