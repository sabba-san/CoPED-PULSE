<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\CourseChatController;
use App\Http\Controllers\Learner\AssessmentController;
use App\Http\Controllers\Learner\CatalogController;
use App\Http\Controllers\Learner\CertificateController;
use App\Http\Controllers\Learner\CourseGroupPreferenceController;
use App\Http\Controllers\Learner\CourseLearnController;
use App\Http\Controllers\Learner\CoursePaymentController;
use App\Http\Controllers\Learner\CourseRatingController;
use App\Http\Controllers\Learner\FeedbackController;
use App\Http\Controllers\Learner\GoalController;
use App\Http\Controllers\Learner\ModuleCompletionController;
use App\Http\Controllers\Learner\NoteController;
use App\Http\Controllers\Learner\ProgressController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Staff\CourseController;
use App\Http\Controllers\Staff\DashboardController;
use App\Http\Controllers\Staff\LessonController;
use App\Http\Controllers\Staff\ModuleController;
use App\Http\Controllers\Staff\OrganizationController;
use App\Models\Course;
use App\Models\CourseRating;
use App\Models\Enrollment;
use App\Models\ModuleCompletion;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

Route::get('/', function () {
    if (auth()->check()) {
        return auth()->user()->isStaffOrCoordinator()
            ? redirect()->route('dashboard')
            : redirect()->route('portal');
    }

    return inertia('design_v1/Welcome');
})->name('home');

Route::middleware('redirect.auth')->group(function () {
    Route::get('register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('register', [RegisteredUserController::class, 'store']);

    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);
});

