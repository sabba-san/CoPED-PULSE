<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Module;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/**
 * Instructor setup of file-upload assignments: as a subtopic of its own or as a material inside one.
 */
class AssignmentController extends Controller
{
    /** Add an assignment as a new subtopic of a topic. */
    public function storeSubtopic(Request $request, Course $course, Module $module): RedirectResponse
    {
        $this->authorizeModule($course, $module);

        $validated = $request->validate($this->rules());

        $lesson = $module->lessons()->create([
            'title' => $validated['title'],
            'content_type' => 'assignment',
            'order' => ($module->lessons()->max('order') ?? 0) + 1,
        ]);
        $this->syncAttachments($request, $lesson->assignment()->create($this->settings($validated)));

        return back()->with('success', 'Assignment added.');
    }

    /** Add an assignment as an extra material inside an existing subtopic. */
    public function storeMaterial(Request $request, Course $course, Module $module, Lesson $lesson): RedirectResponse
    {
        $this->authorizeModule($course, $module);
        abort_if($lesson->module_id !== $module->id, 404);

        $validated = $request->validate($this->rules());

        $material = $lesson->materials()->create([
            'title' => $validated['title'],
            'content_type' => 'assignment',
            'content_url' => null,
            'order' => ($lesson->materials()->max('order') ?? 0) + 1,
        ]);
        $this->syncAttachments($request, $material->assignment()->create($this->settings($validated) + ['lesson_id' => $lesson->id]));

        return back()->with('success', 'Assignment added.');
    }

    public function update(Request $request, Course $course, Assignment $assignment): RedirectResponse
    {
        $this->authorize('update', $course);
        $lesson = $assignment->lesson()->firstOrFail();
        abort_if($lesson->module->course_id !== $course->id, 404);
        $this->authorize('update', $lesson->module);

        $validated = $request->validate($this->rules());

        $assignment->update($this->settings($validated));
        $this->syncAttachments($request, $assignment);
        ($assignment->material ?? $lesson)->update(['title' => $validated['title']]);

        return back()->with('success', 'Assignment updated.');
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'instructions' => ['nullable', 'string', 'max:5000'],
            'opens_at' => ['nullable', 'date'],
            'due_at' => ['nullable', 'date', 'after_or_equal:opens_at'],
            'allow_late' => ['boolean'],
            'allowed_types' => ['required', 'array', 'min:1'],
            'allowed_types.*' => ['string', Rule::in(array_keys(Assignment::FILE_TYPES))],
            'max_files' => ['required', 'integer', 'min:1', 'max:5'],
            'max_grade' => ['required', 'integer', 'min:1', 'max:1000'],
            'require_declaration' => ['boolean'],
            'question_files' => ['nullable', 'array', 'max:5'],
            'question_files.*' => ['file', 'max:'.Assignment::MAX_FILE_KB],
            'remove_attachments' => ['nullable', 'array'],
            'remove_attachments.*' => ['integer'],
        ];
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function settings(array $validated): array
    {
        return [
            'instructions' => $validated['instructions'] ?? null,
            'opens_at' => $validated['opens_at'] ?? null,
            'due_at' => $validated['due_at'] ?? null,
            'allow_late' => (bool) ($validated['allow_late'] ?? false),
            'allowed_types' => array_values($validated['allowed_types']),
            'max_files' => $validated['max_files'],
            'max_grade' => $validated['max_grade'],
            'require_declaration' => (bool) ($validated['require_declaration'] ?? true),
        ];
    }

    /** Apply removed and newly uploaded question files to the assignment. */
    private function syncAttachments(Request $request, Assignment $assignment): void
    {
        $disk = Storage::disk(Assignment::DISK);
        $remove = array_map('intval', $request->input('remove_attachments', []));
        $kept = [];

        foreach ($assignment->attachments ?? [] as $index => $file) {
            if (in_array($index, $remove, true)) {
                $disk->delete($file['path']);
            } else {
                $kept[] = $file;
            }
        }

        foreach ($request->file('question_files', []) as $upload) {
            if (count($kept) >= 5) {
                break;
            }
            $kept[] = [
                'name' => $upload->getClientOriginalName(),
                'path' => $upload->store('assignment-questions/'.$assignment->id, Assignment::DISK),
                'size' => $upload->getSize(),
            ];
        }

        $assignment->update(['attachments' => $kept ?: null]);
    }

    private function authorizeModule(Course $course, Module $module): void
    {
        $this->authorize('update', $course);
        abort_if($module->course_id !== $course->id, 404);
        $this->authorize('update', $module);
    }
}
