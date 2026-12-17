<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseRating;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CatalogTest extends TestCase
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

    public function test_catalog_returns_published_courses_with_modules_count_and_enrolled_ids(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();

        $courseA = Course::factory()->published()->forInstructor($staff)->create([
            'title' => 'Alpha Course',
        ]);
        $courseA->modules()->create(['title' => 'Mod 1', 'order' => 1]);
        $courseA->modules()->create(['title' => 'Mod 2', 'order' => 2]);

        $courseB = Course::factory()->published()->forInstructor($staff)->create([
            'title' => 'Beta Course',
        ]);

        $learner->enrollments()->create(['course_id' => $courseA->id]);

        $response = $this->actingAs($learner)->get(route('learner.catalog'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Catalog', false)
            ->has('courses', 2)
            ->where('courses', fn ($courses) => $courses->contains('id', $courseA->id) &&
                $courses->firstWhere('id', $courseA->id)['modules_count'] === 2 &&
                $courses->contains('id', $courseB->id) &&
                $courses->firstWhere('id', $courseB->id)['modules_count'] === 0
            )
            ->where('enrolledCourseIds', [$courseA->id])
            ->where('filters.q', '')
        );
    }

    public function test_catalog_search_filters_published_courses_by_title(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();

        Course::factory()->published()->forInstructor($staff)->create([
            'title' => 'Child Protection Fundamentals',
        ]);
        Course::factory()->published()->forInstructor($staff)->create([
            'title' => 'Community Safety Protocols',
        ]);

        $response = $this->actingAs($learner)->get(route('learner.catalog', ['q' => 'Protection']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Catalog', false)
            ->has('courses', 1)
            ->where('courses.0.title', 'Child Protection Fundamentals')
            ->where('filters.q', 'Protection')
        );
    }

    public function test_catalog_search_filters_published_courses_by_description(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();

        Course::factory()->published()->forInstructor($staff)->create([
            'title' => 'Ethics 101',
            'description' => 'Applied ethics for social workers and frontline staff',
        ]);
        Course::factory()->published()->forInstructor($staff)->create([
            'title' => 'Leadership',
            'description' => 'Managing nonprofit organizations',
        ]);

        $response = $this->actingAs($learner)->get(route('learner.catalog', ['q' => 'social workers']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Catalog', false)
            ->has('courses', 1)
            ->where('courses.0.title', 'Ethics 101')
        );
    }

    public function test_catalog_empty_search_returns_all_published_courses(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();

        Course::factory()->published()->forInstructor($staff)->create(['title' => 'One']);
        Course::factory()->published()->forInstructor($staff)->create(['title' => 'Two']);
        Course::factory()->draft()->forInstructor($staff)->create(['title' => 'Draft']);

        $response = $this->actingAs($learner)->get(route('learner.catalog', ['q' => '']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Catalog', false)
            ->has('courses', 2)
        );
    }

    public function test_catalog_preserves_a_valid_course_category_filter(): void
    {
        $learner = $this->learner();

        $response = $this->actingAs($learner)->get(route('learner.catalog', ['category' => 'primary']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Catalog', false)
            ->where('filters.category', 'primary')
        );
    }

    public function test_catalog_receives_the_learner_saved_course_group_preference(): void
    {
        $learner = $this->learner();
        $learner->update(['preferred_course_group' => 'primary']);

        $response = $this->actingAs($learner)->get(route('learner.catalog'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.preferred_course_group', 'primary')
        );
    }

    public function test_catalog_ignores_an_invalid_course_category_filter(): void
    {
        $learner = $this->learner();

        $response = $this->actingAs($learner)->get(route('learner.catalog', ['category' => 'unknown']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Catalog', false)
            ->where('filters.category', null)
        );
    }

    public function test_published_course_introduction_page_shows_course_details_and_enrollment_status(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($staff)->create([
            'title' => 'Course Introduction Test',
            'description' => 'A brief course overview.',
        ]);
        $course->modules()->create([
            'title' => 'Module One',
            'description' => 'Understand the course foundations.',
            'order' => 1,
        ]);

        $response = $this->actingAs($learner)->get(route('learner.catalog.show', $course));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Course/Introduction', false)
            ->where('course.id', $course->id)
            ->where('course.title', 'Course Introduction Test')
            ->where('course.description', 'A brief course overview.')
            ->where('course.modules_count', 1)
            ->where('course.modules.0.title', 'Module One')
            ->where('course.modules.0.description', 'Understand the course foundations.')
            ->where('course.instructor.name', $staff->name)
            ->where('isEnrolled', false)
        );
        $this->assertDatabaseMissing('enrollments', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
        ]);

        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->get(route('learner.catalog.show', $course))
            ->assertInertia(fn (Assert $page) => $page->where('isEnrolled', true));
    }

    public function test_course_introduction_includes_aggregate_and_recent_learner_ratings(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $course->modules()->create(['title' => 'Course module', 'order' => 1]);
        $firstLearner = $this->learner();
        $secondLearner = $this->learner();

        CourseRating::create([
            'user_id' => $firstLearner->id,
            'course_id' => $course->id,
            'rating' => 5,
            'review' => 'Helpful overview.',
        ]);
        CourseRating::create([
            'user_id' => $secondLearner->id,
            'course_id' => $course->id,
            'rating' => 3,
            'review' => 'Good introduction.',
        ]);

        $this->actingAs($firstLearner)
            ->get(route('learner.catalog.show', $course))
            ->assertInertia(fn (Assert $page) => $page
                ->where('ratingSummary.count', 2)
                ->where('ratingSummary.average', fn ($average) => (float) $average === 4.0)
                ->where('ratingSummary.distribution.5', 1)
                ->where('ratingSummary.distribution.3', 1)
                ->has('reviews', 2)
                ->where('reviews', fn ($reviews) => $reviews->pluck('rating')->sort()->values()->all() === [3, 5])
                ->where('reviews', fn ($reviews) => $reviews->pluck('review')->sort()->values()->all() === ['Good introduction.', 'Helpful overview.'])
                ->where('myRating.rating', 5)
                ->where('myRating.review', 'Helpful overview.')
                ->has('course.modules.0.lessons_count')
            );
    }

    public function test_course_introduction_page_is_not_available_for_unpublished_courses(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();
        $course = Course::factory()->draft()->forInstructor($staff)->create();

        $this->actingAs($learner)
            ->get(route('learner.catalog.show', $course))
            ->assertNotFound();
    }

    public function test_learner_cannot_unenroll_from_a_paid_course(): void
    {
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);
        $learner->coursePayments()->create([
            'course_id' => $course->id,
            'reference' => 'CP-TEST-0001',
            'payment_method' => 'fpx',
            'payment_provider' => 'maybank2u',
            'amount' => 49,
            'status' => 'sandbox_success',
            'confirmed_at' => now(),
        ]);

        $this->actingAs($learner)
            ->delete(route('learner.course.unenroll', $course))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('enrollments', ['user_id' => $learner->id, 'course_id' => $course->id]);
    }

    public function test_learner_can_unenroll_from_a_free_course(): void
    {
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->delete(route('learner.course.unenroll', $course))
            ->assertRedirect(route('portal'));

        $this->assertDatabaseMissing('enrollments', ['user_id' => $learner->id, 'course_id' => $course->id]);
    }
}
