<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateModuleRequest extends FormRequest
{
    /** @var list<string> */
    public const INTERACTIVE_MODE_IDS = [
        'counting-box', 'place-value', 'fraction-grid', 'money-clock',
        'measurement-metric', 'polygon-explorer', 'linear-balance', 'algebra-match',
        'quadratic-explorer', 'number-base-factor', 'addmath-functions', 'addmath-prog-log',
    ];

    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('course'));
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'content_type' => ['sometimes', 'required', 'in:link,file,embed,forum'],
            'media_url' => ['sometimes', 'nullable', 'string', 'max:2048'],
            'file' => ['sometimes', 'nullable', 'file', 'mimes:pdf,doc,docx,ppt,pptx', 'max:15360'],
            'duration_minutes' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:1440'],
            'transcript' => ['sometimes', 'nullable', 'string', 'max:50000'],
            'worksheet' => ['sometimes', 'nullable', 'array'],
            'worksheet.enabled' => ['required_with:worksheet', 'boolean'],
            'worksheet.instruction' => ['required_if:worksheet.enabled,true', 'nullable', 'string', 'max:1000'],
            'worksheet.placeholder' => ['nullable', 'string', 'max:100'],
            'worksheet.reference_url' => ['nullable', 'url', 'max:2048'],
            'worksheet.accepted_answers' => ['required_if:worksheet.enabled,true', 'nullable', 'array', 'max:5'],
            'worksheet.accepted_answers.0' => ['required_if:worksheet.enabled,true', 'nullable', 'string', 'max:100'],
            'worksheet.accepted_answers.*' => ['nullable', 'string', 'max:100'],
            'post_first_message' => ['sometimes', 'boolean'],
            'is_hidden' => ['sometimes', 'boolean'],
            'notes_enabled' => ['sometimes', 'boolean'],
            'quizzes_enabled' => ['sometimes', 'boolean'],
            'interactive_modes' => ['sometimes', 'nullable', 'array', 'max:12'],
            'interactive_modes.*' => ['string', Rule::in(self::INTERACTIVE_MODE_IDS)],
        ];
    }
}
