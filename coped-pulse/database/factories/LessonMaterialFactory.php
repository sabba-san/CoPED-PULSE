<?php

namespace Database\Factories;

use App\Models\LessonMaterial;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LessonMaterial>
 */
class LessonMaterialFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->words(3, true),
            'content_type' => 'link',
            'content_url' => 'https://www.youtube.com/watch?v=n0FZhQ_GkKw',
            'order' => 1,
        ];
    }
}
