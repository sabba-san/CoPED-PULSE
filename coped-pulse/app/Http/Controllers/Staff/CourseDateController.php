<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseDate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CourseDateController extends Controller
{
    public function store(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $course->dates()->create($this->validated($request));

        return back()->with('success', 'Date added.');
    }

    public function update(Request $request, Course $course, CourseDate $date): RedirectResponse
    {
        $this->authorize('update', $course);
        abort_if($date->course_id !== $course->id, 404);

        $date->update($this->validated($request));

        return back()->with('success', 'Date updated.');
    }

    public function destroy(Course $course, CourseDate $date): RedirectResponse
    {
        $this->authorize('update', $course);
        abort_if($date->course_id !== $course->id, 404);

        $date->delete();

        return back()->with('success', 'Date removed.');
    }

    /**
     * @return array{title: string, description: ?string, due_on: string}
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'due_on' => ['required', 'date'],
        ]);
    }
}
