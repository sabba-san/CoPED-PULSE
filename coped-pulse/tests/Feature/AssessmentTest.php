<?php

namespace Tests\Feature;

use App\Models\Assessment;
use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AssessmentTest extends TestCase
{
    use RefreshDatabase;

    private function staff(): User
    {
        return User::factory()->create(['role' => 'staff']);
    }

    private function learner(): User
    {
        return User::factory()->create(['role' => 'learner']);
    }

    private function publishedCourseWithQuiz(User $staff, int $count = 2): Course
    {
        $course = Course::factory()->published()->forInstructor($staff)->create();

        foreach (range(1, $count) as $i) {
            Assessment::create([
                'course_id' => $course->id,
                'question' => "Question {$i}?",
                'option_a' => 'Alpha',
                'option_b' => 'Beta',
                'option_c' => 'Gamma',
                'option_d' => 'Delta',
                'correct_option' => 'b',
            ]);
        }

        return $course;
    }

    private function answersFor(Course $course, string $option = 'b'): array
    {
        return $course->assessments->mapWithKeys(fn ($a) => [$a->id => $option])->all();
    }

    public function test_assess_requires_enrollment(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff());
        $learner = $this->learner();

        $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [
                'answers' => $this->answersFor($course),
            ])
            ->assertNotFound();
    }

    public function test_assess_rejects_unpublished_course(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();
        $course = Course::factory()->draft()->forInstructor($staff)->create();
        Assessment::create([
            'course_id' => $course->id,
            'question' => 'Q?',
            'option_a' => 'A',
            'option_b' => 'B',
            'option_c' => 'C',
            'option_d' => 'D',
            'correct_option' => 'a',
        ]);
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [
                'answers' => $this->answersFor($course->fresh(), 'a'),
            ])
            ->assertNotFound();
    }

    public function test_assess_validates_answers(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff());
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);

        // Missing answers payload.
        $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [])
            ->assertSessionHasErrors('answers');

        // Invalid option value.
        $bad = $this->answersFor($course);
        $bad[array_key_first($bad)] = 'e';

        $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), ['answers' => $bad])
            ->assertSessionHasErrors();
    }

    public function test_assess_with_no_questions_returns_error(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), ['answers' => ['1' => 'a']])
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertNull($enrollment->fresh()->completed_at);
    }

    public function test_full_score_completes_course(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff());
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);

        $response = $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [
                'answers' => $this->answersFor($course, 'b'),
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('assessment_passed', true);
        $response->assertSessionHas('success', 'Assessment passed! All 2 questions correct. Your certificate is now unlocked.');

        $fresh = $enrollment->fresh();
        $this->assertEquals(100.00, (float) $fresh->progress);
        $this->assertNotNull($fresh->completed_at);
    }

    public function test_partial_score_retains_progress_without_completion(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff(), 2);
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create([
            'course_id' => $course->id,
            'progress' => 50.00,
        ]);

        $answers = $course->assessments->pluck('id')->all();
        $payload = [$answers[0] => 'b', $answers[1] => 'a']; // 1/2 correct (score < 100)

        $response = $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), ['answers' => $payload]);

        $response->assertRedirect();
        $response->assertSessionHas('assessment_passed', false);
        $response->assertSessionHas('assessment_results.correct_options', []);
        $response->assertSessionHas('error', 'Assessment needs review: 1 of 2 answers correct. Check the highlighted questions below or click Restart Quiz.');

        $fresh = $enrollment->fresh();
        // Progress must retain current percentage and not drop or overwrite on failed quiz
        $this->assertEquals(50.00, (float) $fresh->progress);
        $this->assertNull($fresh->completed_at);
    }

    public function test_assess_accepts_uppercase_options(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff(), 1);
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [
                'answers' => $this->answersFor($course, 'B'),
            ])
            ->assertRedirect()
            ->assertSessionHas('assessment_passed', true);

        $this->assertNotNull($enrollment->fresh()->completed_at);
    }

    public function test_assess_returns_json_when_requested(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff(), 2);
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $response = $this->actingAs($learner)
            ->postJson(route('learner.course.assess', $course), [
                'answers' => $this->answersFor($course, 'b'),
            ]);

        $response->assertOk()
            ->assertJson(['passed' => true, 'correct' => 2, 'total' => 2, 'score' => 100]);
    }

    public function test_learn_page_loads_with_assessments(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff(), 1);
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->get(route('learner.course.learn', $course))
            ->assertOk();
    }

    public function test_final_assessment_is_locked_while_a_visible_module_is_unfinished(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff());
        $course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id, 'progress' => 0]);

        $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [
                'answers' => $this->answersFor($course, 'b'),
            ])
            ->assertRedirect()
            ->assertSessionHas('error', 'Finish every module first. The Final Assessment opens after that.')
            ->assertSessionMissing('assessment_passed')
            ->assertSessionMissing('assessment_results');

        $fresh = $enrollment->fresh();
        $this->assertNull($fresh->completed_at);
        $this->assertEquals(0.00, (float) $fresh->progress);
    }

    public function test_hidden_module_does_not_block_the_final_assessment_or_certificate(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff());
        $visible = $course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $course->modules()->create(['title' => 'Unit 2', 'order' => 2, 'is_hidden' => true]);
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);
        $this->actingAs($learner)->post(route('learner.course.module.complete', [$course, $visible]));

        $this->post(route('learner.course.assess', $course), [
            'answers' => $this->answersFor($course, 'b'),
        ])->assertSessionHas('assessment_passed', true);

        $this->assertNotNull($enrollment->fresh()->completed_at);
        $this->get(route('learner.course.certificate', $course))->assertOk();
    }

    public function test_module_hidden_after_completion_does_not_stand_in_for_an_unfinished_one(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff());
        $done = $course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $course->modules()->create(['title' => 'Unit 2', 'order' => 2]);
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);
        $this->actingAs($learner)->post(route('learner.course.module.complete', [$course, $done]));
        $done->update(['is_hidden' => true]);

        $this->post(route('learner.course.assess', $course), [
            'answers' => $this->answersFor($course, 'b'),
        ])->assertSessionMissing('assessment_passed');

        $this->assertNull($enrollment->fresh()->completed_at);
    }

    public function test_learn_page_opens_the_final_assessment_once_every_module_is_done(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff());
        $module = $course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->get(route('learner.course.learn', $course))
            ->assertInertia(fn (Assert $page) => $page->where('finalUnlocked', false));

        $this->post(route('learner.course.module.complete', [$course, $module]));

        $this->get(route('learner.course.learn', $course))
            ->assertInertia(fn (Assert $page) => $page->where('finalUnlocked', true));
    }

    public function test_learn_page_hides_final_answer_key_but_keeps_mini_quiz_key(): void
    {
        $course = $this->publishedCourseWithQuiz($this->staff(), 1);
        $module = $course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        Assessment::create([
            'course_id' => $course->id,
            'module_id' => $module->id,
            'question' => 'Practice?',
            'option_a' => 'A',
            'option_b' => 'B',
            'option_c' => 'C',
            'option_d' => 'D',
            'correct_option' => 'c',
        ]);
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->get(route('learner.course.learn', $course))
            ->assertInertia(fn (Assert $page) => $page
                ->where('course.assessments.0.module_id', null)
                ->missing('course.assessments.0.correct_option')
                ->where('course.assessments.1.correct_option', 'c')
            );
    }
}
