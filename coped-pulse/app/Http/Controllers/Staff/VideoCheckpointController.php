<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\LessonMaterial;
use App\Models\Module;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * Optional in-video quiz checkpoints: questions that pause a video at a chosen second.
 */
class VideoCheckpointController extends Controller
{
    public function updateLesson(Request $request, Course $course, Module $module, Lesson $lesson): RedirectResponse
    {
        $this->authorizeLesson($course, $module, $lesson);

        $lesson->update(['checkpoints' => $this->validatedCheckpoints($request)]);

        return back()->with('success', 'Video checkpoints saved.');
    }

    public function updateMaterial(Request $request, Course $course, Module $module, Lesson $lesson, LessonMaterial $material): RedirectResponse
    {
        $this->authorizeLesson($course, $module, $lesson);
        abort_if($material->lesson_id !== $lesson->id, 404);

        $material->update(['checkpoints' => $this->validatedCheckpoints($request)]);

        return back()->with('success', 'Video checkpoints saved.');
    }

    /**
     * Validate the posted checkpoints and return them ordered by time, or null when there are none.
     *
     * @return array<int, array<string, mixed>>|null
     */
    private function validatedCheckpoints(Request $request): ?array
    {
        $rules = Lesson::checkpointRules();
        $rules['checkpoints'][] = 'present';

        $validated = $request->validate($rules);

        return Lesson::normalizeCheckpoints($validated['checkpoints'] ?? null);
    }

    private function authorizeLesson(Course $course, Module $module, Lesson $lesson): void
    {
        $this->authorize('update', $course);
        abort_if($module->course_id !== $course->id, 404);
        abort_if($lesson->module_id !== $module->id, 404);
        $this->authorize('update', $module);
    }
}
