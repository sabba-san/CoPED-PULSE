<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\ForumPost;
use App\Models\Lesson;
use App\Models\Module;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ForumPost>
 */
class ForumPostFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'user_id' => User::factory(),
            'parent_id' => null,
            'body' => fake()->sentence(),
        ];
    }

    /**
     * Place the post in a forum chapter, or in a forum subtopic when a lesson is given.
     */
    public function inForum(Module $module, ?Lesson $lesson = null): static
    {
        return $this->state(fn (array $attributes) => [
            'course_id' => $module->course_id,
            'module_id' => $module->id,
            'lesson_id' => $lesson?->id,
        ]);
    }
}
