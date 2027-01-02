<?php

use App\Http\Controllers\AssignmentSubmissionController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\CourseChatController;
use App\Http\Controllers\ForumPostController;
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
use App\Http\Controllers\Staff\AssignmentController as StaffAssignmentController;
use App\Http\Controllers\Staff\CourseController;
use App\Http\Controllers\Staff\CourseDateController;
use App\Http\Controllers\Staff\DashboardController;
use App\Http\Controllers\Staff\LessonController;
use App\Http\Controllers\Staff\LessonMaterialController;
use App\Http\Controllers\Staff\ModuleController;
use App\Http\Controllers\Staff\ModuleQuizController;
use App\Http\Controllers\Staff\OrganizationController;
use App\Http\Controllers\Staff\VideoCheckpointController;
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

    return inertia('design_v1/Welcome', [
        'trialCourses' => Course::where('status', 'published')->latest()->get()
            ->map(fn (Course $course) => [
                'id' => $course->id,
                'title' => $course->title,
                'freeModules' => $course->freeModuleCount(),
            ])
            ->where('freeModules', '>', 0)
            ->values(),
    ]);
})->name('home');

// Open to guests. The controller checks who may see it.
Route::get('learner/courses/{course}/trial', [CourseLearnController::class, 'trial'])->name('learner.course.trial');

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
            ->with('course.instructor:id,name')
            ->latest('updated_at')
            ->first();

        $completedEnrollments = (clone $base)
            ->whereNotNull('completed_at')
            ->with('course')
            ->latest('completed_at')
            ->get();

        $enrollments = (clone $base)->with('course.instructor:id,name')
            ->latest()
            ->paginate(request()->query('view') === 'grid' ? 6 : 5)
            ->appends(request()->query());

        return inertia('design_v1/Learner/Portal', [
            'enrollments' => $enrollments,
            'stats' => $stats,
            'lastSession' => $lastSession,
            'completedEnrollments' => $completedEnrollments,
            'paidAmounts' => auth()->user()->coursePayments()
                ->where('status', 'sandbox_success')
                ->pluck('amount', 'course_id'),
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
        Route::delete('courses/{course}/bundle', [CourseController::class, 'removeBundle'])->name('courses.bundle.remove');
        Route::post('courses/{course}/cover', [CourseController::class, 'uploadCover'])->name('courses.cover.upload');
        Route::put('courses/{course}/cover', [CourseController::class, 'updateCover'])->name('courses.cover.update');
        Route::delete('courses/{course}/cover', [CourseController::class, 'removeCover'])->name('courses.cover.remove');
        Route::post('courses/{course}/dates', [CourseDateController::class, 'store'])->name('courses.dates.store');
        Route::put('courses/{course}/dates/{date}', [CourseDateController::class, 'update'])->name('courses.dates.update');
        Route::delete('courses/{course}/dates/{date}', [CourseDateController::class, 'destroy'])->name('courses.dates.destroy');
        Route::post('courses/{course}/deploy', [CourseController::class, 'deploy'])->name('courses.deploy');
        Route::post('courses/{course}/assign-instructor', [CourseController::class, 'assignInstructor'])->name('courses.assign-instructor');
        Route::get('courses/{course}/modules/{module}/preview', [ModuleController::class, 'preview'])
            ->scopeBindings()
            ->name('courses.modules.preview');
        Route::resource('courses.modules', ModuleController::class)
            ->only(['store', 'edit', 'update', 'destroy']);
        Route::post('courses/{course}/modules/{module}/lessons/{lesson}/materials', [LessonMaterialController::class, 'store'])
            ->name('courses.modules.lessons.materials.store');
        Route::put('courses/{course}/modules/{module}/lessons/{lesson}/materials/{material}', [LessonMaterialController::class, 'update'])
            ->name('courses.modules.lessons.materials.update');
        Route::delete('courses/{course}/modules/{module}/lessons/{lesson}/materials/{material}', [LessonMaterialController::class, 'destroy'])
            ->name('courses.modules.lessons.materials.destroy');
        Route::post('courses/{course}/modules/{module}/assignments', [StaffAssignmentController::class, 'storeSubtopic'])
            ->name('courses.modules.assignments.store');
        Route::post('courses/{course}/modules/{module}/lessons/{lesson}/assignments', [StaffAssignmentController::class, 'storeMaterial'])
            ->name('courses.modules.lessons.assignments.store');
        Route::put('courses/{course}/assignments/{assignment}', [StaffAssignmentController::class, 'update'])
            ->name('courses.assignments.update');
        Route::put('courses/{course}/modules/{module}/lessons/{lesson}/checkpoints', [VideoCheckpointController::class, 'updateLesson'])
            ->name('courses.modules.lessons.checkpoints.update');
        Route::put('courses/{course}/modules/{module}/lessons/{lesson}/materials/{material}/checkpoints', [VideoCheckpointController::class, 'updateMaterial'])
            ->name('courses.modules.lessons.materials.checkpoints.update');
        Route::resource('courses.modules.lessons', LessonController::class)
            ->only(['store', 'update', 'destroy']);
        Route::post('courses/{course}/modules/{module}/quizzes', [ModuleQuizController::class, 'store'])
            ->name('courses.modules.quizzes.store');
        Route::put('courses/{course}/modules/{module}/quizzes/{quiz}', [ModuleQuizController::class, 'update'])
            ->name('courses.modules.quizzes.update');
        Route::delete('courses/{course}/modules/{module}/quizzes/{quiz}', [ModuleQuizController::class, 'destroy'])
            ->name('courses.modules.quizzes.destroy');
        Route::delete('courses/{course}/modules/{module}/assessments', [App\Http\Controllers\Staff\AssessmentController::class, 'destroyForModule'])
            ->name('courses.modules.assessments.destroy-all');
        Route::delete('courses/{course}/assessments', [App\Http\Controllers\Staff\AssessmentController::class, 'destroyAll'])
            ->name('courses.assessments.destroy-all');
        Route::resource('courses.assessments', App\Http\Controllers\Staff\AssessmentController::class)
            ->only(['index', 'store', 'update', 'destroy']);
    });

    // In-App Course Chat (Instructors, Staff, and Enrolled Learners)
    Route::get('courses/{course}/chat/messages', [CourseChatController::class, 'index'])->name('courses.chat.messages.index');
    Route::post('courses/{course}/chat/messages', [CourseChatController::class, 'store'])->name('courses.chat.messages.store');
    Route::post('courses/{course}/chat/mark-read', [CourseChatController::class, 'markRead'])->name('courses.chat.mark-read');
    Route::get('courses/{course}/forum/posts', [ForumPostController::class, 'index'])->name('courses.forum.posts.index');
    Route::post('courses/{course}/forum/posts', [ForumPostController::class, 'store'])->name('courses.forum.posts.store');
    Route::get('courses/{course}/assignments/files/{file}', [AssignmentSubmissionController::class, 'download'])->name('courses.assignments.files.download');
    Route::get('courses/{course}/assignments/{assignment}/submissions/{submission}/feedback/{index}', [AssignmentSubmissionController::class, 'downloadFeedback'])->name('courses.assignments.feedback.download');
    Route::get('courses/{course}/assignments/{assignment}/questions/{index}', [AssignmentSubmissionController::class, 'downloadQuestion'])->name('courses.assignments.questions.download');
    Route::get('courses/{course}/assignments/{assignment}', [AssignmentSubmissionController::class, 'show'])->name('courses.assignments.show');
    Route::post('courses/{course}/assignments/{assignment}/submission', [AssignmentSubmissionController::class, 'submit'])->name('courses.assignments.submit');
    Route::delete('courses/{course}/assignments/{assignment}/submission', [AssignmentSubmissionController::class, 'remove'])->name('courses.assignments.remove');
    Route::match(['put', 'post'], 'courses/{course}/assignments/{assignment}/submissions/{submission}', [AssignmentSubmissionController::class, 'grade'])->name('courses.assignments.grade');
    Route::delete('courses/{course}/forum/posts/{post}', [ForumPostController::class, 'destroy'])->name('courses.forum.posts.destroy');
});
