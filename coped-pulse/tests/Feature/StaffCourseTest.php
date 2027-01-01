<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseMessage;
use App\Models\CourseRating;
use App\Models\ModuleCompletion;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StaffCourseTest extends TestCase
{
    use RefreshDatabase;

    private function staff(array $attributes = []): User
    {
        return User::factory()->staff()->create($attributes);
    }

    private function learner(): User
    {
        return User::factory()->learner()->create();
    }

    public function test_staff_can_view_courses_index(): void
    {
        $staff = $this->staff();
        Course::factory()->published()->forInstructor($staff)->create(['title' => 'My Active Course']);

        $response = $this->actingAs($staff)->get(route('staff.courses.index'));

        $response->assertOk();
    }

    public function test_saving_a_course_without_a_title_says_what_is_missing(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create(['title' => 'Kept title']);
        $form = ['title' => '', 'status' => 'draft'];
        $error = ['title' => 'Please enter a course title.'];

        $this->actingAs($staff)->put(route('staff.courses.update', $course), $form)->assertSessionHasErrors($error);
        $this->post(route('staff.courses.store'), $form)->assertSessionHasErrors($error);

        $this->assertSame('Kept title', $course->fresh()->title);
        $this->assertDatabaseCount('courses', 1);
    }

    public function test_my_courses_and_dashboard_list_the_same_courses(): void
    {
        $staff = $this->staff();
        Course::factory()->count(12)->published()->forInstructor($staff)->create();
        $mine = Course::pluck('id')->sort()->values()->all();
        Course::factory()->published()->forInstructor($this->staff())->create();

        foreach ([route('staff.courses.index'), route('dashboard')] as $url) {
            $this->actingAs($staff)->get($url)->assertInertia(fn ($page) => $page
                ->where('courses', fn ($courses) => collect($courses)->pluck('id')->sort()->values()->all() === $mine));
        }
    }

    public function test_instructor_edit_shows_on_the_learner_pages(): void
    {
        $staff = $this->staff();
        $learner = User::factory()->learner()->create();
        $course = Course::factory()->published()->forInstructor($staff)->create(['title' => 'Old title']);
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($staff)
            ->put(route('staff.courses.update', $course), ['title' => 'New title', 'status' => 'published'])
            ->assertSessionHasNoErrors();

        $this->actingAs($learner)->get(route('portal'))
            ->assertInertia(fn ($page) => $page->where('enrollments.data.0.course.title', 'New title'));
        $this->get(route('learner.catalog.show', $course))
            ->assertInertia(fn ($page) => $page->where('course.title', 'New title'));
        $this->get(route('learner.course.learn', $course))
            ->assertInertia(fn ($page) => $page
                ->where('course.title', 'New title')
                ->where('course.instructor.name', $staff->name));
    }

    public function test_staff_can_view_course_create_form(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->get(route('staff.courses.create'));

        $response->assertOk();
    }

    public function test_staff_can_store_new_course(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->post(route('staff.courses.store'), [
            'title' => 'Cybersecurity Essentials',
            'description' => 'A comprehensive introduction to modern cybersecurity principles.',
            'status' => 'draft',
        ]);

        $response->assertRedirect(route('staff.courses.index'));
        $this->assertDatabaseHas('courses', [
            'title' => 'Cybersecurity Essentials',
            'instructor_id' => $staff->id,
            'status' => 'draft',
        ]);
    }

    public function test_staff_can_store_course_with_school_mode(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->post(route('staff.courses.store'), [
            'title' => 'Sains Darjah 1',
            'description' => 'KSSR Primary Science module.',
            'status' => 'draft',
            'course_mode' => 'school',
            'redirect_to_hub' => true,
        ]);

        $course = Course::where('title', 'Sains Darjah 1')->firstOrFail();
        $response->assertRedirect(route('staff.courses.edit', $course->id));
        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'title' => 'Sains Darjah 1',
            'course_mode' => 'school',
        ]);
    }

    public function test_wizard_store_redirects_to_action_hub(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->post(route('staff.courses.store'), [
            'title' => 'Wizard Created Subject',
            'description' => 'Created through the 3-step wizard.',
            'status' => 'draft',
            'redirect_to_hub' => true,
        ]);

        $course = Course::where('title', 'Wizard Created Subject')->firstOrFail();

        $response->assertRedirect(route('staff.courses.edit', $course->id));
        $response->assertSessionHas('success', 'Subject created! Choose an action below to build your curriculum.');
    }

    public function test_course_creation_requires_valid_data(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->post(route('staff.courses.store'), [
            'title' => '',
            'status' => 'invalid-status',
        ]);

        $response->assertSessionHasErrors(['title', 'status']);
        $this->assertDatabaseCount('courses', 0);
    }

    public function test_staff_can_view_own_course_show_page(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();

        $response = $this->actingAs($staff)->get(route('staff.courses.show', $course));

        $response->assertOk();
    }

    public function test_course_show_page_reports_module_completions_without_reviews(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $module = $course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $learner->enrollments()->create(['course_id' => $course->id]);
        ModuleCompletion::create(['user_id' => $learner->id, 'course_id' => $course->id, 'module_id' => $module->id]);

        $response = $this->actingAs($staff)->get(route('staff.courses.show', $course));

        $response->assertInertia(fn ($page) => $page
            ->component('design_v1/Staff/Courses/Show')
            ->where('enrolledCount', 1)
            ->where('course.modules.0.completions_count', 1)
            ->has("moduleCompletions.{$learner->id}", 1)
            ->missing('reviews')
        );
    }

    public function test_staff_can_view_own_course_edit_page(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();

        $response = $this->actingAs($staff)->get(route('staff.courses.edit', $course));

        $response->assertOk();
    }

    public function test_staff_can_read_reviews_for_their_course_only(): void
    {
        $staff = $this->staff();
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $otherCourse = Course::factory()->published()->forInstructor($this->staff())->create();

        CourseRating::create([
            'user_id' => $learner->id,
            'course_id' => $course->id,
            'rating' => 5,
            'review' => 'Clear and practical course.',
        ]);
        CourseRating::create([
            'user_id' => $learner->id,
            'course_id' => $otherCourse->id,
            'rating' => 2,
            'review' => 'This belongs to another course.',
        ]);

        $response = $this->actingAs($staff)->get(route('staff.courses.edit', $course));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('reviews', 1)
            ->where('reviews.0.rating', 5)
            ->where('reviews.0.review', 'Clear and practical course.')
            ->where('reviews.0.user.name', $learner->name)
        );
    }

    public function test_staff_cannot_read_reviews_for_another_staff_course(): void
    {
        $staff = $this->staff();
        $otherStaff = $this->staff();
        $learner = $this->learner();
        $course = Course::factory()->published()->forInstructor($otherStaff)->create();
        CourseRating::create([
            'user_id' => $learner->id,
            'course_id' => $course->id,
            'rating' => 4,
            'review' => 'Helpful course.',
        ]);

        $this->actingAs($staff)
            ->get(route('staff.courses.edit', $course))
            ->assertForbidden();
    }

    public function test_staff_can_update_own_course(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->draft()->forInstructor($staff)->create(['title' => 'Initial Title']);

        $response = $this->actingAs($staff)->put(route('staff.courses.update', $course), [
            'title' => 'Updated Title',
            'description' => 'Updated Description',
            'status' => 'published',
        ]);

        $response->assertRedirect(route('staff.courses.index'));
        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'title' => 'Updated Title',
            'status' => 'published',
        ]);
    }

    public function test_staff_can_upload_pdf_textbook_for_own_course(): void
    {
        Storage::fake('public');
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $file = UploadedFile::fake()->create('Buku Teks Matematik.pdf', 100, 'application/pdf');

        $response = $this->actingAs($staff)
            ->from(route('staff.courses.edit', $course))
            ->post(route('staff.courses.bundle.upload', $course), ['bundle_file' => $file]);

        $response->assertRedirect(route('staff.courses.edit', $course));
        $course->refresh();
        $this->assertSame('Buku Teks Matematik', $course->bundle_title);
        $this->assertStringStartsWith('/storage/course-materials/', $course->bundle_url);
        Storage::disk('public')->assertExists(str_replace('/storage/', '', $course->bundle_url));
    }

    public function test_staff_cannot_upload_pdf_textbook_for_another_staff_course(): void
    {
        Storage::fake('public');
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($this->staff())->create();
        $file = UploadedFile::fake()->create('Buku Teks.pdf', 100, 'application/pdf');

        $this->actingAs($staff)
            ->post(route('staff.courses.bundle.upload', $course), ['bundle_file' => $file])
            ->assertForbidden();

        Storage::disk('public')->assertEmpty();
    }

    public function test_staff_textbook_upload_rejects_non_pdf_files(): void
    {
        Storage::fake('public');
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $file = UploadedFile::fake()->create('notes.txt', 10, 'text/plain');

        $this->actingAs($staff)
            ->from(route('staff.courses.edit', $course))
            ->post(route('staff.courses.bundle.upload', $course), ['bundle_file' => $file])
            ->assertSessionHasErrors('bundle_file');

        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'bundle_url' => null,
        ]);
        Storage::disk('public')->assertEmpty();
    }

    public function test_staff_can_update_course_mode(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->draft()->forInstructor($staff)->create([
            'title' => 'Math Subject',
            'course_mode' => 'certification',
        ]);

        $response = $this->actingAs($staff)->put(route('staff.courses.update', $course), [
            'title' => 'Math Subject Updated',
            'status' => 'published',
            'course_mode' => 'school',
        ]);

        $response->assertRedirect(route('staff.courses.index'));
        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'course_mode' => 'school',
        ]);
    }

    public function test_instructor_sets_mod_ceria_and_learners_receive_it(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $form = ['title' => 'Fun Course', 'status' => 'published'];

        $this->actingAs($staff)->put(route('staff.courses.update', $course), $form)->assertSessionHasNoErrors();
        $this->assertNull($course->fresh()->mod_ceria);

        $this->actingAs($staff)->put(route('staff.courses.update', $course), [...$form, 'mod_ceria' => true])->assertSessionHasNoErrors();
        $this->actingAs($this->learner())
            ->get(route('learner.catalog.show', $course))
            ->assertInertia(fn (Assert $page) => $page->where('course.mod_ceria', true));

        $this->actingAs($staff)->put(route('staff.courses.update', $course), [...$form, 'mod_ceria' => false])->assertSessionHasNoErrors();
        $this->assertFalse($course->fresh()->mod_ceria);
    }

    public function test_school_course_with_a_textbook_path_can_be_saved(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $form = ['title' => 'Matematik Tahun 1', 'status' => 'published'];

        $this->actingAs($staff)
            ->put(route('staff.courses.update', $course), [...$form, 'cert_url' => '/books/BUKU TEKS TAHUN 1.pdf'])
            ->assertSessionHasNoErrors();
        $this->assertSame('/books/BUKU TEKS TAHUN 1.pdf', $course->fresh()->cert_url);

        $this->actingAs($staff)
            ->put(route('staff.courses.update', $course), [...$form, 'cert_url' => 'javascript:alert(1)'])
            ->assertSessionHasErrors('cert_url');
    }

    public function test_staff_can_set_and_reject_course_badge(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->draft()->forInstructor($staff)->create();
        $payload = ['title' => $course->title, 'status' => 'published'];

        $this->actingAs($staff)->put(route('staff.courses.update', $course), $payload + ['badge' => 'popular'])
            ->assertRedirect(route('staff.courses.index'));
        $this->assertDatabaseHas('courses', ['id' => $course->id, 'badge' => 'popular']);

        $this->actingAs($staff)->put(route('staff.courses.update', $course), $payload + ['badge' => 'bogus'])
            ->assertSessionHasErrors('badge');
    }

    public function test_course_update_validates_required_fields(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create(['title' => 'Unchanged']);

        $response = $this->actingAs($staff)->put(route('staff.courses.update', $course), [
            'title' => '',
            'status' => 'not-a-valid-status',
        ]);

        $response->assertSessionHasErrors(['title', 'status']);
        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'title' => 'Unchanged',
        ]);
    }

    public function test_staff_can_delete_own_course(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();

        $response = $this->actingAs($staff)->delete(route('staff.courses.destroy', $course));

        $response->assertRedirect(route('staff.courses.index'));
        $this->assertDatabaseMissing('courses', ['id' => $course->id]);
    }

    public function test_partner_staff_cannot_update_foreign_partner_course(): void
    {
        $orgA = Organization::factory()->create();
        $orgB = Organization::factory()->create();

        $owner = User::factory()->staff()->create(['organization_id' => $orgA->id]);
        $intruder = User::factory()->staff()->create(['organization_id' => $orgB->id]);

        $course = Course::factory()->published()->forInstructor($owner)->forOrganization($orgA)->create();

        $response = $this->actingAs($intruder)->put(route('staff.courses.update', $course), [
            'title' => 'Hacked Title',
            'status' => 'published',
        ]);

        $response->assertForbidden();
        $this->assertDatabaseMissing('courses', ['title' => 'Hacked Title']);
    }

    public function test_staff_can_store_course_with_studio_metadata(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->post(route('staff.courses.store'), [
            'title' => 'Project Management Professional',
            'description' => 'Comprehensive CAPM prep course.',
            'status' => 'draft',
            'academic_year' => '2026 / 2027 · Intake 1',
            'category_logo' => 'capm',
            'billing_type' => 'subscription',
            'price' => 199.00,
            'cert_title' => 'CAPM® · Certified Associate in Project Management',
            'cert_url' => 'https://www.pmi.org/certifications/certified-associate-capm',
            'bundle_title' => 'Complete PMBOK 7th Ed Study Bundle',
            'bundle_url' => 'https://drive.google.com/drive/folders/test-bundle',
        ]);

        $response->assertRedirect(route('staff.courses.index'));
        $this->assertDatabaseHas('courses', [
            'title' => 'Project Management Professional',
            'category_logo' => 'capm',
            'billing_type' => 'subscription',
            'academic_year' => '2026 / 2027 · Intake 1',
            'price' => 199.00,
            'cert_title' => 'CAPM® · Certified Associate in Project Management',
            'bundle_title' => 'Complete PMBOK 7th Ed Study Bundle',
        ]);
    }

    public function test_staff_can_deploy_draft_course_in_one_click(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->draft()->forInstructor($staff)->create();

        $response = $this->actingAs($staff)->post(route('staff.courses.deploy', $course));

        $response->assertSessionHas('success', 'Course deployed and live in the CoPED Catalog!');
        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'status' => 'published',
        ]);
    }

    public function test_learner_cannot_access_staff_courses(): void
    {
        $learner = $this->learner();

        $response = $this->actingAs($learner)->get(route('staff.courses.index'));

        $this->assertTrue(in_array($response->getStatusCode(), [302, 403]));
    }

    public function test_course_store_auto_assigns_random_theme_color_when_omitted(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->post(route('staff.courses.store'), [
            'title' => 'Random Color Subject',
            'status' => 'draft',
            'academic_year' => '2026 / 2027',
            'billing_type' => 'free',
            'price' => 0.00,
        ]);

        $response->assertRedirect(route('staff.courses.index'));
        $course = Course::where('title', 'Random Color Subject')->first();
        $this->assertNotNull($course);
        $this->assertContains($course->category_logo, ['blue', 'emerald', 'amber', 'navy', 'rose', 'charcoal']);
    }

    public function test_course_store_accepts_new_theme_colors(): void
    {
        $staff = $this->staff();

        $response = $this->actingAs($staff)->post(route('staff.courses.store'), [
            'title' => 'Emerald Subject',
            'status' => 'draft',
            'category_logo' => 'emerald',
            'billing_type' => 'one_time',
            'price' => 120.00,
        ]);

        $response->assertRedirect(route('staff.courses.index'));
        $this->assertDatabaseHas('courses', [
            'title' => 'Emerald Subject',
            'category_logo' => 'emerald',
            'billing_type' => 'one_time',
            'price' => 120.00,
        ]);
    }

    public function test_course_show_page_hides_private_messages_between_learners(): void
    {
        $staff = $this->staff();
        $course = Course::factory()->published()->forInstructor($staff)->create();
        [$alice, $bob] = [$this->learner(), $this->learner()];
        $broadcast = CourseMessage::create(['course_id' => $course->id, 'sender_id' => $staff->id, 'body' => 'Welcome']);
        $toInstructor = CourseMessage::create(['course_id' => $course->id, 'sender_id' => $alice->id, 'recipient_id' => $staff->id, 'body' => 'Question']);
        CourseMessage::create(['course_id' => $course->id, 'sender_id' => $alice->id, 'recipient_id' => $bob->id, 'body' => 'Private']);

        $this->actingAs($staff)
            ->get(route('staff.courses.show', $course))
            ->assertInertia(fn ($page) => $page
                ->has('chatMessages', 2)
                ->where('chatMessages.0.id', $broadcast->id)
                ->where('chatMessages.1.id', $toInstructor->id)
            );
    }
}
