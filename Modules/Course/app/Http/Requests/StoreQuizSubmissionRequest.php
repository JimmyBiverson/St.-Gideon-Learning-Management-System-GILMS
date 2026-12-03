<?php

namespace Modules\Course\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuizSubmissionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() && (int) $this->input('user_id') === (int) $this->user()->id;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'submission_id' => 'nullable|exists:quiz_submissions,id',
            'section_quiz_id' => 'required|exists:section_quizzes,id',
            'user_id' => 'required|exists:users,id',
            'answers' => 'required|array',
            'answers.*' => 'required|array',
            'answers.*.question_id' => ['required', 'distinct', Rule::exists('quiz_questions', 'id')->where('section_quiz_id', $this->input('section_quiz_id'))],
            'answers.*.answer' => 'required|array',
            'answers.*.answer.*' => 'required|string',
        ];
    }
}
