<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\LessonMaterial;
use App\Models\Module;
use App\Support\OfficePdfConverter;
use Illuminate\Http\Request;

class LessonMaterialController extends Controller
{
    /** Max upload: 15MB (must stay below PHP post_max_size/upload_max_filesize). */
    private const MAX_FILE_KB = 15360;

    /** Same types as the page's file picker, which drag and drop goes around. */
    private const FILE_TYPES = 'mimes:mp4,mov,webm,m4v,pdf,doc,docx,ppt,pptx';

    /**
     * Attach another material (video, PDF or link) to a subtopic.
     */
    public function store(Request $request, Course $course, Module $module, Lesson $lesson)
    {
        $this->authorizeLesson($course, $module, $lesson);

        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'content_url' => ['nullable', 'url', 'max:2048', 'required_without:file'],
            'file' => ['nullable', 'file', self::FILE_TYPES, 'max:'.self::MAX_FILE_KB, 'required_without:content_url'],
        ]);

        [$type, $url] = $this->resolveSource($request, $validated['content_url'] ?? null);

        $lesson->materials()->create([
            'title' => $validated['title'] ?? null,
            'content_type' => $type,
            'content_url' => $url,
            'order' => ($lesson->materials()->max('order') ?? 0) + 1,
        ]);

        return back()->with('success', 'Material added.');
    }

    public function update(Request $request, Course $course, Module $module, Lesson $lesson, LessonMaterial $material)
    {
        $this->authorizeLesson($course, $module, $lesson);
        abort_if($material->lesson_id !== $lesson->id, 404);

        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'content_url' => ['nullable', 'url', 'max:2048'],
            'file' => ['nullable', 'file', self::FILE_TYPES, 'max:'.self::MAX_FILE_KB],
        ]);

        $attributes = ['title' => $validated['title'] ?? null];

        if ($request->hasFile('file') || filled($validated['content_url'] ?? null)) {
            [$type, $url] = $this->resolveSource($request, $validated['content_url'] ?? null);
            $attributes += ['content_type' => $type, 'content_url' => $url];
        }

        $material->update($attributes);

        return back()->with('success', 'Material updated.');
    }

    public function destroy(Course $course, Module $module, Lesson $lesson, LessonMaterial $material)
    {
        $this->authorizeLesson($course, $module, $lesson);
        abort_if($material->lesson_id !== $lesson->id, 404);

        $material->delete();

        return back()->with('success', 'Material removed.');
    }

    /**
     * Resolve the material's type and URL from an uploaded file or a pasted link.
     *
     * @return array{0: string, 1: string|null}
     */
    private function resolveSource(Request $request, ?string $link): array
    {
        if (! $request->hasFile('file')) {
            return ['link', $link];
        }

        $file = $request->file('file');
        $filename = time().'_'.preg_replace('/\s+/', '_', $file->getClientOriginalName());
        $storedPath = $file->storeAs('lessons', $filename, 'public');
        OfficePdfConverter::convert($storedPath);
        $url = '/storage/'.$storedPath;

        $extension = strtolower($file->getClientOriginalExtension());
        $type = match (true) {
            $extension === 'pdf' || $file->getMimeType() === 'application/pdf' => 'pdf',
            in_array($extension, ['mp4', 'mov', 'webm', 'm4v', 'ogg'], true) => 'video',
            default => 'file',
        };

        return [$type, $url];
    }

    private function authorizeLesson(Course $course, Module $module, Lesson $lesson): void
    {
        $this->authorize('update', $course);
        abort_if($module->course_id !== $course->id, 404);
        abort_if($lesson->module_id !== $module->id, 404);
        $this->authorize('update', $module);
    }
}
