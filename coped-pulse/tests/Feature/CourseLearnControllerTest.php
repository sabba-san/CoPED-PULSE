<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseMessage;
use App\Models\LessonCompletion;
use App\Models\Module;
use App\Models\ModuleCompletion;
use App\Models\ModuleFeedback;
use App\Models\Note;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CourseLearnControllerTest extends TestCase
{
    use RefreshDatabase;

    private User $instructor;

    private User $learner;

    private Course $course;

    private Module $module;

    protected function setUp(): void
    {
        parent::setUp();

        $this->instructor = User::factory()->staff()->create();
        $this->learner = User::factory()->learner()->create();
        $this->course = Course::factory()->published()->forInstructor($this->instructor)->create();
        $this->module = $this->course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $this->learner->enrollments()->create(['course_id' => $this->course->id]);
    }

    public function test_learn_page_returns_only_this_learners_progress_for_this_course(): void
    {
        $lesson = $this->module->lessons()->create(['title' => 'Lesson 1', 'content_type' => 'link', 'order' => 1]);
        $otherCourse = Course::factory()->published()->forInstructor($this->instructor)->create();
        $otherModule = $otherCourse->modules()->create(['title' => 'Other unit', 'order' => 1]);
        $otherLearner = User::factory()->learner()->create();

        $this->learner->completedModules()->attach([$this->module->id, $otherModule->id]);
        ModuleCompletion::create(['user_id' => $this->learner->id, 'course_id' => $this->course->id, 'module_id' => $this->module->id]);
        LessonCompletion::create(['user_id' => $this->learner->id, 'course_id' => $this->course->id, 'module_id' => $this->module->id, 'lesson_id' => $lesson->id]);
        LessonCompletion::create(['user_id' => $otherLearner->id, 'course_id' => $this->course->id, 'module_id' => $this->module->id, 'lesson_id' => $lesson->id]);
        Note::create(['user_id' => $this->learner->id, 'course_id' => $this->course->id, 'module_id' => $this->module->id, 'content' => 'My note']);
        Note::create(['user_id' => $otherLearner->id, 'course_id' => $this->course->id, 'module_id' => $this->module->id, 'content' => 'Not mine']);
        ModuleFeedback::create(['user_id' => $this->learner->id, 'course_id' => $this->course->id, 'module_id' => $this->module->id, 'reaction' => 'up', 'report' => 'Typo on slide 2']);

        $response = $this->actingAs($this->learner)->get(route('learner.course.learn', $this->course));

        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Course/Learn')
            ->where('completedModuleIds', [$this->module->id])
            ->where('completedLessonIds', [$lesson->id])
            ->where('todayCount', 2)
            ->where('dailyGoal', 3)
            ->where("notes.{$this->module->id}.content", 'My note')
            ->where("feedback.{$this->module->id}.reaction", 'up')
            ->where("feedback.{$this->module->id}.has_report", true)
            ->where('stats.modules_completed', 1)
        );
    }

    public function test_learn_page_shows_broadcasts_and_own_direct_messages_only(): void
    {
        $otherLearner = User::factory()->learner()->create();
        CourseMessage::create(['course_id' => $this->course->id, 'sender_id' => $this->instructor->id, 'recipient_id' => null, 'body' => 'Welcome, class']);
        CourseMessage::create(['course_id' => $this->course->id, 'sender_id' => $this->instructor->id, 'recipient_id' => $this->learner->id, 'body' => 'Feedback for you']);
        CourseMessage::create(['course_id' => $this->course->id, 'sender_id' => $this->instructor->id, 'recipient_id' => $otherLearner->id, 'body' => 'Private to someone else']);

        $response = $this->actingAs($this->learner)->get(route('learner.course.learn', $this->course));

        $response->assertInertia(fn (Assert $page) => $page
            ->has('chatMessages', 2)
            ->where('chatMessages.0.body', 'Welcome, class')
            ->where('chatMessages.1.body', 'Feedback for you')
        );
    }

    public function test_module_page_renders_the_requested_module_with_progress(): void
    {
        $this->learner->completedModules()->attach($this->module->id);

        $response = $this->actingAs($this->learner)
            ->get(route('learner.course.module.learn', [$this->course, $this->module]));

        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Course/Module')
            ->where('module.id', $this->module->id)
            ->where('completedModuleIds', [$this->module->id])
        );
    }

    public function test_module_page_rejects_a_module_from_another_course(): void
    {
        $otherCourse = Course::factory()->published()->forInstructor($this->instructor)->create();
        $foreignModule = $otherCourse->modules()->create(['title' => 'Foreign', 'order' => 1]);

        $response = $this->actingAs($this->learner)
            ->get(route('learner.course.module.learn', [$this->course, $foreignModule]));

        $response->assertNotFound();
    }

    public function test_module_page_requires_enrollment(): void
    {
        $stranger = User::factory()->learner()->create();

        $response = $this->actingAs($stranger)
            ->get(route('learner.course.module.learn', [$this->course, $this->module]));

        $response->assertNotFound();
    }
}
