<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Module;
use App\Models\ModuleCompletion;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = auth()->user();
        $isCoordinator = $user->isCoordinator();
        $instructorId = $user->id;

        $coursesQuery = Course::query();
        if (! $isCoordinator) {
            $coursesQuery->where('instructor_id', $instructorId);
        }

        $courseIds = (clone $coursesQuery)->pluck('id');

        $enrollQuery = Enrollment::whereIn('course_id', $courseIds);

        $stats = [
            'total_courses' => $courseIds->count(),
            'total_modules' => $courseIds->isNotEmpty()
                ? Module::whereIn('course_id', $courseIds)->count()
                : 0,
            'total_enrollments' => (clone $enrollQuery)->count(),
            'active_learners' => (clone $enrollQuery)->distinct('user_id')->count('user_id'),
            'completed' => (clone $enrollQuery)->whereNotNull('completed_at')->count(),
            'in_progress' => (clone $enrollQuery)->whereNull('completed_at')->count(),
            'avg_completion' => round((clone $enrollQuery)->avg('progress') ?? 0, 1),
        ];

        // Per-course list: all courses (or instructor's) with counts + avg progress + instructor
        $courses = (clone $coursesQuery)
            ->with('instructor:id,name,email')
            ->withCount(['modules', 'enrollments'])
            ->withAvg('enrollments as avg_progress', 'progress')
            ->withCount(['enrollments as completed_count' => fn ($q) => $q->whereNotNull('completed_at')])
            ->latest()
            ->get();

        // Recent activity feed: 25 rows max with learner and course relationships + module telemetry
        $recentEnrollments = $courseIds->isNotEmpty()
            ? Enrollment::whereIn('course_id', $courseIds)
                ->with(['user:id,name,email', 'course' => fn ($q) => $q->select('id', 'title')->withCount('modules')])
                ->latest('updated_at')
                ->limit(25)
                ->get()
            : collect();

        $completionsByEnrollment = ModuleCompletion::whereIn('course_id', $recentEnrollments->pluck('course_id')->unique())
            ->whereIn('user_id', $recentEnrollments->pluck('user_id')->unique())
            ->with('module:id,title')
            ->latest('completed_at')
            ->get()
            ->groupBy(fn (ModuleCompletion $completion) => "{$completion->user_id}-{$completion->course_id}");

        $recentActivity = $recentEnrollments->map(function ($enrollment) use ($completionsByEnrollment) {
            $completions = $completionsByEnrollment->get("{$enrollment->user_id}-{$enrollment->course_id}", collect());

            $enrollment->completed_modules_count = $completions->count();
            $enrollment->total_modules_count = $enrollment->course?->modules_count ?? 0;
            $enrollment->latest_module_title = $completions->first()?->module?->title;
            $enrollment->assessment_status = $enrollment->completed_at ? 'certified' : 'pending';

            return $enrollment;
        });

        $instructors = User::where('role', 'staff')->orderBy('name')->get(['id', 'name', 'email']);

        return Inertia::render('design_v1/Staff/Dashboard', [
            'stats' => $stats,
            'courses' => $courses,
            'breakdown' => $courses,
            'recentActivity' => $recentActivity,
            'instructors' => $instructors,
            'isCoordinator' => $isCoordinator,
        ]);
    }
}
