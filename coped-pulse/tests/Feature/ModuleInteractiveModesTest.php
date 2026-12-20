<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModuleInteractiveModesTest extends TestCase
{
    use RefreshDatabase;

    private function setUpModule(): array
    {
        $staff = User::factory()->create(['role' => 'staff']);
        $course = Course::factory()->published()->forInstructor($staff)->create();
        $module = $course->modules()->create(['title' => 'Unit 1', 'order' => 1]);

        return [$staff, $course, $module];
    }

    public function test_instructor_can_choose_interactive_activities(): void
    {
        [$staff, $course, $module] = $this->setUpModule();

        $this->actingAs($staff)
            ->put(route('staff.courses.modules.update', [$course, $module]), [
                'interactive_modes' => ['money-clock', 'fraction-grid'],
            ])
            ->assertRedirect();

        $this->assertSame(['money-clock', 'fraction-grid'], $module->fresh()->interactive_modes);
    }

    public function test_instructor_can_disable_and_reset_interactive_activities(): void
    {
        [$staff, $course, $module] = $this->setUpModule();
        $url = route('staff.courses.modules.update', [$course, $module]);

        $this->actingAs($staff)->put($url, ['interactive_modes' => []])->assertRedirect();
        $this->assertSame([], $module->fresh()->interactive_modes);

        $this->actingAs($staff)->put($url, ['interactive_modes' => null])->assertRedirect();
        $this->assertNull($module->fresh()->interactive_modes);
    }

    public function test_unknown_activity_is_rejected(): void
    {
        [$staff, $course, $module] = $this->setUpModule();

        $this->actingAs($staff)
            ->put(route('staff.courses.modules.update', [$course, $module]), [
                'interactive_modes' => ['not-a-real-mode'],
            ])
            ->assertSessionHasErrors('interactive_modes.0');

        $this->assertNull($module->fresh()->interactive_modes);
    }

    public function test_updating_other_fields_leaves_interactive_modes_untouched(): void
    {
        [$staff, $course, $module] = $this->setUpModule();
        $module->update(['interactive_modes' => ['place-value']]);

        $this->actingAs($staff)
            ->put(route('staff.courses.modules.update', [$course, $module]), ['title' => 'Renamed'])
            ->assertRedirect();

        $this->assertSame(['place-value'], $module->fresh()->interactive_modes);
    }
}
