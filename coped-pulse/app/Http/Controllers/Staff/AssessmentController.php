<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StoreAssessmentRequest;
use App\Http\Requests\Staff\UpdateAssessmentRequest;
use App\Models\Assessment;
use App\Models\Course;
use App\Models\Module;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentController extends Controller
{
    /**
     * Dedicated final-exam page: list / add / edit / delete
     * course-wide questions (module_id null).
     */
    public function index(Course $course): Response
    {
        $this->authorize('update', $course);

        $assessments = $course->assessments()->final()->get()->makeVisible('correct_option');
        $course->load('instructor:id,name');

        return Inertia::render('design_v1/Staff/Assessments/Index', [
            'course' => array_merge(
                $course->only('id', 'title', 'status', 'academic_year', 'category_logo'),
                ['instructor' => $course->instructor?->only('id', 'name')]
            ),
            'assessments' => $assessments,
        ]);
    }

    public function store(StoreAssessmentRequest $request, Course $course)
    {
        $validated = $request->validated();

        if (! empty($validated['module_id']) && empty($validated['module_quiz_id'])) {
            $module = $course->modules()->findOrFail($validated['module_id']);
            $module->adoptOrphanAssessments();
            $validated['module_quiz_id'] = ($module->quizzes()->first() ?? $module->quizzes()->create(['order' => 1]))->id;
        }

        $course->assessments()->create($validated);

        return back()->with('success', 'Quiz question added successfully.');
    }

    public function update(UpdateAssessmentRequest $request, Course $course, Assessment $assessment)
    {
        abort_if($assessment->course_id !== $course->id, 404);
        $this->authorize('update', $assessment);

        $assessment->update($request->validated());

        return back()->with('success', 'Quiz question updated successfully.');
    }

    public function destroy(Course $course, Assessment $assessment)
    {
        $this->authorize('update', $course);

        abort_if($assessment->course_id !== $course->id, 404);
        $this->authorize('delete', $assessment);

        $assessment->delete();

        return back()->with('success', 'Quiz question deleted successfully.');
    }

    /**
     * Remove every course-wide final exam question at once.
     */
    public function destroyAll(Course $course)
    {
        $this->authorize('update', $course);

        $course->assessments()->final()->delete();

        return back()->with('success', 'All final assessment questions deleted.');
    }

    /**
     * Remove every practice quiz question attached to one topic.
     */
    public function destroyForModule(Course $course, Module $module)
    {
        $this->authorize('update', $course);

        abort_if($module->course_id !== $course->id, 404);

        $course->assessments()->forModule($module->id)->delete();

        return back()->with('success', 'Module practice quiz deleted.');
    }
}
