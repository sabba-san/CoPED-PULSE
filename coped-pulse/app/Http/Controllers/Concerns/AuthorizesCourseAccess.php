<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;

trait AuthorizesCourseAccess
{
    /**
     * Allow the course's staff and enrolled learners; abort otherwise.
     */
    protected function authorizeCourseAccess(?User $user, Course $course, string $message = 'Unauthorized access to this course.'): void
    {
        if (! $user) {
            abort(401);
        }

        if ($this->canModerateCourse($user, $course)) {
            return;
        }

        if ($user->isLearner()
            && Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->exists()) {
            return;
        }

        abort(403, $message);
    }

    /**
     * Whether the user is staff of this course (coordinator, platform staff, owner or same organization).
     */
    protected function canModerateCourse(User $user, Course $course): bool
    {
        if ($user->isCoordinator() || $user->isPlatformStaff()) {
            return true;
        }

        if ($course->instructor_id === $user->id) {
            return true;
        }

        return $user->isStaff()
            && $course->organization_id
            && $course->organization_id === $user->organization_id;
    }
}
