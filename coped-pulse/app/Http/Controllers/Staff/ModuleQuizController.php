<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Module;
use App\Models\ModuleQuiz;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ModuleQuizController extends Controller
{
    public function store(Course $course, Module $module): RedirectResponse
    {
        $this->authorize('update', $course);
        abort_if($module->course_id !== $course->id, 404);

        $module->adoptOrphanAssessments();

        $quiz = $module->quizzes()->doesntHave('assessments')->first()
            ?? $module->quizzes()->create(['order' => (int) $module->quizzes()->max('order') + 1]);

        return redirect()->to(
            route('staff.courses.modules.edit', [$course, $module]).'?tab=quizzes&quiz='.$quiz->id
        );
    }

    public function update(Request $request, Course $course, Module $module, ModuleQuiz $quiz): RedirectResponse
    {
        $this->authorize('update', $course);
        abort_if($module->course_id !== $course->id || $quiz->module_id !== $module->id, 404);

        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
        ]);

        $quiz->update(['title' => filled($validated['title'] ?? null) ? trim($validated['title']) : null]);

        return back()->with('success', 'Quiz renamed.');
    }

    public function destroy(Course $course, Module $module, ModuleQuiz $quiz): RedirectResponse
    {
        $this->authorize('update', $course);
        abort_if($module->course_id !== $course->id || $quiz->module_id !== $module->id, 404);

        $quiz->delete();

        return back()->with('success', 'Quiz deleted.');
    }
}
