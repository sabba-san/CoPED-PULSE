<?php

namespace App\Http\Controllers\Learner;

use App\Enums\CourseGroup;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseRating;
use App\Models\Enrollment;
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

        $query = Course::with('instructor:id,name')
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
            'paidCourseIds' => $request->user()
                ? $request->user()->coursePayments()->where('status', 'sandbox_success')->pluck('course_id')->all()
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
            'instructor:id,name',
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
            'freeModules' => $course->freeModuleCount(),
            'hasPaid' => $request->user()->hasPaidFor($course),
            'hasLeft' => $request->user()->enrollments()->onlyTrashed()->where('course_id', $course->id)->exists(),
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

        if ($course->isCommercial() && ! $request->user()->hasPaidFor($course)) {
            return redirect()->route('learner.payment.create', $course);
        }

        $hadLeft = $request->user()->enrollments()->onlyTrashed()->where('course_id', $course->id)->exists();

        Enrollment::createOrRestore([
            'user_id' => $request->user()->id,
            'course_id' => $course->id,
        ]);

        if ($request->boolean('redirect_to_learn')) {
            return redirect()->route('learner.course.learn', [
                'course' => $course->id,
                'tab' => 'learner-dashboard',
            ])
                ->with('success', 'Subscribed and enrolled! Welcome to your course.');
        }

        return redirect()->route('learner.course.learn', $course)
            ->with('open_notes', true)
            ->with('success', $hadLeft
                ? 'Welcome back! Your progress is still here.'
                : 'Successfully enrolled in course!');
    }

    public function unenroll(Course $course, Request $request)
    {
        $request->user()->enrollments()
            ->where('course_id', $course->id)
            ->firstOrFail()
            ->delete();

        return redirect()->route('portal')->with('success', 'You left this course. Your progress is saved, and you can rejoin from the catalog.');
    }
}
