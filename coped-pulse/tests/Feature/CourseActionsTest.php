<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseRating;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CourseActionsTest extends TestCase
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

    public function test_learner_can_unenroll_from_their_course(): void
    {
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);

        $response = $this->actingAs($learner)
            ->delete(route('learner.course.unenroll', $course));

        $response->assertRedirect(route('portal'));
        $this->assertDatabaseMissing('enrollments', ['id' => $enrollment->id]);
    }

    public function test_learner_cannot_unenroll_from_another_learners_course(): void
    {
        $learner = $this->learner();
        $otherLearner = $this->learner();
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $otherLearner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->delete(route('learner.course.unenroll', $course))
            ->assertNotFound();

        $this->assertDatabaseHas('enrollments', [
            'user_id' => $otherLearner->id,
            'course_id' => $course->id,
        ]);
    }

    public function test_learner_can_create_and_update_course_rating(): void
    {
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->from(route('portal'))
            ->post(route('learner.course.ratings.store', $course), [
                'rating' => 5,
                'review' => 'Clear and practical course.',
            ])
            ->assertRedirect(route('portal'));

        $this->actingAs($learner)
            ->post(route('learner.course.ratings.store', $course), ['rating' => 3])
            ->assertRedirect();

        $this->assertDatabaseHas('course_ratings', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
            'rating' => 3,
            'review' => 'Clear and practical course.',
        ]);
        $this->assertSame(1, CourseRating::where('user_id', $learner->id)->where('course_id', $course->id)->count());

        $this->actingAs($learner)->get(route('portal'))
            ->assertInertia(fn ($page) => $page
                ->where('courseRatings.0.course_id', $course->id)
                ->where('courseRatings.0.rating', 3)
                ->where('courseRatings.0.review', 'Clear and practical course.')
            );
    }

    public function test_course_review_must_be_short(): void
    {
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->from(route('portal'))
            ->post(route('learner.course.ratings.store', $course), [
                'rating' => 4,
                'review' => str_repeat('a', 501),
            ])
            ->assertSessionHasErrors('review');

        $this->assertDatabaseMissing('course_ratings', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
        ]);
    }

    public function test_learner_must_be_enrolled_to_rate_a_course(): void
    {
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($this->staff())->create();

        $this->actingAs($learner)
            ->post(route('learner.course.ratings.store', $course), ['rating' => 4])
            ->assertNotFound();

        $this->assertDatabaseMissing('course_ratings', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
        ]);
    }

    public function test_course_rating_must_be_between_one_and_five(): void
    {
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->from(route('portal'))
            ->post(route('learner.course.ratings.store', $course), ['rating' => 6])
            ->assertSessionHasErrors('rating');

        $this->assertDatabaseMissing('course_ratings', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
        ]);
    }
}
