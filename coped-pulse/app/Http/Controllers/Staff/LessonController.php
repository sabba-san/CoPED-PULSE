<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StoreLessonRequest;
use App\Http\Requests\Staff\UpdateLessonRequest;
use App\Models\Course;
use App\Models\ForumPost;
use App\Models\Lesson;
use App\Models\Module;
use App\Support\OfficePdfConverter;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Schema;

class LessonController extends Controller
{
    /** Max upload: 15MB (must stay below PHP post_max_size/upload_max_filesize). */
    private const MAX_FILE_KB = 15360;

    private function oversizedPost(Request $request): bool
    {
        return (int) $request->server('CONTENT_LENGTH', 0) > 0
            && empty($request->post())
            && empty($request->file());
    }

    /**
     * Drops keys whose columns don't exist yet (pending migrations),
     * so subtopic creation keeps working before `migrate` runs.
     */
    private function existingColumns(array $attributes): array
    {
        return array_filter(
            $attributes,
            fn ($value, $key) => Schema::hasColumn('lessons', $key),
            ARRAY_FILTER_USE_BOTH
        );
    }

    /**
     * Optionally post a forum subtopic's description as the first message, written by the instructor.
     */
    private function postForumPrompt(Request $request, Module $module, Lesson $lesson): void
    {
        if ($lesson->content_type === 'forum' && $request->boolean('post_first_message') && filled($lesson->content)) {
            ForumPost::postPrompt($module, $lesson, $request->user(), $lesson->content);
        }
    }

    private function storeUploadedFile(Request $request, array &$validated): void
    {
        if (! $request->hasFile('file')) {
            return;
        }

        $file = $request->file('file');
        $filename = time().'_'.preg_replace('/\s+/', '_', $file->getClientOriginalName());
        $path = $file->storeAs('lessons', $filename, 'public');
        OfficePdfConverter::convert($path);
        $validated['content_url'] = '/storage/'.$path;

        $ext = strtolower($file->getClientOriginalExtension());
        if ($ext === 'pdf' || $file->getMimeType() === 'application/pdf') {
            $validated['content_type'] = 'pdf';
        } elseif (in_array($ext, ['mp4', 'mov', 'webm', 'm4v', 'ogg'], true)) {
            $validated['content_type'] = 'video';
        } else {
            $validated['content_type'] = 'file';
        }
    }

    public function store(StoreLessonRequest $request, Course $course, Module $module)
    {
        abort_if($module->course_id !== $course->id, 404);

        if ($this->oversizedPost($request)) {
            return redirect()->back()->withErrors([
                'file' => 'File is too large. The upload exceeds the 15MB limit. Please choose a smaller file.',
            ]);
        }

        $validated = $request->validated();
        $this->storeUploadedFile($request, $validated);

        $lesson = $module->lessons()->create($this->existingColumns([
            'title' => $validated['title'],
            'content' => ! empty($validated['content']) ? $validated['content'] : null,
            'content_type' => $validated['content_type'],
            'content_url' => $validated['content_url'] ?? null,
            'transcript' => ! empty($validated['transcript']) ? $validated['transcript'] : null,
            'checkpoints' => $validated['content_type'] === 'link' ? Lesson::normalizeCheckpoints($validated['checkpoints'] ?? null) : null,
            'order' => ($module->lessons()->max('order') ?? 0) + 1,
        ]));

        $this->postForumPrompt($request, $module, $lesson);

        return redirect()->route('staff.courses.edit', ['course' => $course->id, 'tab' => 'curriculum'])
            ->with('success', 'Subtopic added.');
    }

    public function update(UpdateLessonRequest $request, Course $course, Module $module, Lesson $lesson)
    {
        abort_if($module->course_id !== $course->id, 404);
        abort_if($lesson->module_id !== $module->id, 404);
        $this->authorize('update', $module);

        if ($this->oversizedPost($request)) {
            return redirect()->back()->withErrors([
                'file' => 'File is too large. The upload exceeds the 15MB limit. Please choose a smaller file.',
            ]);
        }

        $validated = $request->validated();

        // The editor only knows link/file; uploads are stored as their
        // detected pdf/video type, which a file-mode save must not erase.
        if (($validated['content_type'] ?? null) === 'file'
            && ! $request->hasFile('file')
            && in_array($lesson->content_type, ['pdf', 'video'], true)) {
            unset($validated['content_type']);
        }

        $this->storeUploadedFile($request, $validated);

        $lesson->update($this->existingColumns(
            Arr::only($validated, ['title', 'content', 'content_type', 'content_url', 'transcript', 'is_hidden'])
        ));

        $this->postForumPrompt($request, $module, $lesson->refresh());

        return back()->with('success', 'Subtopic updated.');
    }

    public function destroy(Course $course, Module $module, Lesson $lesson)
    {
        $this->authorize('update', $course);

        abort_if($module->course_id !== $course->id, 404);
        abort_if($lesson->module_id !== $module->id, 404);
        $this->authorize('update', $module);

        $lesson->delete();

        $module->lessons()->orderBy('order')->each(function ($l, $i) {
            if ($l->order !== $i + 1) {
                $l->updateQuietly(['order' => $i + 1]);
            }
        });

        return back()->with('success', 'Subtopic deleted.');
    }
}
