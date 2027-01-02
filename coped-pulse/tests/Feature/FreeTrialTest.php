<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FreeTrialTest extends TestCase
{
    use RefreshDatabase;

    private User $instructor;

    private User $learner;

    private Course $course;

    protected function setUp(): void
    {
        parent::setUp();

        $this->instructor = User::factory()->staff()->create();
        $this->learner = User::factory()->learner()->create();
        $this->course = Course::factory()->published()->forInstructor($this->instructor)->create([
            'billing_type' => 'one_time',
            'price' => 199,
            'bundle_url' => 'https://example.com/secret-textbook.pdf',
        ]);

        foreach (range(1, 4) as $number) {
            $module = $this->course->modules()->create(['title' => "Module {$number}", 'order' => $number, 'description' => "body-{$number}"]);
            $module->lessons()->create(['title' => "Lesson {$number}", 'content_type' => 'link', 'content' => "lesson-text-{$number}", 'order' => 1]);
            $this->question("quiz-{$number}", $module->id);
        }
        $this->question('final-question');
    }

    public function test_trial_sends_only_the_free_modules(): void
    {
        $this->course->update(['free_modules' => 1]);

        $response = $this->actingAs($this->learner)->get(route('learner.course.trial', $this->course));

        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Course/Learn')
            ->where('preview', true)
            ->has('course.modules', 1)
            ->where('course.modules.0.lessons.0.content', 'lesson-text-1')
            ->has('course.assessments', 1)
            ->where('course.assessments.0.correct_option', 'b')
            ->where('trial.lockedModules', ['Module 2', 'Module 3', 'Module 4']));

        foreach (['lesson-text-2', 'body-2', 'quiz-2', 'final-question', 'secret-textbook'] as $private) {
            $response->assertDontSee($private);
        }
    }

    public function test_free_modules_default_by_course_type_and_never_exceed_the_course(): void
    {
        $this->assertSame(2, $this->course->freeModuleCount());

        $this->course->update(['course_mode' => 'school']);
        $this->assertSame(3, $this->course->freeModuleCount());

        $this->course->update(['free_modules' => 50]);
        $this->assertSame(4, $this->course->freeModuleCount());

        $this->course->modules()->where('title', 'Module 1')->update(['is_hidden' => true]);
        $this->assertSame(3, $this->course->freeModuleCount());
    }

    public function test_hidden_modules_are_skipped_not_shown(): void
    {
        $this->course->update(['free_modules' => 1]);
        $this->course->modules()->where('title', 'Module 1')->update(['is_hidden' => true]);

        $this->actingAs($this->learner)->get(route('learner.course.trial', $this->course))
            ->assertInertia(fn (Assert $page) => $page
                ->where('course.modules.0.title', 'Module 2')
                ->where('trial.lockedModules', ['Module 3', 'Module 4']))
            ->assertDontSee('lesson-text-1');
    }

    public function test_zero_free_modules_means_no_trial(): void
    {
        $this->course->update(['free_modules' => 0]);

        $this->actingAs($this->learner)->get(route('learner.course.trial', $this->course))
            ->assertRedirect(route('learner.catalog.show', $this->course));
        $this->actingAs($this->learner)->get(route('learner.catalog.show', $this->course))
            ->assertInertia(fn (Assert $page) => $page->where('freeModules', 0));
    }

    public function test_free_course_has_a_trial_only_when_the_instructor_sets_one(): void
    {
        $this->course->update(['billing_type' => 'free', 'price' => 0]);
        $this->assertSame(0, $this->course->freeModuleCount());

        $this->course->update(['free_modules' => 2]);
        $this->assertSame(2, $this->course->freeModuleCount());
    }

    public function test_signed_in_learner_enrolls_in_a_free_course_instead_of_trying_it(): void
    {
        $this->course->update(['billing_type' => 'free', 'price' => 0, 'free_modules' => 2]);

        $this->actingAs($this->learner)->get(route('learner.course.trial', $this->course))
            ->assertRedirect(route('learner.catalog.show', $this->course));
    }

    public function test_trial_never_enrolls_and_learning_actions_stay_closed(): void
    {
        $module = $this->course->modules()->first();
        $this->actingAs($this->learner)->get(route('learner.course.trial', $this->course))->assertOk();

        $this->assertDatabaseCount('enrollments', 0);
        $this->get(route('learner.course.learn', $this->course))->assertNotFound();
        $this->get(route('learner.course.module.learn', [$this->course, $module]))->assertNotFound();
        $this->get(route('learner.course.certificate', $this->course))->assertNotFound();
        $this->post(route('learner.course.module.complete', [$this->course, $module]))->assertNotFound();
        $this->post(route('learner.course.assess', $this->course), ['answers' => [1 => 'b']])->assertNotFound();
        $this->post(route('learner.course.module.note.store', [$this->course, $module]), ['content' => 'x'])->assertNotFound();
        $this->assertDatabaseCount('module_completions', 0);
        $this->assertDatabaseCount('enrollments', 0);
    }

    public function test_enrolled_learner_goes_to_the_normal_lesson_page(): void
    {
        $this->learner->enrollments()->create(['course_id' => $this->course->id]);

        $this->actingAs($this->learner)->get(route('learner.course.trial', $this->course))
            ->assertRedirect(route('learner.course.learn', $this->course));
    }

    public function test_guest_opens_only_the_free_modules_without_signing_in(): void
    {
        $this->course->update(['billing_type' => 'free', 'price' => 0, 'free_modules' => 1]);

        $response = $this->get(route('learner.course.trial', $this->course));

        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Course/Learn')
            ->where('auth.user', null)
            ->has('course.modules', 1)
            ->where('course.instructor.name', $this->instructor->name)
            ->where('trial.lockedModules', ['Module 2', 'Module 3', 'Module 4']));

        foreach (['lesson-text-2', 'body-2', 'quiz-2', 'final-question', 'secret-textbook', $this->instructor->email] as $private) {
            $response->assertDontSee($private);
        }
        $this->assertDatabaseCount('enrollments', 0);
    }

    public function test_guest_signs_in_when_the_course_has_no_free_modules(): void
    {
        $this->course->update(['free_modules' => 0]);

        $this->get(route('learner.course.trial', $this->course))
            ->assertRedirect(route('login'))
            ->assertSessionHas('url.intended', route('learner.catalog.show', $this->course));
    }

    public function test_guest_cannot_open_other_learner_pages(): void
    {
        $module = $this->course->modules()->first();

        $this->get(route('learner.catalog.show', $this->course))->assertRedirect(route('login'));
        $this->get(route('learner.course.learn', $this->course))->assertRedirect(route('login'));
        $this->get(route('learner.course.module.learn', [$this->course, $module]))->assertRedirect(route('login'));
        $this->post(route('learner.course.module.complete', [$this->course, $module]))->assertRedirect(route('login'));
    }

    public function test_draft_courses_have_no_trial_for_anyone(): void
    {
        $this->course->update(['status' => 'draft']);

        $this->get(route('learner.course.trial', $this->course))->assertNotFound();
        $this->actingAs($this->learner)->get(route('learner.course.trial', $this->course))->assertNotFound();
    }

    public function test_instructors_still_cannot_open_the_learner_trial(): void
    {
        $this->actingAs($this->instructor)->get(route('learner.course.trial', $this->course))->assertForbidden();
    }

    public function test_home_page_lists_only_published_courses_with_free_modules(): void
    {
        $this->course->update(['free_modules' => 1]);
        Course::factory()->published()->forInstructor($this->instructor)->create(['billing_type' => 'free', 'price' => 0]);
        $draft = Course::factory()->forInstructor($this->instructor)->create(['status' => 'draft', 'free_modules' => 1]);
        $draft->modules()->create(['title' => 'Draft module', 'order' => 1]);

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Welcome')
            ->where('trialCourses', [['id' => $this->course->id, 'title' => $this->course->title, 'freeModules' => 1]]));
    }

    public function test_only_the_course_instructor_sets_free_modules(): void
    {
        $form = ['title' => 'Course', 'status' => 'published'];
        $update = route('staff.courses.update', $this->course);

        $this->actingAs($this->instructor)->put($update, [...$form, 'free_modules' => 1])->assertSessionHasNoErrors();
        $this->actingAs($this->instructor)->put($update, [...$form, 'free_modules' => -1])->assertSessionHasErrors('free_modules');
        $this->actingAs(User::factory()->staff()->create())->put($update, [...$form, 'free_modules' => 4])->assertForbidden();

        $this->assertSame(1, $this->course->fresh()->free_modules);
    }

    private function question(string $text, ?int $moduleId = null): void
    {
        $this->course->assessments()->create([
            'module_id' => $moduleId,
            'question' => $text,
            'option_a' => 'A', 'option_b' => 'B', 'option_c' => 'C', 'option_d' => 'D',
            'correct_option' => 'b',
        ]);
    }
}
