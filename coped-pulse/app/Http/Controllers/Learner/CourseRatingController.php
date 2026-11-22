<?php

namespace App\Http\Controllers\Learner;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseRating;
use Illuminate\Http\Request;

class CourseRatingController extends Controller
{
    public function store(Request $request, Course $course)
    {
        abort_if($course->status !== 'published', 404);

        $request->user()->enrollments()
            ->where('course_id', $course->id)
            ->firstOrFail();

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'review' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        $courseRating = CourseRating::firstOrNew([
            'user_id' => $request->user()->id,
            'course_id' => $course->id,
        ]);
        $courseRating->rating = $validated['rating'];

        if (array_key_exists('review', $validated)) {
            $courseRating->review = trim($validated['review'] ?? '') ?: null;
        }

        $courseRating->save();

        return back()->with('success', 'Thanks for rating and reviewing this course.');
    }
}
