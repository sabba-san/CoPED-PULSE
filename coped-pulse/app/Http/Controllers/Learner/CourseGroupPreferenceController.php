<?php

namespace App\Http\Controllers\Learner;

use App\Enums\CourseGroup;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CourseGroupPreferenceController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('design_v1/Learner/CourseGroupPreference', [
            'preferredCourseGroup' => $request->user()->preferred_course_group,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'preferred_course_group' => [
                'required',
                Rule::in(CourseGroup::values()),
            ],
        ]);

        $request->user()->update($validated);

        return redirect()->intended(route('portal'));
    }
}
