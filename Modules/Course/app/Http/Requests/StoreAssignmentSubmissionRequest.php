<?php

namespace Modules\Course\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreAssignmentSubmissionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'course_assignment_id' => 'required|exists:course_assignments,id',
            'attachment_type' => 'nullable|in:url,file',
            'attachment_path' => 'nullable|required_if:attachment_type,url|string|max:2048',
            'attachment' => 'nullable|file|max:10240|mimes:pdf,doc,docx,txt,zip,jpg,jpeg,png',
            'comment' => 'nullable|string|max:10000',
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->hasFile('attachment') && $this->filled('attachment_path')) {
                    $validator->errors()->add('attachment', 'Submit either a file or a URL, not both.');
                }

                if (! $this->hasFile('attachment') && ! $this->filled('attachment_path') && ! $this->filled('comment')) {
                    $validator->errors()->add('comment', 'Add a response or attach a file before submitting.');
                }
            },
        ];
    }
}
