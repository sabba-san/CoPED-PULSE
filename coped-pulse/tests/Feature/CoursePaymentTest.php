<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CoursePayment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CoursePaymentTest extends TestCase
{
    use RefreshDatabase;

    private function learner(): User
    {
        return User::factory()->create(['role' => 'learner']);
    }

    private function paidCourse(): Course
    {
        $staff = User::factory()->create(['role' => 'staff']);

        return Course::factory()->published()->forInstructor($staff)->create([
            'billing_type' => 'one_time',
            'price' => 150,
        ]);
    }

    public static function validPaymentMethods(): array
    {
        return [
            'FPX online banking' => ['fpx', 'maybank2u'],
            'DuitNow QR' => ['duitnow', 'duitnow_qr'],
            'debit or credit card' => ['card', 'sandbox_card'],
            'e-Wallet' => ['ewallet', 'touch_n_go'],
        ];
    }

    public function test_learner_can_open_sandbox_checkout_for_a_published_paid_course(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();

        $this->actingAs($learner)
            ->get(route('learner.payment.create', $course))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('design_v1/Learner/Payment')
                ->where('course.id', $course->id)
                ->where('course.price', '150.00')
                ->has('paymentMethods.fpx.providers.maybank2u')
                ->has('paymentMethods.duitnow.providers.duitnow_qr')
                ->has('paymentMethods.card.providers.sandbox_card')
                ->has('paymentMethods.ewallet.providers.touch_n_go')
            );
    }

    #[DataProvider('validPaymentMethods')]
    public function test_sandbox_payment_records_selected_method_and_enrolls_at_server_course_price(
        string $method,
        string $provider
    ): void {
        $learner = $this->learner();
        $course = $this->paidCourse();

        $response = $this->actingAs($learner)->post(route('learner.payment.store', $course), [
            'payment_method' => $method,
            'payment_provider' => $provider,
            'amount' => '0.01',
            'card_number' => '4242 4242 4242 4242',
            'cvv' => '123',
        ]);
        $payment = CoursePayment::query()->sole();

        $response->assertRedirect(route('learner.course.learn', $course))
            ->assertSessionHas('open_notes', true)
            ->assertSessionHas('success', fn (string $message): bool => str_contains($message, $payment->reference));
        $this->assertDatabaseHas('course_payments', [
            'id' => $payment->id,
            'user_id' => $learner->id,
            'course_id' => $course->id,
            'payment_method' => $method,
            'payment_provider' => $provider,
            'amount' => '150.00',
            'status' => 'sandbox_success',
        ]);
        $this->assertDatabaseHas('enrollments', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
        ]);
        $this->assertArrayNotHasKey('card_number', $payment->getAttributes());
        $this->assertArrayNotHasKey('cvv', $payment->getAttributes());
    }

    public function test_invalid_provider_does_not_create_payment_or_enrollment(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();

        $this->actingAs($learner)
            ->post(route('learner.payment.store', $course), [
                'payment_method' => 'fpx',
                'payment_provider' => 'grabpay',
            ])
            ->assertSessionHasErrors(['payment_provider']);

        $this->assertDatabaseCount('course_payments', 0);
        $this->assertDatabaseMissing('enrollments', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
        ]);
    }

    public function test_non_string_payment_method_is_rejected_without_writing(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();

        $this->actingAs($learner)
            ->post(route('learner.payment.store', $course), [
                'payment_method' => ['fpx'],
                'payment_provider' => 'maybank2u',
            ])
            ->assertSessionHasErrors(['payment_method']);

        $this->assertDatabaseCount('course_payments', 0);
        $this->assertDatabaseCount('enrollments', 0);
    }

    public function test_existing_paid_course_enrollment_does_not_create_another_payment(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $this->actingAs($learner)
            ->post(route('learner.payment.store', $course), [
                'payment_method' => 'fpx',
                'payment_provider' => 'maybank2u',
            ])
            ->assertRedirect(route('learner.course.learn', $course));

        $this->assertDatabaseCount('course_payments', 0);
        $this->assertDatabaseCount('enrollments', 1);
    }

    public function test_paid_course_cannot_be_enrolled_without_using_sandbox_checkout(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();

        $this->actingAs($learner)
            ->post(route('learner.catalog.enroll', $course), ['redirect_to_learn' => true])
            ->assertRedirect(route('learner.payment.create', $course));

        $this->assertDatabaseMissing('enrollments', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
        ]);
        $this->assertDatabaseCount('course_payments', 0);
    }

    public function test_learner_cannot_view_another_learners_payment_receipt(): void
    {
        $learner = $this->learner();
        $otherLearner = $this->learner();
        $course = $this->paidCourse();
        $payment = CoursePayment::query()->create([
            'user_id' => $otherLearner->id,
            'course_id' => $course->id,
            'reference' => 'CP-2026-OTHER123',
            'payment_method' => 'fpx',
            'payment_provider' => 'maybank2u',
            'amount' => '150.00',
            'status' => 'sandbox_success',
            'confirmed_at' => now(),
        ]);

        $this->actingAs($learner)
            ->get(route('learner.payment.show', $payment))
            ->assertNotFound();
    }

    public function test_staff_cannot_use_learner_sandbox_checkout(): void
    {
        $staff = User::factory()->create(['role' => 'staff']);
        $course = $this->paidCourse();

        $this->actingAs($staff)
            ->get(route('learner.payment.create', $course))
            ->assertForbidden();
    }

    public function test_learner_who_already_paid_is_never_charged_again(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();
        $payment = ['payment_method' => 'fpx', 'payment_provider' => 'maybank2u'];

        $this->actingAs($learner)->post(route('learner.payment.store', $course), $payment);
        $learner->enrollments()->sole()->delete();

        $this->get(route('learner.payment.create', $course))
            ->assertRedirect(route('learner.catalog.show', $course));
        $this->post(route('learner.payment.store', $course), $payment)
            ->assertRedirect(route('learner.course.learn', $course));

        $this->assertSame(1, $learner->coursePayments()->count());
        $this->assertTrue($learner->enrollments()->where('course_id', $course->id)->exists());
    }

    public function test_learner_who_left_unpaid_gets_the_same_enrollment_back_after_paying(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id, 'progress' => 25]);
        $enrollment->delete();

        $this->actingAs($learner)
            ->post(route('learner.payment.store', $course), ['payment_method' => 'fpx', 'payment_provider' => 'maybank2u'])
            ->assertRedirect(route('learner.course.learn', $course));

        $this->assertSame($enrollment->id, $learner->enrollments()->sole()->id);
    }
}
