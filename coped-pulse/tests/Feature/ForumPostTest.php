<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\ForumPost;
use App\Models\Lesson;
use App\Models\Module;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ForumPostTest extends TestCase
{
    use RefreshDatabase;

    private User $staff;

    private Course $course;

    private Module $forumChapter;

    private Lesson $forumLesson;

    private Lesson $plainLesson;

    protected function setUp(): void
    {
        parent::setUp();

        $this->staff = User::factory()->create(['role' => 'staff']);
        $this->course = Course::factory()->published()->forInstructor($this->staff)->create();
        $this->forumChapter = $this->course->modules()->create(['title' => 'Forum', 'content_type' => 'forum', 'order' => 1]);
        $unit = $this->course->modules()->create(['title' => 'Unit 1', 'content_type' => 'link', 'order' => 2]);
        $this->forumLesson = $unit->lessons()->create(['title' => 'Chat', 'content_type' => 'forum', 'order' => 1]);
        $this->plainLesson = $unit->lessons()->create(['title' => 'Notes', 'content_type' => 'text', 'order' => 2]);
    }

    private function enrolledLearner(): User
    {
        $learner = User::factory()->create(['role' => 'learner']);
        Enrollment::factory()->forUser($learner)->forCourse($this->course)->create();

        return $learner;
    }

    public function test_enrolled_learners_can_post_and_read_in_a_forum_chapter(): void
    {
        $alice = $this->enrolledLearner();
        $bob = $this->enrolledLearner();

        $this->actingAs($alice)
            ->postJson(route('courses.forum.posts.store', $this->course), [
                'module_id' => $this->forumChapter->id,
                'body' => 'Anyone solved question 3?',
            ])
            ->assertCreated()
            ->assertJsonPath('author.name', $alice->name)
            ->assertJsonPath('can_delete', true);

        $this->actingAs($bob)
            ->getJson(route('courses.forum.posts.index', $this->course).'?module_id='.$this->forumChapter->id)
            ->assertOk()
            ->assertJsonCount(1, 'posts')
            ->assertJsonPath('posts.0.body', 'Anyone solved question 3?')
            ->assertJsonPath('posts.0.can_delete', false);
    }

    public function test_forum_subtopic_threads_are_separate_from_the_chapter(): void
    {
        $alice = $this->enrolledLearner();
        ForumPost::factory()->inForum($this->forumChapter)->create(['user_id' => $alice->id]);

        $this->actingAs($alice)
            ->postJson(route('courses.forum.posts.store', $this->course), [
                'module_id' => $this->forumLesson->module_id,
                'lesson_id' => $this->forumLesson->id,
                'body' => 'Subtopic chat',
            ])
            ->assertCreated();

        $this->actingAs($alice)
            ->getJson(route('courses.forum.posts.index', $this->course).'?module_id='.$this->forumLesson->module_id.'&lesson_id='.$this->forumLesson->id)
            ->assertJsonCount(1, 'posts')
            ->assertJsonPath('posts.0.body', 'Subtopic chat');
    }

    public function test_learner_not_enrolled_is_forbidden(): void
    {
        $outsider = User::factory()->create(['role' => 'learner']);

        $this->actingAs($outsider)
            ->postJson(route('courses.forum.posts.store', $this->course), [
                'module_id' => $this->forumChapter->id,
                'body' => 'Hello',
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('forum_posts', 0);
    }

    public function test_posting_to_a_non_forum_target_is_not_found(): void
    {
        $alice = $this->enrolledLearner();

        $this->actingAs($alice)
            ->postJson(route('courses.forum.posts.store', $this->course), [
                'module_id' => $this->forumLesson->module_id,
                'body' => 'Not a forum chapter',
            ])
            ->assertNotFound();

        $this->actingAs($alice)
            ->postJson(route('courses.forum.posts.store', $this->course), [
                'module_id' => $this->plainLesson->module_id,
                'lesson_id' => $this->plainLesson->id,
                'body' => 'Not a forum subtopic',
            ])
            ->assertNotFound();
    }

    public function test_message_body_is_required(): void
    {
        $this->actingAs($this->enrolledLearner())
            ->postJson(route('courses.forum.posts.store', $this->course), [
                'module_id' => $this->forumChapter->id,
                'body' => '   ',
            ])
            ->assertUnprocessable();
    }

    public function test_reply_to_a_reply_attaches_to_the_root_post(): void
    {
        $alice = $this->enrolledLearner();
        $root = ForumPost::factory()->inForum($this->forumChapter)->create();
        $reply = ForumPost::factory()->inForum($this->forumChapter)->create(['parent_id' => $root->id]);

        $this->actingAs($alice)
            ->postJson(route('courses.forum.posts.store', $this->course), [
                'module_id' => $this->forumChapter->id,
                'parent_id' => $reply->id,
                'body' => 'Nested',
            ])
            ->assertCreated()
            ->assertJsonPath('parent_id', $root->id);
    }

    public function test_only_author_or_instructor_can_delete(): void
    {
        $alice = $this->enrolledLearner();
        $bob = $this->enrolledLearner();
        $post = ForumPost::factory()->inForum($this->forumChapter)->create(['user_id' => $alice->id]);
        $url = route('courses.forum.posts.destroy', [$this->course, $post]);

        $this->actingAs($bob)->deleteJson($url)->assertForbidden();
        $this->assertModelExists($post);

        $this->actingAs($this->staff)->deleteJson($url)->assertOk();
        $this->assertModelMissing($post);

        $own = ForumPost::factory()->inForum($this->forumChapter)->create(['user_id' => $bob->id]);
        $this->actingAs($bob)->deleteJson(route('courses.forum.posts.destroy', [$this->course, $own]))->assertOk();
    }

    public function test_instructor_can_add_forum_chapter_and_subtopic(): void
    {
        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.store', $this->course), [
                'title' => 'Discussion Forum',
                'content_type' => 'forum',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('modules', ['title' => 'Discussion Forum', 'content_type' => 'forum']);

        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.lessons.store', [$this->course, $this->plainLesson->module_id]), [
                'title' => 'Class chat',
                'content_type' => 'forum',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('lessons', ['title' => 'Class chat', 'content_type' => 'forum']);
    }

    public function test_instructor_can_post_forum_description_as_first_message(): void
    {
        $url = route('staff.courses.modules.update', [$this->course, $this->forumChapter]);

        $this->actingAs($this->staff)
            ->put($url, ['description' => 'Share one example.', 'post_first_message' => false])
            ->assertRedirect();

        $this->assertSame('Share one example.', $this->forumChapter->fresh()->description);
        $this->assertDatabaseCount('forum_posts', 0);

        foreach ([1, 2] as $attempt) {
            $this->actingAs($this->staff)
                ->put($url, ['description' => 'Share one example.', 'post_first_message' => true])
                ->assertRedirect();
        }

        $this->assertDatabaseCount('forum_posts', 1);
        $this->assertDatabaseHas('forum_posts', [
            'module_id' => $this->forumChapter->id,
            'lesson_id' => null,
            'user_id' => $this->staff->id,
            'body' => 'Share one example.',
        ]);
    }

    public function test_first_message_for_a_forum_subtopic_is_optional(): void
    {
        $module = $this->forumLesson->module;
        $store = route('staff.courses.modules.lessons.store', [$this->course, $module]);

        $this->actingAs($this->staff)->post($store, [
            'title' => 'Silent prompt',
            'content' => 'Only a description.',
            'content_type' => 'forum',
        ])->assertRedirect();
        $this->assertDatabaseCount('forum_posts', 0);

        $this->actingAs($this->staff)->post($store, [
            'title' => 'Opening post',
            'content' => 'Discuss unit 2.',
            'content_type' => 'forum',
            'post_first_message' => true,
        ])->assertRedirect();

        $lesson = Lesson::where('title', 'Opening post')->firstOrFail();
        $this->assertDatabaseHas('forum_posts', [
            'lesson_id' => $lesson->id,
            'user_id' => $this->staff->id,
            'body' => 'Discuss unit 2.',
        ]);
        $this->assertDatabaseCount('forum_posts', 1);
    }

    public function test_first_message_is_ignored_for_non_forum_subtopics(): void
    {
        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.lessons.store', [$this->course, $this->plainLesson->module_id]), [
                'title' => 'Plain',
                'content' => 'Notes',
                'content_type' => 'link',
                'post_first_message' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseCount('forum_posts', 0);
    }
}
