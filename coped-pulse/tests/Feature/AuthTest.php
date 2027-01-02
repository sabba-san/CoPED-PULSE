<?php

namespace Tests\Feature;

use App\Enums\CourseGroup;
use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get(route('register'));

        $response->assertOk();
    }

    public function test_new_learner_registration_redirects_to_course_group_preference(): void
    {
        $response = $this->post(route('register'), [
            'name' => 'Ahmad Learner',
            'email' => 'ahmad@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'learner',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('learner.course-group-preference.create'));
        $this->assertDatabaseHas('users', [
            'email' => 'ahmad@example.com',
            'role' => 'learner',
        ]);
    }

    public function test_learner_can_save_course_group_preference_after_registration(): void
    {
        $learner = User::factory()->learner()->create();

        $response = $this->actingAs($learner)->post(route('learner.course-group-preference.store'), [
            'preferred_course_group' => 'primary',
        ]);

        $response->assertRedirect(route('portal'));
        $this->assertDatabaseHas('users', [
            'id' => $learner->id,
            'preferred_course_group' => 'primary',
        ]);
    }

    public function test_learner_can_view_course_group_preference_page(): void
    {
        $learner = User::factory()->learner()->create();

        $response = $this->actingAs($learner)->get(route('learner.course-group-preference.create'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/CourseGroupPreference')
            ->where('preferredCourseGroup', null)
        );
    }

    public function test_learner_cannot_save_an_invalid_course_group_preference(): void
    {
        $learner = User::factory()->learner()->create();

        $response = $this->actingAs($learner)->post(route('learner.course-group-preference.store'), [
            'preferred_course_group' => 'unknown',
        ]);

        $response->assertSessionHasErrors(['preferred_course_group']);
        $this->assertDatabaseHas('users', [
            'id' => $learner->id,
            'preferred_course_group' => null,
        ]);
    }

    public function test_self_registration_as_staff_creates_a_learner(): void
    {
        $response = $this->post(route('register'), [
            'name' => 'Dr. Siti Staff',
            'email' => 'siti@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'staff',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('learner.course-group-preference.create'));
        $this->assertDatabaseHas('users', [
            'email' => 'siti@example.com',
            'role' => 'learner',
        ]);
    }

    public function test_registration_requires_valid_fields(): void
    {
        $response = $this->post(route('register'), [
            'name' => '',
            'email' => 'not-an-email',
            'password' => 'short',
            'password_confirmation' => 'mismatch',
        ]);

        $response->assertSessionHasErrors(['name', 'email', 'password']);
        $this->assertGuest();
    }

    public function test_registration_rejects_duplicate_email(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $response = $this->post(route('register'), [
            'name' => 'Duplicate User',
            'email' => 'existing@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'learner',
        ]);

        $response->assertSessionHasErrors(['email']);
        $this->assertGuest();
    }

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->get(route('login'));

        $response->assertOk();
    }

    public function test_learner_login_shows_course_preference_prompt_when_no_preference_is_saved(): void
    {
        $user = User::factory()->learner()->create([
            'email' => 'learner@example.com',
            'password' => bcrypt('secret123'),
        ]);

        $response = $this->post(route('login'), [
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('learner.course-group-preference.create'));
    }

    public function test_learner_with_a_saved_course_preference_goes_to_the_portal_on_login(): void
    {
        $user = User::factory()->learner()->create([
            'email' => 'learner@example.com',
            'password' => bcrypt('secret123'),
            'preferred_course_group' => 'secondary',
        ]);

        $response = $this->post(route('login'), [
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('portal'));
    }

    public function test_learner_preference_prompt_takes_precedence_over_intended_destination(): void
    {
        $user = User::factory()->learner()->create([
            'email' => 'learner@example.com',
            'password' => bcrypt('secret123'),
        ]);

        $response = $this->withSession(['url.intended' => route('portal')])->post(route('login'), [
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $response->assertRedirect(route('learner.course-group-preference.create'));
    }

    public function test_new_learner_returns_to_the_course_they_came_from_after_choosing_a_group(): void
    {
        $user = User::factory()->learner()->create();
        $coursePage = route('learner.catalog.show', 1);

        $this->actingAs($user)->withSession(['url.intended' => $coursePage])
            ->post(route('learner.course-group-preference.store'), ['preferred_course_group' => CourseGroup::values()[0]])
            ->assertRedirect($coursePage);
    }

    public function test_staff_login_ignores_a_learner_page_opened_before_signing_in(): void
    {
        $staff = User::factory()->staff()->create(['password' => bcrypt('secret123')]);

        $this->withSession(['url.intended' => route('learner.catalog.show', 1)])
            ->post(route('login'), ['email' => $staff->email, 'password' => 'secret123'])
            ->assertRedirect(route('dashboard'));
    }

    public function test_staff_login_redirects_to_staff_dashboard(): void
    {
        $staff = User::factory()->staff()->create([
            'email' => 'instructor@example.com',
            'password' => bcrypt('secret123'),
        ]);

        $response = $this->post(route('login'), [
            'email' => 'instructor@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($staff);
        $response->assertRedirect(route('dashboard'));
    }

    public function test_users_cannot_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create([
            'email' => 'user@example.com',
            'password' => bcrypt('correct-password'),
        ]);

        $response = $this->post(route('login'), [
            'email' => 'user@example.com',
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors(['email']);
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('logout'));

        $this->assertGuest();
        $response->assertRedirect('/');
    }

    public function test_unauthenticated_user_cannot_access_dashboard(): void
    {
        $response = $this->get(route('dashboard'));

        $response->assertRedirect(route('login'));
    }

    public function test_unauthenticated_user_cannot_access_portal(): void
    {
        $response = $this->get(route('portal'));

        $response->assertRedirect(route('login'));
    }

    public function test_learner_portal_shows_five_enrollments_per_page(): void
    {
        $staff = User::factory()->create(['role' => 'staff']);
        $learner = User::factory()->create(['role' => 'learner']);
        $courses = Course::factory()->count(7)->forInstructor($staff)->create();

        foreach ($courses as $course) {
            $learner->enrollments()->create(['course_id' => $course->id]);
        }

        $response = $this->actingAs($learner)->get(route('portal'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('design_v1/Learner/Portal')
            ->where('enrollments.per_page', 5)
            ->where('enrollments.last_page', 2)
            ->has('enrollments.data', 5)
        );
    }

    public function test_learner_portal_grid_view_shows_six_enrollments_per_page_and_keeps_view_in_pagination(): void
    {
        $staff = User::factory()->create(['role' => 'staff']);
        $learner = User::factory()->create(['role' => 'learner']);
        $courses = Course::factory()->count(7)->forInstructor($staff)->create();

        foreach ($courses as $course) {
            $learner->enrollments()->create(['course_id' => $course->id]);
        }

        $response = $this->actingAs($learner)->get(route('portal', ['view' => 'grid']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->where('enrollments.per_page', 6)
            ->where('enrollments.last_page', 2)
            ->has('enrollments.data', 6)
            ->where('enrollments.links.2.url', fn ($url) => str_contains($url, 'view=grid'))
        );
    }

    public function test_portal_sidebar_data_is_consistent_across_pages(): void
    {
        $staff = User::factory()->create(['role' => 'staff']);
        $learner = User::factory()->create(['role' => 'learner']);

        $this->travelTo(now()->subDays(10));
        $lastSessionCourse = Course::factory()->forInstructor($staff)->create();
        $lastSession = $learner->enrollments()->create([
            'course_id' => $lastSessionCourse->id,
            'progress' => 33,
        ]);
        $completedCourse = Course::factory()->forInstructor($staff)->create();
        $completedEnrollment = $learner->enrollments()->create([
            'course_id' => $completedCourse->id,
            'progress' => 100,
            'completed_at' => now(),
        ]);
        $this->travelBack();

        Course::factory()->count(6)->forInstructor($staff)->create()->each(
            fn (Course $course) => $learner->enrollments()->create(['course_id' => $course->id])
        );

        foreach ([1, 2] as $pageNumber) {
            $response = $this->actingAs($learner)->get(route('portal', ['page' => $pageNumber]));

            $response->assertInertia(fn (Assert $page) => $page
                ->where('enrollments.current_page', $pageNumber)
                ->where('lastSession.id', $lastSession->id)
                ->has('completedEnrollments', 1)
                ->where('completedEnrollments.0.id', $completedEnrollment->id)
            );
        }
    }

    public function test_learner_cannot_access_staff_dashboard(): void
    {
        $learner = User::factory()->learner()->create();

        $response = $this->actingAs($learner)->get(route('dashboard'));

        // Role middleware redirects to home or unauthorized
        $this->assertTrue(in_array($response->getStatusCode(), [302, 403]));
    }

    public function test_staff_cannot_access_learner_portal(): void
    {
        $staff = User::factory()->staff()->create();

        $response = $this->actingAs($staff)->get(route('portal'));

        // Role middleware redirects to home or unauthorized
        $this->assertTrue(in_array($response->getStatusCode(), [302, 403]));
    }
}
