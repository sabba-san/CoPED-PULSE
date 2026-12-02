<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Database\Seeders\ExampleCourseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleCourseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_three_published_courses_with_expected_prices_and_reuses_them(): void
    {
        User::factory()->staff()->create(['email' => 'instructor@coped.org']);

        $this->seed(ExampleCourseSeeder::class);
        $this->seed(ExampleCourseSeeder::class);

        $this->assertSame(3, Course::whereIn('title', [
            'Data Analytics Essentials for Professionals',
            'Workplace Communication Essentials',
            'Digital Safety and Cybersecurity Basics',
        ])->count());

        $paidCourse = Course::where('title', 'Data Analytics Essentials for Professionals')->firstOrFail();
        $this->assertSame('published', $paidCourse->status);
        $this->assertSame('one_time', $paidCourse->billing_type);
        $this->assertSame('250.00', $paidCourse->price);
        $this->assertSame(2, $paidCourse->modules()->count());
        $this->assertSame(2, $paidCourse->modules()->withCount('lessons')->get()->sum('lessons_count'));

        $this->assertDatabaseHas('courses', [
            'title' => 'Workplace Communication Essentials',
            'billing_type' => 'free',
            'price' => 0,
            'status' => 'published',
        ]);
        $this->assertDatabaseHas('courses', [
            'title' => 'Digital Safety and Cybersecurity Basics',
            'billing_type' => 'free',
            'price' => 0,
            'status' => 'published',
        ]);
    }
}
