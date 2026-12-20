<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\CourseMessage;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CourseChatController extends Controller
{
    /**
     * Only coordinators, the course's own instructor and its enrolled
     * learners take part in a course chat.
     */
    protected function isCourseParticipant(User $user, Course $course): bool
    {
        if ($user->isCoordinator() || $course->instructor_id === $user->id) {
            return true;
        }

        return $user->isLearner()
            && Enrollment::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->exists();
    }

    /**
     * Authorize user access to the course chat.
     */
    protected function authorizeCourseAccess(?User $user, Course $course): void
    {
        if (! $user) {
            abort(401);
        }

        if (! $this->isCourseParticipant($user, $course)) {
            abort(403, 'Unauthorized access to course chat.');
        }
    }

    /**
     * List chat messages for the course.
     */
    public function index(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course);

        $query = CourseMessage::where('course_id', $course->id);

        if ($user->isLearner()) {
            $enrollment = Enrollment::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->first();
            $enrollmentDate = $enrollment?->created_at ?? $enrollment?->enrolled_at;

            // Strict Nested Eloquent Scoping for Learner Message Privacy & Post-Enrollment Gate
            $query->where(function ($q) use ($user, $enrollmentDate) {
                $q->where(function ($sub) use ($enrollmentDate) {
                    $sub->whereNull('recipient_id');
                    if ($enrollmentDate) {
                        $sub->where('created_at', '>=', $enrollmentDate);
                    }
                })
                    ->orWhere('sender_id', $user->id)
                    ->orWhere('recipient_id', $user->id);
            });
        } else {
            $query->visibleToStaff([$course->instructor_id, $user->id]);
        }

        $messages = $query->with(['sender:id,name,email,role,phone', 'recipient:id,name,email,role,phone'])
            ->orderBy('created_at', 'asc')
            ->limit(200)
            ->get();

        return response()->json($messages);
    }

    /**
     * Send a new message in the course chat.
     */
    public function store(Request $request, Course $course): JsonResponse|RedirectResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
            'recipient_id' => ['nullable', 'exists:users,id'],
        ]);

        if (! empty($validated['recipient_id'])) {
            $recipient = User::findOrFail($validated['recipient_id']);

            if (! $this->isCourseParticipant($recipient, $course)) {
                throw ValidationException::withMessages([
                    'recipient_id' => 'The recipient is not part of this course.',
                ]);
            }
        }

        $message = CourseMessage::create([
            'course_id' => $course->id,
            'sender_id' => $user->id,
            'recipient_id' => $validated['recipient_id'] ?? null,
            'body' => $validated['body'],
        ]);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json(
                $message->load(['sender:id,name,email,role,phone', 'recipient:id,name,email,role,phone']),
                201
            );
        }

        return back()->with('success', 'Message sent.');
    }

    /**
     * Mark unread messages in the course chat as read.
     */
    public function markRead(Request $request, Course $course): JsonResponse|RedirectResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course);

        $query = CourseMessage::where('course_id', $course->id)
            ->whereNull('read_at')
            ->where('sender_id', '!=', $user->id);

        if ($user->isLearner()) {
            $enrollment = Enrollment::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->first();
            $enrollmentDate = $enrollment?->created_at ?? $enrollment?->enrolled_at;

            $query->where(function ($q) use ($user, $enrollmentDate) {
                $q->where(function ($sub) use ($enrollmentDate) {
                    $sub->whereNull('recipient_id');
                    if ($enrollmentDate) {
                        $sub->where('created_at', '>=', $enrollmentDate);
                    }
                })
                    ->orWhere('recipient_id', $user->id);
            });
        } else {
            $query->where(function ($q) use ($user) {
                $q->whereNull('recipient_id')
                    ->orWhere('recipient_id', $user->id);
            });
        }

        $query->update(['read_at' => now()]);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['status' => 'ok']);
        }

        return back();
    }
}
