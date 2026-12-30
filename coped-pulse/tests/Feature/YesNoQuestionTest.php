<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class YesNoQuestionTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'question' => 'Can AI-generated code contain errors?',
            'option_a' => 'Yes',
            'option_b' => 'No',
            'correct_option' => 'a',
        ], $overrides);
    }

    public function test_instructor_can_save_a_two_option_question(): void
    {
        $staff = User::factory()->staff()->create();
        $course = Course::factory()->create(['instructor_id' => $staff->id]);

        $this->actingAs($staff)
            ->post(route('staff.courses.assessments.store', $course), $this->payload())
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('assessments', [
            'course_id' => $course->id,
            'option_c' => null,
            'option_d' => null,
            'correct_option' => 'a',
        ]);
    }

    public function test_correct_answer_cannot_be_an_empty_option(): void
    {
        $staff = User::factory()->staff()->create();
        $course = Course::factory()->create(['instructor_id' => $staff->id]);

        $this->actingAs($staff)
            ->post(route('staff.courses.assessments.store', $course), $this->payload(['correct_option' => 'c']))
            ->assertSessionHasErrors('correct_option');
    }
}
