<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\CourseDate;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CourseDate>
 */
class CourseDateFactory extends Factory
{
    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'title' => fake()->sentence(3),
            'description' => fake()->sentence(),
            'due_on' => fake()->dateTimeBetween('+1 day', '+2 months')->format('Y-m-d'),
        ];
    }
}
