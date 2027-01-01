<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StoreModuleRequest;
use App\Http\Requests\Staff\UpdateModuleRequest;
use App\Models\Course;
use App\Models\ForumPost;
use App\Models\Module;
use App\Models\ModuleQuiz;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class ModuleController extends Controller
{
    /**
     * When the POST body exceeds PHP's post_max_size, PHP empties $_POST/$_FILES
     * before Laravel runs, so normal validation would report confusing
     * "title is required" errors. Detect that case and return a clear message.
     */
    private function oversizedPost(Request $request): bool
    {
        return (int) $request->server('CONTENT_LENGTH', 0) > 0
            && empty($request->post())
            && empty($request->file());
    }

    /**
     * Staff enters duration in minutes; stored as seconds. Only keys
     * present in $validated are returned, so split forms (details vs
     * materials) never wipe each other's fields.
     */
    private function videoAttributes(array $validated): array
    {
        $out = [];

        if (array_key_exists('duration_minutes', $validated)) {
            $minutes = $validated['duration_minutes'];
            $out['duration'] = ($minutes === null || $minutes === '') ? null : max(0, (int) $minutes) * 60;
        }

        if (array_key_exists('transcript', $validated)) {
            $out['transcript'] = ! empty($validated['transcript']) ? $validated['transcript'] : null;
        }

        return array_filter(
            $out,
            fn ($value, $key) => Schema::hasColumn('modules', $key),
            ARRAY_FILTER_USE_BOTH
        );
    }

    /**
     * Normalise the Imbasan Kertas task. null keeps the built-in task; a disabled
     * worksheet stores only the flag; blank accepted answers are dropped.
     *
     * @param  array<string, mixed>|null  $worksheet
     * @return array<string, mixed>|null
     */
    private function cleanWorksheet(?array $worksheet): ?array
    {
        if ($worksheet === null) {
            return null;
        }

        if (! $worksheet['enabled']) {
            return ['enabled' => false];
        }

        return [
            'enabled' => true,
            'instruction' => trim($worksheet['instruction']),
            'placeholder' => filled($worksheet['placeholder'] ?? null) ? trim($worksheet['placeholder']) : null,
            'reference_url' => $worksheet['reference_url'] ?? null,
            'accepted_answers' => collect($worksheet['accepted_answers'])
                ->map(fn ($answer) => trim((string) $answer))
                ->filter()
                ->values()
                ->all(),
        ];
    }

    public function store(StoreModuleRequest $request, Course $course)
    {
        if ($this->oversizedPost($request)) {
            return redirect()->back()->withErrors([
                'file' => 'File is too large. The upload exceeds the 15MB limit. Please choose a smaller file.',
            ]);
        }

        $validated = $request->validated();

        $filePath = null;

        // Handle File Upload if a document/slide is uploaded
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $filename = time().'_'.preg_replace('/\s+/', '_', $file->getClientOriginalName());
            $filePath = $file->storeAs('modules', $filename, 'public');
            $validated['content_type'] = 'file';
            $validated['media_url'] = '/storage/'.$filePath;
        }

        $module = $course->modules()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'content_type' => $validated['content_type'] ?? 'link',
            'media_url' => $validated['media_url'] ?? null,
            'order' => ($course->modules()->max('order') ?? 0) + 1,
            ...$this->videoAttributes($validated),
        ]);

        return redirect()
            ->route('staff.courses.modules.edit', [$course, $module])
            ->with('success', 'Module created - now fill in its details below.');
    }

    public function update(UpdateModuleRequest $request, Course $course, Module $module)
    {
        abort_if($module->course_id !== $course->id, 404);
        $this->authorize('update', $module);

        if ($this->oversizedPost($request)) {
            return redirect()->back()->withErrors([
                'file' => 'File is too large. The upload exceeds the 15MB limit. Please choose a smaller file.',
            ]);
        }

        $validated = $request->validated();

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $filename = time().'_'.preg_replace('/\s+/', '_', $file->getClientOriginalName());
            $filePath = $file->storeAs('modules', $filename, 'public');
            $validated['content_type'] = 'file';
            $validated['media_url'] = '/storage/'.$filePath;
        }

        if (array_key_exists('worksheet', $validated)) {
            $validated['worksheet'] = $this->cleanWorksheet($validated['worksheet']);
        }

        $module->update(
            Arr::only($validated, ['title', 'description', 'content_type', 'media_url', 'interactive_modes', 'worksheet', 'notes_enabled', 'quizzes_enabled', 'is_hidden'])
            + $this->videoAttributes($validated)
        );

        $module->refresh();
        if ($module->content_type === 'forum' && $request->boolean('post_first_message') && filled($module->description)) {
            ForumPost::postPrompt($module, null, $request->user(), $module->description);
        }

        return redirect()->back()->with('success', 'Module updated successfully!');
    }

    public function destroy(Course $course, Module $module)
    {
        $this->authorize('update', $course);

        abort_if($module->course_id !== $course->id, 404);
        $this->authorize('delete', $module);

        $module->delete();

        // Close ordering gap: 1,2,4 -> 1,2,3
        $course->modules()->orderBy('order')->each(function ($m, $i) {
            if ($m->order !== $i + 1) {
                $m->updateQuietly(['order' => $i + 1]);
            }
        });

        return redirect()->route('staff.courses.edit', $course)
            ->with('success', 'Module deleted successfully!');
    }

    public function edit(Course $course, Module $module): Response
    {
        $this->authorize('update', $course);

        abort_if($module->course_id !== $course->id, 404);
        $this->authorize('update', $module);

        $course->load('instructor:id,name');
        $module->adoptOrphanAssessments();
        $module->pruneEmptyQuizzes(request()->integer('quiz') ?: null);
        $assessments = $course->assessments()->forModule($module->id)->get()->makeVisible('correct_option');
        $quizzes = $module->quizzes()->with('assessments')->get();
        $quizzes->each(fn (ModuleQuiz $quiz) => $quiz->assessments->makeVisible('correct_option'));
        $finalAssessments = $course->assessments()->final()->get()->makeVisible('correct_option');
        $course->load('assessments');
        $course->assessments->makeVisible('correct_option');
        $module->load('lessons.materials');

        return Inertia::render('design_v1/Staff/Modules/Edit', [
            'course' => $course,
            'module' => $module,
            'assessments' => $assessments,
            'quizzes' => $quizzes,
            'finalAssessments' => $finalAssessments,
        ]);
    }

    /**
     * Show a chapter exactly as a learner sees it, without any learner progress.
     */
    public function preview(Course $course, Module $module): Response
    {
        $this->authorize('update', $course);

        abort_if($module->course_id !== $course->id, 404);

        // Mirror the learner's view: hidden topics and subtopics are left out, except the topic being previewed.
        $course->load([
            'modules' => fn ($query) => $query->where(fn ($q) => $q->visible()->orWhere('id', $module->id)),
            'modules.lessons' => fn ($query) => $query->visible(),
            'modules.lessons.materials',
            'assessments',
        ]);

        return Inertia::render('design_v1/Learner/Course/Learn', [
            'course' => $course,
            'initialTab' => 'course',
            'enrollment' => null,
            'completedModuleIds' => [],
            'completedLessonIds' => [],
            'todayCount' => 0,
            'dailyGoal' => 3,
            'notes' => [],
            'feedback' => [],
            'chatMessages' => [],
            'stats' => [],
            'completedEnrollments' => [],
            'preview' => true,
            'previewModuleId' => $module->id,
        ]);
    }
}
