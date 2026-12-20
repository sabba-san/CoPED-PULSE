<?php

namespace App\Http\Controllers\Learner;

use App\Enums\CourseGroup;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseRating;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CatalogController extends Controller
{
    public function index(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $category = $request->query('category');
        $category = is_string($category) && in_array($category, CourseGroup::values(), true)
            ? $category
            : null;

        $query = Course::with('instructor')
            ->withCount(['modules' => fn ($q) => $q->visible()])
            ->where('status', 'published');

        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('description', 'like', "%{$q}%");
            });
        }

        $courses = $query->latest()->get();

        return Inertia::render('design_v1/Learner/Catalog', [
            'courses' => $courses,
            'enrolledCourseIds' => $request->user()
                ? $request->user()->enrollments()->pluck('course_id')->all()
                : [],
            'filters' => [
                'q' => (string) $request->query('q', ''),
                'category' => $category,
            ],
        ]);
    }

    public function show(Course $course, Request $request)
    {
        abort_if($course->status !== 'published', 404);

        $course->load([
            'instructor',
            'modules' => fn ($query) => $query
                ->visible()
                ->select('id', 'course_id', 'title', 'description', 'order')
                ->withCount(['lessons' => fn ($q) => $q->visible()]),
        ])->loadCount(['modules' => fn ($q) => $q->visible()]);

        $courseRatings = CourseRating::where('course_id', $course->id);
        $ratingSummary = (clone $courseRatings)
            ->selectRaw('COUNT(*) as count, AVG(rating) as average')
            ->first();

        return Inertia::render('design_v1/Learner/Course/Introduction', [
            'course' => $course,
            'isEnrolled' => $request->user()->enrollments()
                ->where('course_id', $course->id)
                ->exists(),
            'ratingSummary' => [
                'count' => (int) $ratingSummary->count,
                'average' => $ratingSummary->average === null ? null : round((float) $ratingSummary->average, 1),
                'distribution' => (clone $courseRatings)
                    ->selectRaw('rating, COUNT(*) as count')
                    ->groupBy('rating')
                    ->pluck('count', 'rating'),
            ],
            'reviews' => (clone $courseRatings)
                ->latest()
                ->limit(20)
                ->get(['rating', 'review', 'created_at']),
            'myRating' => (clone $courseRatings)
                ->where('user_id', $request->user()->id)
                ->first(['rating', 'review']),
        ]);
    }

    public function enroll(Course $course, Request $request)
    {
        abort_if($course->status !== 'published', 404);

        if ($course->isCommercial()) {
            return redirect()->route('learner.payment.create', $course);
        }

        $alreadyEnrolled = $request->user()->enrollments()->where('course_id', $course->id)->exists();

        if (! $alreadyEnrolled) {
            $request->user()->enrollments()->create([
                'course_id' => $course->id,
            ]);
        }

        if ($request->boolean('redirect_to_learn')) {
            return redirect()->route('learner.course.learn', [
                'course' => $course->id,
                'tab' => 'learner-dashboard',
            ])
                ->with('success', 'Subscribed and enrolled! Welcome to your course.');
        }

        return redirect()->route('portal')->with('success', 'Successfully enrolled in course!');
    }

    public function unenroll(Course $course, Request $request)
    {
        $hasPaid = $request->user()->coursePayments()
            ->where('course_id', $course->id)
            ->where('status', 'sandbox_success')
            ->exists();

        if ($hasPaid) {
            return back()->with('error', 'Paid enrollments cannot be cancelled here. Please contact your instructor.');
        }

        $request->user()->enrollments()
            ->where('course_id', $course->id)
            ->firstOrFail()
            ->delete();

        return redirect()->route('portal')->with('success', 'You have been unenrolled from this course.');
    }
}