Route::middleware('auth')->group(function () {
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    // User Profile & Account Management
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');

    Route::get('/dashboard', DashboardController::class)->middleware('role:staff')->name('dashboard');

    Route::get('/portal', function () {
        $base = Enrollment::where('user_id', auth()->id());

        $stats = [
            'enrolled' => (clone $base)->count(),
            'completed' => (clone $base)->whereNotNull('completed_at')->count(),
            'in_progress' => (clone $base)->whereNull('completed_at')->count(),
            'overall_pct' => round((clone $base)->avg('progress') ?? 0),
            'modules_completed' => Schema::hasTable('module_completions')
                ? ModuleCompletion::where('user_id', auth()->id())->count()
                : 0,
        ];

        $lastSession = (clone $base)
            ->whereNull('completed_at')
            ->where('progress', '>', 0)
            ->with('course.instructor')
            ->latest('updated_at')
            ->first();

        $completedEnrollments = (clone $base)
            ->whereNotNull('completed_at')
            ->with('course')
            ->latest('completed_at')
            ->get();

        $enrollments = (clone $base)->with('course.instructor')
            ->latest()
            ->paginate(request()->query('view') === 'grid' ? 6 : 5)
            ->appends(request()->query());

        return inertia('design_v1/Learner/Portal', [
            'enrollments' => $enrollments,
            'stats' => $stats,
            'lastSession' => $lastSession,
            'completedEnrollments' => $completedEnrollments,
            'courseRatings' => CourseRating::where('user_id', auth()->id())
                ->get(['course_id', 'rating', 'review']),
        ]);
    })->middleware('role:learner')->name('portal');

    Route::middleware('role:learner')->prefix('learner')->name('learner.')->group(function () {
        Route::get('catalog/{course}/payment', [CoursePaymentController::class, 'create'])
            ->name('payment.create');
        Route::post('catalog/{course}/payment', [CoursePaymentController::class, 'store'])
            ->name('payment.store');
        Route::get('payments/{payment}', [CoursePaymentController::class, 'show'])
            ->name('payment.show');
        Route::get('course-group-preference', [CourseGroupPreferenceController::class, 'create'])
            ->name('course-group-preference.create');
        Route::post('course-group-preference', [CourseGroupPreferenceController::class, 'store'])
            ->name('course-group-preference.store');
        Route::get('catalog', [CatalogController::class, 'index'])->name('catalog');
        Route::get('catalog/{course}', [CatalogController::class, 'show'])->name('catalog.show');
        Route::post('catalog/{course}/enroll', [CatalogController::class, 'enroll'])->name('catalog.enroll');
        Route::delete('courses/{course}/enroll', [CatalogController::class, 'unenroll'])->name('course.unenroll');
        Route::post('courses/{course}/rating', [CourseRatingController::class, 'store'])->name('course.ratings.store');

        Route::get('courses/{course}/learn', [CourseLearnController::class, 'show'])->name('course.learn');

        Route::get('courses/{course}/certificate', [CertificateController::class, 'show'])->name('course.certificate');

        Route::get('courses/{course}/modules/{module}/learn', [CourseLearnController::class, 'module'])->name('course.module.learn');

        Route::post('courses/{course}/assess', [AssessmentController::class, 'assess'])->name('course.assess');
        Route::post('courses/{course}/modules/{module}/complete', [ModuleCompletionController::class, 'store'])->name('course.module.complete');
        Route::delete('courses/{course}/modules/{module}/complete', [ModuleCompletionController::class, 'destroy'])->name('course.module.uncomplete');
        // Plural aliases for frontend robustness
        Route::post('courses/{course}/modules/{module}/complete-alias', [ModuleCompletionController::class, 'store'])->name('course.modules.complete');
        Route::delete('courses/{course}/modules/{module}/complete-alias', [ModuleCompletionController::class, 'destroy'])->name('course.modules.uncomplete');
        Route::post('courses/{course}/modules/{module}/lessons/{lesson}/complete', [ProgressController::class, 'lessonComplete'])->name('course.module.lesson.complete');
        Route::delete('courses/{course}/modules/{module}/lessons/{lesson}/complete', [ProgressController::class, 'lessonUncomplete'])->name('course.module.lesson.uncomplete');
        Route::put('goal', [GoalController::class, 'update'])->name('goal.update');
        Route::post('courses/{course}/modules/{module}/notes', [NoteController::class, 'store'])->name('course.module.note.store');
        Route::delete('courses/{course}/modules/{module}/notes', [NoteController::class, 'destroy'])->name('course.module.note.destroy');
        Route::post('courses/{course}/modules/{module}/feedback', [FeedbackController::class, 'store'])->name('course.module.feedback.store');
        Route::delete('courses/{course}/modules/{module}/feedback', [FeedbackController::class, 'destroy'])->name('course.module.feedback.destroy');
    });

    Route::middleware('role:staff')->prefix('staff')->name('staff.')->group(function () {
        Route::get('organization', [OrganizationController::class, 'show'])->name('organization.show');
        Route::resource('courses', CourseController::class);
        Route::post('courses/{course}/bundle', [CourseController::class, 'uploadBundle'])->name('courses.bundle.upload');
        Route::post('courses/{course}/deploy', [CourseController::class, 'deploy'])->name('courses.deploy');
        Route::post('courses/{course}/assign-instructor', [CourseController::class, 'assignInstructor'])->name('courses.assign-instructor');
        Route::resource('courses.modules', ModuleController::class)
            ->only(['store', 'edit', 'update', 'destroy']);
        Route::resource('courses.modules.lessons', LessonController::class)
            ->only(['store', 'update', 'destroy']);
        Route::resource('courses.assessments', App\Http\Controllers\Staff\AssessmentController::class)
            ->only(['index', 'store', 'update', 'destroy']);
    });

    // In-App Course Chat (Instructors, Staff, and Enrolled Learners)
    Route::get('courses/{course}/chat/messages', [CourseChatController::class, 'index'])->name('courses.chat.messages.index');
    Route::post('courses/{course}/chat/messages', [CourseChatController::class, 'store'])->name('courses.chat.messages.store');
    Route::post('courses/{course}/chat/mark-read', [CourseChatController::class, 'markRead'])->name('courses.chat.mark-read');
});
