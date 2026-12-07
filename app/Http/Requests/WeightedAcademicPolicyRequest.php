<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class WeightedAcademicPolicyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // The route and controller enforce institution access.
    }

    public function rules(): array
    {
        return [
            'precision' => ['required', 'integer', 'between:0,2'],
            'aggregate_method' => ['required', Rule::in(['best', 'compulsory'])],
            'aggregate_count' => ['required', 'integer', 'between:1,12'],
            'compulsory_codes' => ['present', 'array', 'max:12'],
            'compulsory_codes.*' => ['required', 'alpha_dash:ascii', 'max:30', 'distinct:ignore_case'],
            'ranking' => ['required', Rule::in(['aggregate', 'average'])],
            'ranking_scope' => ['sometimes', Rule::in(['stream', 'class'])],
            'assessments' => ['required', 'array', 'min:1', 'max:12'],
            'assessments.*.code' => ['required', 'alpha_dash:ascii', 'uppercase', 'max:20', 'distinct'],
            'assessments.*.maximum' => ['required', 'numeric', 'decimal:0,2', 'between:1,999999.99'],
            'assessments.*.weight' => ['required', 'numeric', 'decimal:0,2', 'between:0.01,100'],
            'grades' => ['required', 'array', 'min:1', 'max:20'],
            'grades.*.minimum' => ['required', 'integer', 'between:0,100'],
            'grades.*.maximum' => ['required', 'integer', 'between:0,100'],
            'grades.*.grade' => ['required', 'string', 'max:12'],
            'grades.*.points' => ['required', 'integer', 'between:1,99'],
            'grades.*.remark' => ['required', 'string', 'max:100'],
            'division_subject_count' => ['required', 'integer', 'between:1,12'],
            'divisions' => ['present', 'array', 'max:20'],
            'divisions.*.minimum' => ['required', 'integer', 'between:1,1188'],
            'divisions.*.maximum' => ['required', 'integer', 'between:1,1188'],
            'divisions.*.label' => ['required', 'string', 'max:40'],
            'divisions.*.max_compulsory_points' => ['nullable', 'integer', 'between:1,99'],
        ];
    }
}
