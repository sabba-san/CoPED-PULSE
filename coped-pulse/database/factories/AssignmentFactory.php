<?php

namespace Database\Factories;

use App\Models\Assignment;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Assignment>
 */
class AssignmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'lesson_id' => Lesson::factory(),
            'instructions' => fake()->sentence(),
            'opens_at' => null,
            'due_at' => null,
            'allow_late' => false,
            'allowed_types' => ['pdf', 'word'],
            'max_files' => 1,
            'max_grade' => 100,
            'require_declaration' => true,
        ];
    }
}
