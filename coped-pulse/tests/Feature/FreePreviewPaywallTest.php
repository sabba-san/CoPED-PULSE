<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FreePreviewPaywallTest extends TestCase
{
    use RefreshDatabase;

    private function makeCourse(): Course
    {
        $course = Course::factory()->create([
            'status' => 'published',
            'billing_type' => 'subscription',
            'price' => 100,
            'free_modules' => 3,
        ]);

        foreach (range(1, 5) as $order) {
            $course->modules()->create([
                'order' => $order,
                'title' => "Module {$order}",
                'description' => '',
                'content_type' => 'link',
            ]);
        }

        return $course;
    }

    public function test_learner_can_start_free_preview_and_only_first_three_modules_open(): void
    {
        $course = $this->makeCourse();
        $learner = User::factory()->learner()->create();

        $this->actingAs($learner)->post(route('learner.catalog.enroll', $course))->assertRedirect();

        $enrollment = Enrollment::where('user_id', $learner->id)->firstOrFail();
        $this->assertFalse($enrollment->has_full_access);

        $modules = $course->modules()->orderBy('order')->get();
        $this->actingAs($learner)->get(route('learner.course.module.learn', [$course, $modules[2]]))->assertOk();
        $this->actingAs($learner)->get(route('learner.course.module.learn', [$course, $modules[3]]))
            ->assertRedirect(route('learner.payment.create', $course));
    }

    public function test_payment_upgrades_preview_enrollment_to_full_access(): void
    {
        $course = $this->makeCourse();
        $learner = User::factory()->learner()->create();
        $learner->enrollments()->create(['course_id' => $course->id, 'has_full_access' => false]);

        $this->actingAs($learner)->post(route('learner.payment.store', $course), [
            'payment_method' => 'duitnow',
            'payment_provider' => 'duitnow_qr',
        ])->assertRedirect();

        $this->assertTrue($learner->enrollments()->firstOrFail()->has_full_access);
        $this->assertSame(1, $learner->enrollments()->count());

        $lastModule = $course->modules()->orderByDesc('order')->first();
        $this->actingAs($learner)->get(route('learner.course.module.learn', [$course, $lastModule]))->assertOk();
    }
}
