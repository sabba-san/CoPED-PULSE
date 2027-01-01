<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Lesson;
use App\Models\LessonMaterial;
use App\Models\Module;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VideoCheckpointTest extends TestCase
{
    use RefreshDatabase;

    private User $staff;

    private Course $course;

    private Module $module;

    private Lesson $lesson;

    private LessonMaterial $material;

    protected function setUp(): void
    {
        parent::setUp();

        $this->staff = User::factory()->create(['role' => 'staff']);
        $this->course = Course::factory()->published()->forInstructor($this->staff)->create();
        $this->module = $this->course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $this->lesson = $this->module->lessons()->create([
            'title' => 'Fractions',
            'content_type' => 'video',
            'content_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            'order' => 1,
        ]);
        $this->material = $this->lesson->materials()->create([
            'title' => 'Extra video',
            'content_type' => 'link',
            'content_url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            'order' => 1,
        ]);
    }

    /**
     * @return array<string, string|int>
     */
    private function checkpoint(int $time, string $question = 'What is 1/2 + 1/2?'): array
    {
        return [
            'time' => $time,
            'question' => $question,
            'option_a' => '1',
            'option_b' => '2',
            'option_c' => '',
            'option_d' => null,
            'correct_option' => 'a',
        ];
    }

    private function lessonUrl(): string
    {
        return route('staff.courses.modules.lessons.checkpoints.update', [$this->course, $this->module, $this->lesson]);
    }

    private function materialUrl(): string
    {
        return route('staff.courses.modules.lessons.materials.checkpoints.update', [$this->course, $this->module, $this->lesson, $this->material]);
    }

    public function test_instructor_can_save_checkpoints_in_time_order(): void
    {
        $this->actingAs($this->staff)
            ->put($this->lessonUrl(), ['checkpoints' => [$this->checkpoint(90, 'Later'), $this->checkpoint(30, 'Sooner')]])
            ->assertRedirect();

        $saved = $this->lesson->fresh()->checkpoints;

        $this->assertSame([30, 90], array_column($saved, 'time'));
        $this->assertSame('Sooner', $saved[0]['question']);
        $this->assertNull($saved[0]['option_c']);
    }

    public function test_instructor_can_save_checkpoints_on_an_extra_material(): void
    {
        $this->actingAs($this->staff)
            ->put($this->materialUrl(), ['checkpoints' => [$this->checkpoint(45)]])
            ->assertRedirect();

        $this->assertCount(1, $this->material->fresh()->checkpoints);
        $this->assertNull($this->lesson->fresh()->checkpoints);
    }

    public function test_saving_an_empty_list_removes_the_checkpoints(): void
    {
        $this->lesson->update(['checkpoints' => [$this->checkpoint(30)]]);

        $this->actingAs($this->staff)
            ->put($this->lessonUrl(), ['checkpoints' => []])
            ->assertRedirect();

        $this->assertNull($this->lesson->fresh()->checkpoints);
    }

    public function test_invalid_checkpoints_are_rejected(): void
    {
        $missingQuestion = $this->checkpoint(30, '');
        $badAnswer = array_merge($this->checkpoint(30), ['correct_option' => 'c']);

        $this->actingAs($this->staff)
            ->putJson($this->lessonUrl(), ['checkpoints' => [$missingQuestion]])
            ->assertJsonValidationErrors('checkpoints.0.question');

        $this->actingAs($this->staff)
            ->putJson($this->lessonUrl(), ['checkpoints' => [$badAnswer]])
            ->assertUnprocessable();

        $this->assertNull($this->lesson->fresh()->checkpoints);
    }

    public function test_another_instructor_cannot_edit_checkpoints(): void
    {
        $stranger = User::factory()->create(['role' => 'staff']);

        $this->actingAs($stranger)
            ->put($this->lessonUrl(), ['checkpoints' => [$this->checkpoint(30)]])
            ->assertForbidden();

        $this->assertNull($this->lesson->fresh()->checkpoints);
    }

    public function test_material_must_belong_to_the_lesson(): void
    {
        $otherLesson = $this->module->lessons()->create(['title' => 'Other', 'order' => 2]);
        $url = route('staff.courses.modules.lessons.materials.checkpoints.update', [$this->course, $this->module, $otherLesson, $this->material]);

        $this->actingAs($this->staff)
            ->put($url, ['checkpoints' => [$this->checkpoint(30)]])
            ->assertNotFound();
    }

    public function test_checkpoints_can_be_set_when_adding_a_video_subtopic(): void
    {
        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.lessons.store', [$this->course, $this->module]), [
                'title' => 'New video',
                'content_type' => 'link',
                'content_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'checkpoints' => [$this->checkpoint(75), $this->checkpoint(20, 'First')],
            ])
            ->assertRedirect();

        $lesson = $this->module->lessons()->where('title', 'New video')->firstOrFail();

        $this->assertSame([20, 75], array_column($lesson->checkpoints, 'time'));
    }

    public function test_a_new_subtopic_without_checkpoints_is_unchanged(): void
    {
        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.lessons.store', [$this->course, $this->module]), [
                'title' => 'Plain video',
                'content_type' => 'link',
                'content_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            ])
            ->assertRedirect();

        $this->assertNull($this->module->lessons()->where('title', 'Plain video')->firstOrFail()->checkpoints);
    }

    public function test_invalid_checkpoints_stop_a_new_subtopic_being_added(): void
    {
        $this->actingAs($this->staff)
            ->postJson(route('staff.courses.modules.lessons.store', [$this->course, $this->module]), [
                'title' => 'Broken video',
                'content_type' => 'link',
                'content_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'checkpoints' => [$this->checkpoint(30, '')],
            ])
            ->assertJsonValidationErrors('checkpoints.0.question');

        $this->assertDatabaseMissing('lessons', ['title' => 'Broken video']);
    }
}
