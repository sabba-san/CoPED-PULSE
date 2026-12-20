<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesCourseAccess;
use App\Models\Course;
use App\Models\ForumPost;
use App\Models\Lesson;
use App\Models\Module;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ForumPostController extends Controller
{
    use AuthorizesCourseAccess;

    private const MAX_POSTS = 300;

    /**
     * Resolve the forum a request points at: a forum chapter (module only)
     * or a forum subtopic (module + lesson). Anything else is a 404.
     *
     * @return array{module: Module, lesson: ?Lesson}
     */
    private function resolveForum(Request $request, Course $course): array
    {
        $moduleId = (int) $request->input('module_id');
        $lessonId = $request->input('lesson_id');

        $module = Module::where('course_id', $course->id)->findOrFail($moduleId);

        if ($lessonId) {
            $lesson = Lesson::where('module_id', $module->id)->findOrFail((int) $lessonId);
            abort_unless($lesson->content_type === 'forum', 404);

            return ['module' => $module, 'lesson' => $lesson];
        }

        abort_unless($module->content_type === 'forum', 404);

        return ['module' => $module, 'lesson' => null];
    }

    /**
     * @return array<string, mixed>
     */
    private function present(ForumPost $post, Course $course, $user): array
    {
        return [
            'id' => $post->id,
            'parent_id' => $post->parent_id,
            'body' => $post->body,
            'created_at' => $post->created_at,
            'author' => [
                'id' => $post->author->id,
                'name' => $post->author->name,
                'is_staff' => $post->author->isStaffOrCoordinator(),
            ],
            'can_delete' => $post->user_id === $user->id || $this->canModerateCourse($user, $course),
        ];
    }

    public function index(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course, 'Unauthorized access to this forum.');
        ['module' => $module, 'lesson' => $lesson] = $this->resolveForum($request, $course);

        $posts = ForumPost::where('module_id', $module->id)
            ->where('lesson_id', $lesson?->id)
            ->with('author:id,name,role')
            ->orderBy('created_at')
            ->limit(self::MAX_POSTS)
            ->get()
            ->map(fn (ForumPost $post) => $this->present($post, $course, $user));

        return response()->json(['posts' => $posts]);
    }

    public function store(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course, 'Unauthorized access to this forum.');
        ['module' => $module, 'lesson' => $lesson] = $this->resolveForum($request, $course);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:3000'],
            'parent_id' => ['nullable', 'integer'],
        ]);

        $parentId = null;
        if (! empty($validated['parent_id'])) {
            $parent = ForumPost::where('module_id', $module->id)
                ->where('lesson_id', $lesson?->id)
                ->findOrFail($validated['parent_id']);
            // Threads are one level deep: replying to a reply attaches to its root post.
            $parentId = $parent->parent_id ?? $parent->id;
        }

        $post = ForumPost::create([
            'course_id' => $course->id,
            'module_id' => $module->id,
            'lesson_id' => $lesson?->id,
            'user_id' => $user->id,
            'parent_id' => $parentId,
            'body' => trim($validated['body']),
        ])->load('author:id,name,role');

        return response()->json($this->present($post, $course, $user), 201);
    }

    public function destroy(Request $request, Course $course, ForumPost $post): JsonResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course, 'Unauthorized access to this forum.');
        abort_if($post->course_id !== $course->id, 404);
        abort_unless($post->user_id === $user->id || $this->canModerateCourse($user, $course), 403);

        $post->delete();

        return response()->json(['status' => 'ok']);
    }
}
