<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreAssessmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('course'));
    }

    public function rules(): array
    {
        $course = $this->route('course');

        return [
            'module_id' => ['nullable', Rule::exists('modules', 'id')->where('course_id', $course->id)],
            'module_quiz_id' => ['nullable', Rule::exists('module_quizzes', 'id')->where('module_id', $this->input('module_id'))],
            'question' => ['required', 'string', 'max:2000'],
            'option_a' => ['required', 'string', 'max:500'],
            'option_b' => ['required', 'string', 'max:500'],
            'option_c' => ['nullable', 'string', 'max:500'],
            'option_d' => ['nullable', 'string', 'max:500'],
            'correct_option' => ['required', 'in:a,b,c,d'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $correct = $this->input('correct_option');

                if (in_array($correct, ['c', 'd'], true) && blank($this->input('option_'.$correct))) {
                    $validator->errors()->add('correct_option', 'The correct answer must be one of the filled options.');
                }

                if (blank($this->input('option_c')) && filled($this->input('option_d'))) {
                    $validator->errors()->add('option_c', 'Fill option C before option D.');
                }
            },
        ];
    }
}
