<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseDate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
}
