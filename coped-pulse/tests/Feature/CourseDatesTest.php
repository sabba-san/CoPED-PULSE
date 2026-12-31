<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseDate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CourseDatesTest extends TestCase
{
    use RefreshDatabase;

    public function test_instructor_can_add_edit_and_remove_a_date(): void
    {
        $staff = User::factory()->staff()->create();
        $course = Course::factory()->create(['instructor_id' => $staff->id]);

        $this->actingAs($staff)->post(route('staff.courses.dates.store', $course), [
            'title' => 'Final project',
            'due_on' => '2027-01-15',
        ])->assertSessionHasNoErrors();

        $date = $course->dates()->firstOrFail();
        $this->assertSame('Final project', $date->title);

        $this->actingAs($staff)->put(route('staff.courses.dates.update', [$course, $date]), [
            'title' => 'Final project v2',
            'description' => 'Upload a zip',
            'due_on' => '2027-01-20',
        ])->assertSessionHasNoErrors();
        $this->assertSame('Final project v2', $date->fresh()->title);

        $this->actingAs($staff)->delete(route('staff.courses.dates.destroy', [$course, $date]));
        $this->assertSame(0, $course->dates()->count());
    }

    public function test_date_requires_title_and_valid_date_and_other_instructors_are_blocked(): void
    {
        $owner = User::factory()->staff()->create();
        $other = User::factory()->staff()->create();
        $course = Course::factory()->create(['instructor_id' => $owner->id]);

        $this->actingAs($owner)->post(route('staff.courses.dates.store', $course), ['title' => '', 'due_on' => 'not-a-date'])
            ->assertSessionHasErrors(['title', 'due_on']);

        $this->actingAs($other)->post(route('staff.courses.dates.store', $course), ['title' => 'X', 'due_on' => '2027-01-01'])
            ->assertForbidden();

        $this->assertSame(0, CourseDate::count());
    }

    public function test_a_date_cannot_be_changed_by_another_instructor_or_through_another_course(): void
    {
        $owner = User::factory()->staff()->create();
        $other = User::factory()->staff()->create();
        $date = CourseDate::factory()->create([
            'course_id' => Course::factory()->create(['instructor_id' => $owner->id])->id,
            'title' => 'Final project',
        ]);
        $othersCourse = Course::factory()->create(['instructor_id' => $other->id]);
        $change = ['title' => 'Changed', 'due_on' => '2027-01-20'];

        $this->actingAs($other)->put(route('staff.courses.dates.update', [$date->course_id, $date]), $change)->assertForbidden();
        $this->actingAs($other)->delete(route('staff.courses.dates.destroy', [$date->course_id, $date]))->assertForbidden();
        $this->actingAs($other)->put(route('staff.courses.dates.update', [$othersCourse, $date]), $change)->assertNotFound();
        $this->actingAs($other)->delete(route('staff.courses.dates.destroy', [$othersCourse, $date]))->assertNotFound();

        $this->assertSame('Final project', $date->fresh()->title);
    }

    public function test_an_enrolled_learner_gets_the_dates_in_date_order(): void
    {
        $learner = User::factory()->learner()->create();
        $course = Course::factory()->create(['status' => 'published']);
        $learner->enrollments()->create(['course_id' => $course->id]);
        CourseDate::factory()->for($course)->create(['title' => 'Later', 'due_on' => '2027-02-01']);
        CourseDate::factory()->for($course)->create(['title' => 'Sooner', 'due_on' => '2027-01-15']);
        CourseDate::factory()->create(['title' => 'Another course']);

        $this->actingAs($learner)->get(route('learner.course.learn', $course))
            ->assertInertia(fn (Assert $page) => $page
                ->has('courseDates', 2)
                ->where('courseDates.0.title', 'Sooner')
                ->where('courseDates.0.due_on', '2027-01-15')
                ->where('courseDates.1.title', 'Later'));
    }
}
