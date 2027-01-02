<?php

namespace App\Http\Controllers\Learner;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CoursePayment;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CoursePaymentController extends Controller
{
    private const PAYMENT_METHODS = [
        'fpx' => [
            'label' => 'FPX Online Banking',
            'description' => 'Instant transfer from Malaysian banks',
            'popular' => true,
            'providers' => [
                'maybank2u' => 'Maybank2u',
                'cimb_clicks' => 'CIMB Clicks',
                'bank_islam' => 'Bank Islam',
                'public_bank' => 'Public Bank',
                'rhb' => 'RHB',
                'hong_leong' => 'Hong Leong',
            ],
        ],
        'duitnow' => [
            'label' => 'DuitNow QR',
            'description' => 'Simulated QR payment',
            'providers' => [
                'duitnow_qr' => 'DuitNow QR Sandbox',
            ],
        ],
        'card' => [
            'label' => 'Debit / Credit Card',
            'description' => 'Visa & Mastercard',
            'providers' => [
                'sandbox_card' => 'Sandbox Card',
            ],
        ],
        'ewallet' => [
            'label' => 'e-Wallet',
            'description' => "Touch 'n Go, GrabPay, Boost",
            'providers' => [
                'touch_n_go' => "Touch 'n Go",
                'grabpay' => 'GrabPay',
                'boost' => 'Boost',
            ],
        ],
    ];

    public function create(Course $course, Request $request): Response|RedirectResponse
    {
        abort_if($course->status !== 'published' || ! $course->isCommercial(), 404);

        if ($request->user()->enrollments()->where('course_id', $course->id)->exists()) {
            return redirect()->route('learner.course.learn', $course);
        }

        if ($request->user()->hasPaidFor($course)) {
            return redirect()->route('learner.catalog.show', $course);
        }

        $course->loadMissing('instructor');

        return Inertia::render('design_v1/Learner/Payment', [
            'course' => [
                'id' => $course->id,
                'title' => $course->title,
                'price' => $course->price,
                'billingType' => $course->billing_type,
                'instructor' => $course->instructor?->name,
            ],
            'paymentMethods' => self::PAYMENT_METHODS,
        ]);
    }

    public function store(Request $request, Course $course): RedirectResponse
    {
        abort_if($course->status !== 'published' || ! $course->isCommercial(), 404);

        $method = $request->input('payment_method');
        $providerOptions = is_string($method)
            ? (self::PAYMENT_METHODS[$method]['providers'] ?? [])
            : [];

        $validated = $request->validate([
            'payment_method' => ['required', 'string', Rule::in(array_keys(self::PAYMENT_METHODS))],
            'payment_provider' => ['required', 'string', Rule::in(array_keys($providerOptions))],
        ]);

        $payment = DB::transaction(function () use ($request, $course, $validated): ?CoursePayment {
            $user = User::query()
                ->lockForUpdate()
                ->findOrFail($request->user()->id);
            $lockedCourse = Course::query()
                ->lockForUpdate()
                ->findOrFail($course->id);

            abort_if($lockedCourse->status !== 'published' || ! $lockedCourse->isCommercial(), 404);

            if ($user->enrollments()->where('course_id', $lockedCourse->id)->exists()) {
                return null;
            }

            $enrollmentKey = ['user_id' => $user->id, 'course_id' => $lockedCourse->id];

            if ($user->hasPaidFor($lockedCourse)) {
                Enrollment::createOrRestore($enrollmentKey);

                return null;
            }

            $payment = $user->coursePayments()->create([
                'course_id' => $lockedCourse->id,
                'reference' => 'CP-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
                'payment_method' => $validated['payment_method'],
                'payment_provider' => $validated['payment_provider'],
                'amount' => $lockedCourse->price,
                'status' => 'sandbox_success',
                'confirmed_at' => now(),
            ]);

            Enrollment::createOrRestore($enrollmentKey);

            return $payment;
        });

        return $payment
            ? redirect()->route('learner.payment.show', $payment)
            : redirect()->route('learner.course.learn', $course)->with('open_notes', true);
    }

    public function show(CoursePayment $payment, Request $request): Response
    {
        $payment = $request->user()
            ->coursePayments()
            ->with('course.instructor')
            ->findOrFail($payment->id);

        abort_unless($payment->status === 'sandbox_success', 404);

        $method = self::PAYMENT_METHODS[$payment->payment_method] ?? null;
        abort_unless($method, 404);

        return Inertia::render('design_v1/Learner/PaymentSuccess', [
            'payment' => [
                'reference' => $payment->reference,
                'amount' => $payment->amount,
                'paidAt' => $payment->confirmed_at->toIso8601String(),
                'learner' => $request->user()->name,
                'method' => $method['label'],
                'provider' => $method['providers'][$payment->payment_provider] ?? 'Sandbox',
                'course' => [
                    'id' => $payment->course->id,
                    'title' => $payment->course->title,
                    'instructor' => $payment->course->instructor?->name,
                    'modulesCount' => $payment->course->modules()->visible()->count(),
                ],
            ],
        ]);
    }
}
