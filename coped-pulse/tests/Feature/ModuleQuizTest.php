<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModuleQuizTest extends TestCase
{
    use RefreshDatabase;

    public function test_instructor_can_create_several_quizzes_in_one_module(): void
    {
        $staff = User::factory()->staff()->create();
        $course = Course::factory()->create(['instructor_id' => $staff->id]);
        $module = $course->modules()->create(['order' => 1, 'title' => 'Module 1', 'description' => '', 'content_type' => 'link']);

        $this->actingAs($staff)->post(route('staff.courses.modules.quizzes.store', [$course, $module]))->assertRedirect();

        $this->actingAs($staff)->post(route('staff.courses.assessments.store', $course), [
            'module_id' => $module->id,
            'module_quiz_id' => $module->quizzes()->first()->id,
            'question' => 'Q?',
            'option_a' => 'A',
            'option_b' => 'B',
            'correct_option' => 'a',
        ]);

        $this->actingAs($staff)->post(route('staff.courses.modules.quizzes.store', [$course, $module]))->assertRedirect();

        $this->assertSame(2, $module->quizzes()->count());
    }

    public function test_question_is_saved_into_the_chosen_quiz_and_quiz_can_be_renamed_and_deleted(): void
    {
        $staff = User::factory()->staff()->create();
        $course = Course::factory()->create(['instructor_id' => $staff->id]);
        $module = $course->modules()->create(['order' => 1, 'title' => 'Module 1', 'description' => '', 'content_type' => 'link']);
        $quiz = $module->quizzes()->create(['order' => 1]);

        $this->actingAs($staff)->post(route('staff.courses.assessments.store', $course), [
            'module_id' => $module->id,
            'module_quiz_id' => $quiz->id,
            'question' => 'Q?',
            'option_a' => 'A',
            'option_b' => 'B',
            'correct_option' => 'a',
        ])->assertSessionHasNoErrors();

        $this->assertSame(1, $quiz->assessments()->count());

        $this->actingAs($staff)->put(route('staff.courses.modules.quizzes.update', [$course, $module, $quiz]), ['title' => 'Warm-up'])->assertRedirect();
        $this->assertSame('Warm-up', $quiz->fresh()->title);

        $this->actingAs($staff)->delete(route('staff.courses.modules.quizzes.destroy', [$course, $module, $quiz]))->assertRedirect();
        $this->assertDatabaseMissing('module_quizzes', ['id' => $quiz->id]);
        $this->assertSame(0, $course->assessments()->count());
    }

    public function test_clicking_new_quiz_twice_reuses_the_empty_quiz_and_stale_empty_quizzes_are_pruned(): void
    {
        $staff = User::factory()->staff()->create();
        $course = Course::factory()->create(['instructor_id' => $staff->id]);
        $module = $course->modules()->create(['order' => 1, 'title' => 'Module 1', 'description' => '', 'content_type' => 'link']);

        $this->actingAs($staff)->post(route('staff.courses.modules.quizzes.store', [$course, $module]));
        $this->actingAs($staff)->post(route('staff.courses.modules.quizzes.store', [$course, $module]));
        $this->assertSame(1, $module->quizzes()->count());

        $this->actingAs($staff)->get(route('staff.courses.modules.edit', [$course, $module]).'?tab=quizzes')->assertOk();
        $this->assertSame(0, $module->quizzes()->count());
    }
}
