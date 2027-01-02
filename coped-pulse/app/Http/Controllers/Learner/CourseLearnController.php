<?php

namespace App\Http\Controllers\Learner;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseMessage;
use App\Models\Enrollment;
use App\Models\LessonCompletion;
use App\Models\Module;
use App\Models\ModuleCompletion;
use App\Models\ModuleFeedback;
use App\Models\Note;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class CourseLearnController extends Controller
{
    /**
     * Course player for an enrolled learner.
     */
    public function show(Request $request, Course $course): Response
    {
        abort_if($course->status !== 'published', 404);

        $user = $request->user();
        $enrollment = $this->findEnrollment($user, $course);

        $this->loadVisibleCurriculum($course);
        $this->revealMiniQuizAnswers($course);

        $userEnrollments = Enrollment::where('user_id', $user->id);

        return Inertia::render('design_v1/Learner/Course/Learn', [
            'course' => $course,
            'initialTab' => $request->query('tab') === 'learner-dashboard'
                ? 'learner-dashboard'
                : 'course',
            // Right after enrolling, or from a payment receipt: start on the lesson's notes instead of its video.
            'openNotes' => $request->session()->get('open_notes') || $request->boolean('notes'),
            'enrollment' => $enrollment,
            'finalUnlocked' => $enrollment->canTakeFinalAssessment(),
            ...$this->progressProps($user, $course),
            'chatMessages' => $this->chatMessages($user, $course, $enrollment),
            'stats' => [
                'completed' => (clone $userEnrollments)->whereNotNull('completed_at')->count(),
                'modules_completed' => ModuleCompletion::where('user_id', $user->id)->count(),
            ],
            'completedEnrollments' => (clone $userEnrollments)
                ->whereNotNull('completed_at')
                ->with('course')
                ->latest('completed_at')
                ->get(),
            'courseDates' => $course->dates()->get(['id', 'title', 'description', 'due_on']),
        ]);
    }

    /**
     * Free modules for a guest, or a learner who has not enrolled. Nothing is saved, and only the free
     * modules leave the server: locked ones are sent as titles, and the final is never sent.
     */
    public function trial(Request $request, Course $course): Response|RedirectResponse
    {
        $user = $request->user();

        abort_if($user && ! $user->isLearner(), 403, 'Learner access required.');
        abort_if($course->status !== 'published', 404);

        if ($user?->enrollments()->where('course_id', $course->id)->exists()) {
            return redirect()->route('learner.course.learn', $course);
        }

        // Someone signed in joins a free course straight away, so its trial is for guests only.
        if ($user && ! $course->isCommercial()) {
            return redirect()->route('learner.catalog.show', $course);
        }

        $freeCount = $course->freeModuleCount();

        if ($freeCount === 0 && ! $user) {
            return redirect()->setIntendedUrl(route('learner.catalog.show', $course))->route('login');
        }

        if ($freeCount === 0) {
            return redirect()->route('learner.catalog.show', $course)
                ->with('error', 'This course has no free modules. Enroll to start learning.');
        }

        $this->loadVisibleCurriculum($course);

        $freeModules = $course->modules->take($freeCount)->values();
        $lockedModules = $course->modules->skip($freeCount);

        $course->setRelation('modules', $freeModules);
        $course->setRelation('assessments', $course->assessments->whereIn('module_id', $freeModules->modelKeys())->values());
        $this->revealMiniQuizAnswers($course);

        // A list of what may be sent, so a new course column (like the textbook link) stays private by default.
        $course->setVisible([
            'id', 'title', 'description', 'course_mode', 'academic_year', 'category_logo', 'cover_image_url', 'cover_zoom',
            'cover_x', 'cover_y', 'is_test_version', 'mod_ceria', 'instructor', 'modules', 'assessments',
        ]);

        return Inertia::render('design_v1/Learner/Course/Learn', [
            'course' => $course,
            'preview' => true,
            'trial' => ['lockedModules' => $lockedModules->pluck('title')->values()],
        ]);
    }

    /**
     * Single-module player for an enrolled learner.
     */
    public function module(Request $request, Course $course, Module $module): Response
    {
        abort_if($course->status !== 'published', 404);
        abort_if($module->course_id !== $course->id, 404);

        $user = $request->user();
        $enrollment = $this->findEnrollment($user, $course);

        abort_if($module->is_hidden, 404);

        $this->loadVisibleCurriculum($course);
        $this->revealMiniQuizAnswers($course);
        $module->load(['lessons' => fn ($query) => $query->visible(), 'lessons.materials']);

        return Inertia::render('design_v1/Learner/Course/Module', [
            'course' => $course,
            'module' => $module,
            'enrollment' => $enrollment,
            ...$this->progressProps($user, $course),
        ]);
    }

    /**
     * Learners only see modules and lessons the instructor has not hidden.
     */
    private function loadVisibleCurriculum(Course $course): void
    {
        $course->load([
            'instructor:id,name',
            'modules' => fn ($query) => $query->visible(),
            'modules.lessons' => fn ($query) => $query->visible(),
            'modules.lessons.materials',
            'modules.quizzes',
            'assessments',
        ]);
    }

    /**
     * Module mini-quizzes are practice checked in the browser, so they keep their
     * answer key; final assessment answers stay hidden until graded on the server.
     */
    private function revealMiniQuizAnswers(Course $course): void
    {
        $course->assessments
            ->filter(fn ($assessment) => $assessment->isMiniQuiz())
            ->each->makeVisible('correct_option');
    }

    private function findEnrollment(User $user, Course $course): Enrollment
    {
        return Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->firstOrFail();
    }

    /**
     * Progress, goal, notes and feedback props shared by both players.
     *
     * @return array{completedModuleIds: Collection<int, int>, completedLessonIds: Collection<int, int>, todayCount: int, dailyGoal: int, notes: array<int, array{content: string|null, updated_at: mixed}>, feedback: array<int, array{reaction: string|null, has_report: bool}>}
     */
    private function progressProps(User $user, Course $course): array
    {
        $todayCount = ModuleCompletion::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->whereDate('completed_at', today())
            ->count()
            + LessonCompletion::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->whereDate('completed_at', today())
                ->count();

        return [
            'completedModuleIds' => $user->completedModules()
                ->where('modules.course_id', $course->id)
                ->pluck('modules.id'),
            'completedLessonIds' => LessonCompletion::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->pluck('lesson_id'),
            'todayCount' => $todayCount,
            'dailyGoal' => $user->daily_goal_items ?? 3,
            'notes' => Note::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->get()
                ->mapWithKeys(fn (Note $note) => [$note->module_id => [
                    'content' => $note->content,
                    'updated_at' => $note->updated_at,
                ]])
                ->all(),
            'feedback' => ModuleFeedback::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->get()
                ->mapWithKeys(fn (ModuleFeedback $feedback) => [$feedback->module_id => [
                    'reaction' => $feedback->reaction,
                    'has_report' => ! empty($feedback->report),
                ]])
                ->all(),
        ];
    }

    /**
     * Broadcasts sent since the learner enrolled, plus their own direct messages.
     *
     * @return Collection<int, CourseMessage>
     */
    private function chatMessages(User $user, Course $course, Enrollment $enrollment): Collection
    {
        $enrollmentDate = $enrollment->created_at ?? $enrollment->enrolled_at;

        return CourseMessage::where('course_id', $course->id)
            ->where(function ($query) use ($user, $enrollmentDate) {
                $query->where(function ($broadcasts) use ($enrollmentDate) {
                    $broadcasts->whereNull('recipient_id');
                    if ($enrollmentDate) {
                        $broadcasts->where('created_at', '>=', $enrollmentDate);
                    }
                })
                    ->orWhere('sender_id', $user->id)
                    ->orWhere('recipient_id', $user->id);
            })
            ->with(['sender:id,name,role', 'recipient:id,name,role'])
            ->orderBy('created_at', 'asc')
            ->limit(200)
            ->get();
    }
}
