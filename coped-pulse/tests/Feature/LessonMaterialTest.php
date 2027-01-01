<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Lesson;
use App\Models\LessonMaterial;
use App\Models\Module;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LessonMaterialTest extends TestCase
{
    use RefreshDatabase;

    private User $staff;

    private Course $course;

    private Module $module;

    private Lesson $lesson;

    protected function setUp(): void
    {
        parent::setUp();

        $this->staff = User::factory()->create(['role' => 'staff']);
        $this->course = Course::factory()->published()->forInstructor($this->staff)->create();
        $this->module = $this->course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        $this->lesson = $this->module->lessons()->create([
            'title' => 'Subtopik 1.1',
            'content_type' => 'link',
            'content_url' => 'https://www.youtube.com/watch?v=n0FZhQ_GkKw',
            'order' => 1,
        ]);
    }

    private function storeUrl(): string
    {
        return route('staff.courses.modules.lessons.materials.store', [$this->course, $this->module, $this->lesson]);
    }

    public function test_instructor_can_add_a_link_and_a_pdf_to_one_subtopic(): void
    {
        Storage::fake('public');

        $this->actingAs($this->staff)
            ->post($this->storeUrl(), ['content_url' => 'https://vimeo.com/12345'])
            ->assertRedirect();

        $this->actingAs($this->staff)
            ->post($this->storeUrl(), [
                'title' => 'Worksheet',
                'file' => UploadedFile::fake()->create('worksheet.pdf', 100, 'application/pdf'),
            ])
            ->assertRedirect();

        $materials = $this->lesson->materials()->get();

        $this->assertCount(2, $materials);
        $this->assertSame('link', $materials[0]->content_type);
        $this->assertSame('pdf', $materials[1]->content_type);
        $this->assertSame(2, $materials[1]->order);
    }

    public function test_a_dropped_file_of_the_wrong_type_is_refused(): void
    {
        Storage::fake('public');
        $page = UploadedFile::fake()->createWithContent('page.html', '<script>alert(1)</script>');

        $this->actingAs($this->staff)
            ->post($this->storeUrl(), ['file' => $page])
            ->assertSessionHasErrors('file');

        $material = $this->lesson->materials()->create(['content_type' => 'link', 'content_url' => 'https://vimeo.com/1', 'order' => 1]);
        $this->post(
            route('staff.courses.modules.lessons.materials.update', [$this->course, $this->module, $this->lesson, $material]),
            ['_method' => 'put', 'file' => $page]
        )->assertSessionHasErrors('file');

        $this->assertSame('https://vimeo.com/1', $material->fresh()->content_url);
    }

    public function test_a_material_needs_a_link_or_a_file(): void
    {
        $this->actingAs($this->staff)
            ->post($this->storeUrl(), ['title' => 'Nothing attached'])
            ->assertSessionHasErrors(['content_url', 'file']);
    }

    public function test_instructor_can_remove_a_material(): void
    {
        $material = LessonMaterial::factory()->create(['lesson_id' => $this->lesson->id]);

        $this->actingAs($this->staff)
            ->delete(route('staff.courses.modules.lessons.materials.destroy', [$this->course, $this->module, $this->lesson, $material]))
            ->assertRedirect();

        $this->assertModelMissing($material);
    }

    public function test_learner_cannot_add_materials(): void
    {
        $learner = User::factory()->create(['role' => 'learner']);

        $this->actingAs($learner)
            ->post($this->storeUrl(), ['content_url' => 'https://vimeo.com/12345'])
            ->assertForbidden();
    }

    public function test_instructor_can_edit_a_material_title_and_link(): void
    {
        $material = LessonMaterial::factory()->create(['lesson_id' => $this->lesson->id, 'title' => 'Old']);

        $this->actingAs($this->staff)
            ->put(route('staff.courses.modules.lessons.materials.update', [$this->course, $this->module, $this->lesson, $material]), [
                'title' => 'New title',
                'content_url' => 'https://vimeo.com/99999',
            ])
            ->assertRedirect();

        $material->refresh();
        $this->assertSame('New title', $material->title);
        $this->assertSame('https://vimeo.com/99999', $material->content_url);
    }

    public function test_editing_only_the_title_keeps_the_existing_source(): void
    {
        $material = LessonMaterial::factory()->create(['lesson_id' => $this->lesson->id]);
        $originalUrl = $material->content_url;

        $this->actingAs($this->staff)
            ->put(route('staff.courses.modules.lessons.materials.update', [$this->course, $this->module, $this->lesson, $material]), [
                'title' => 'Renamed',
            ])
            ->assertRedirect();

        $this->assertSame($originalUrl, $material->fresh()->content_url);
    }

    public function test_instructor_can_rename_a_subtopic_without_touching_its_material(): void
    {
        $this->actingAs($this->staff)
            ->put(route('staff.courses.modules.lessons.update', [$this->course, $this->module, $this->lesson]), [
                'title' => 'Renamed subtopic',
            ])
            ->assertRedirect();

        $this->lesson->refresh();
        $this->assertSame('Renamed subtopic', $this->lesson->title);
        $this->assertSame('https://www.youtube.com/watch?v=n0FZhQ_GkKw', $this->lesson->content_url);
    }
}
