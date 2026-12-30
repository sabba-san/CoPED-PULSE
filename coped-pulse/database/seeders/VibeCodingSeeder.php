<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;

class VibeCodingSeeder extends Seeder
{
    public function run(): void
    {
        $instructor = User::where('email', 'instruct@gmail.com')->first()
            ?? User::where('role', 'staff')->first()
            ?? User::first();

        if (! $instructor) {
            return;
        }

        $course = Course::updateOrCreate(
            ['title' => 'Vibe Coding'],
            [
                'description' => 'Learn to build software by describing what you want to AI coding assistants.',
                'instructor_id' => $instructor->id,
                'status' => 'published',
                'category_logo' => 'emerald',
                'billing_type' => 'subscription',
                'price' => 100.00,
                'free_modules' => 3,
            ],
        );

        if ($course->modules()->exists()) {
            return;
        }

        $titles = [
            'Module 1: What is Vibe Coding?',
            'Module 2: Prompting AI to Build Features',
            'Module 3: Setting Up Your Tools',
            'Module 4: Building and Iterating a Real App',
            'Module 5: Testing, Debugging and Shipping',
        ];

        foreach ($titles as $index => $title) {
            $course->modules()->create([
                'order' => $index + 1,
                'title' => $title,
                'description' => '',
                'content_type' => 'link',
            ]);
        }
    }
}
