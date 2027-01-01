<?php

namespace Tests\Feature;

use App\Models\Assessment;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Database\Seeders\VibeCodingCourseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VibeCodingCourseSeederTest extends TestCase
{
    use RefreshDatabase;

    private function seedCourse(): Course
    {
        User::factory()->create(['email' => 'instruct@gmail.com', 'role' => 'staff']);
        $this->seed(VibeCodingCourseSeeder::class);

        return Course::query()->sole();
    }

    public function test_seeder_creates_the_whole_course_and_can_run_twice(): void
    {
        $course = $this->seedCourse();
        $lessonIds = Lesson::orderBy('id')->pluck('id')->all();

        $this->seed(VibeCodingCourseSeeder::class);

        $this->assertSame(1, Course::count());
        $this->assertSame(4, $course->modules()->count());
        $this->assertSame($lessonIds, Lesson::orderBy('id')->pluck('id')->all());
        $this->assertCount(23, $lessonIds);
        $this->assertSame(20, Assessment::whereNotNull('module_id')->count());
        $this->assertSame(2, Assessment::whereNull('module_id')->count());
        $this->assertSame(7, Lesson::where('content_url', 'like', '%start=%&end=%')->count());
        $this->assertSame(0, Lesson::where('content', 'like', '%[CHECK]%')->count());
        $this->assertSame(0, Lesson::whereNull('content')->count());
    }

    public function test_learner_can_finish_every_module_but_the_final_and_certificate_stay_closed(): void
    {
        $course = $this->seedCourse();
        $learner = User::factory()->create(['role' => 'learner']);

        $this->actingAs($learner)
            ->post(route('learner.catalog.enroll', $course))
            ->assertRedirect(route('learner.course.learn', $course));

        foreach ($course->modules as $module) {
            $this->post(route('learner.course.module.complete', [$course, $module]));
        }
        $answers = $course->assessments()->whereNull('module_id')->pluck('correct_option', 'id')->all();

        $this->post(route('learner.course.assess', $course), ['answers' => $answers])
            ->assertSessionHas('error', 'This is a test version. The Final Assessment and certificate open after testing.');
        $this->get(route('learner.course.certificate', $course))
            ->assertRedirect(route('learner.course.learn', $course->id));

        $enrollment = $learner->enrollments()->sole();
        $this->assertEquals(80, $enrollment->progress);
        $this->assertFalse($enrollment->isCompleted());
    }
}
