<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Module;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ModuleWorksheetTest extends TestCase
{
    use RefreshDatabase;

    private User $staff;

    private Course $course;

    private Module $module;

    protected function setUp(): void
    {
        parent::setUp();

        $this->staff = User::factory()->create(['role' => 'staff']);
        $this->course = Course::factory()->published()->forInstructor($this->staff)->create();
        $this->module = $this->course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
    }

    private function update(array $payload, ?User $user = null)
    {
        return $this->actingAs($user ?? $this->staff)
            ->putJson(route('staff.courses.modules.update', [$this->course, $this->module]), $payload);
    }

    public function test_instructor_can_save_a_worksheet_task(): void
    {
        $this->update(['worksheet' => [
            'enabled' => true,
            'instruction' => '  RM90.00 - RM54.60 - RM27.00 = ?  ',
            'placeholder' => 'Contoh: RM8.40',
            'accepted_answers' => ['RM8.40', '  ', '8.40'],
        ]])->assertRedirect();

        $this->assertSame([
            'enabled' => true,
            'instruction' => 'RM90.00 - RM54.60 - RM27.00 = ?',
            'placeholder' => 'Contoh: RM8.40',
            'reference_url' => null,
            'accepted_answers' => ['RM8.40', '8.40'],
        ], $this->module->fresh()->worksheet);
    }

    public function test_worksheet_can_be_switched_off_and_reset(): void
    {
        $this->update(['worksheet' => ['enabled' => false]])->assertRedirect();
        $this->assertSame(['enabled' => false], $this->module->fresh()->worksheet);

        $this->update(['worksheet' => null])->assertRedirect();
        $this->assertNull($this->module->fresh()->worksheet);
    }

    public function test_enabled_worksheet_needs_an_instruction_and_an_answer(): void
    {
        $this->update(['worksheet' => [
            'enabled' => true,
            'instruction' => '',
            'accepted_answers' => ['   '],
        ]])->assertJsonValidationErrors(['worksheet.instruction', 'worksheet.accepted_answers.0']);

        $this->assertNull($this->module->fresh()->worksheet);
    }

    public function test_too_many_answers_and_bad_reference_link_are_rejected(): void
    {
        $this->update(['worksheet' => [
            'enabled' => true,
            'instruction' => 'Solve it',
            'reference_url' => 'not a url',
            'accepted_answers' => ['1', '2', '3', '4', '5', '6'],
        ]])->assertJsonValidationErrors(['worksheet.accepted_answers', 'worksheet.reference_url']);
    }

    public function test_updating_other_fields_leaves_the_worksheet_alone(): void
    {
        $this->module->update(['worksheet' => ['enabled' => false]]);

        $this->update(['title' => 'Renamed'])->assertRedirect();

        $this->assertSame(['enabled' => false], $this->module->fresh()->worksheet);
    }

    public function test_another_instructor_cannot_edit_the_worksheet(): void
    {
        $other = User::factory()->create(['role' => 'staff']);

        $this->update(['worksheet' => ['enabled' => false]], $other)->assertForbidden();

        $this->assertNull($this->module->fresh()->worksheet);
    }

    public function test_instructor_can_preview_a_chapter_as_a_learner_sees_it(): void
    {
        $this->actingAs($this->staff)
            ->get(route('staff.courses.modules.preview', [$this->course, $this->module]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('design_v1/Learner/Course/Learn')
                ->where('preview', true)
                ->where('previewModuleId', $this->module->id));
    }

    public function test_learner_cannot_open_the_staff_preview(): void
    {
        $learner = User::factory()->create(['role' => 'learner']);

        $this->actingAs($learner)
            ->get(route('staff.courses.modules.preview', [$this->course, $this->module]))
            ->assertForbidden();
    }

    public function test_instructor_can_delete_all_final_assessment_questions(): void
    {
        foreach (['Q1', 'Q2'] as $text) {
            $this->course->assessments()->create([
                'question' => $text,
                'option_a' => 'A',
                'option_b' => 'B',
                'option_c' => 'C',
                'option_d' => 'D',
                'correct_option' => 'a',
            ]);
        }

        $this->actingAs($this->staff)
            ->delete(route('staff.courses.assessments.destroy-all', $this->course))
            ->assertRedirect();

        $this->assertSame(0, $this->course->assessments()->final()->count());
    }

    public function test_instructor_can_hide_the_notes_and_quiz_tabs(): void
    {
        $this->assertTrue($this->module->fresh()->notes_enabled);
        $this->assertTrue($this->module->fresh()->quizzes_enabled);

        $this->update(['notes_enabled' => false, 'quizzes_enabled' => false])->assertRedirect();

        $this->module->refresh();
        $this->assertFalse($this->module->notes_enabled);
        $this->assertFalse($this->module->quizzes_enabled);

        $this->update(['notes_enabled' => true])->assertRedirect();

        $this->assertTrue($this->module->fresh()->notes_enabled);
        $this->assertFalse($this->module->fresh()->quizzes_enabled);
    }

    public function test_instructor_can_hide_and_show_a_topic_and_subtopic(): void
    {
        $lesson = $this->module->lessons()->create(['title' => 'Sub 1', 'order' => 1, 'content_type' => 'text']);

        $this->update(['is_hidden' => true])->assertRedirect();
        $this->assertTrue($this->module->fresh()->is_hidden);

        $this->actingAs($this->staff)
            ->putJson(route('staff.courses.modules.lessons.update', [$this->course, $this->module, $lesson]), ['is_hidden' => true])
            ->assertRedirect();
        $this->assertTrue($lesson->fresh()->is_hidden);

        $this->update(['is_hidden' => false]);
        $this->assertFalse($this->module->fresh()->is_hidden);
    }

    public function test_learner_gets_404_for_a_hidden_topic(): void
    {
        $learner = User::factory()->create(['role' => 'learner']);
        Enrollment::factory()->create(['user_id' => $learner->id, 'course_id' => $this->course->id]);
        $this->module->update(['is_hidden' => true]);

        $this->actingAs($learner)
            ->get(route('learner.course.module.learn', [$this->course, $this->module]))
            ->assertNotFound();
    }

    public function test_instructor_can_upload_and_remove_a_course_header_picture(): void
    {
        Storage::fake('public');

        $this->actingAs($this->staff)
            ->post(route('staff.courses.cover.upload', $this->course), [
                'cover_image' => UploadedFile::fake()->image('cover.png'),
            ])->assertRedirect();

        $this->assertStringStartsWith('/storage/course-covers/', $this->course->fresh()->cover_image_url);

        $this->actingAs($this->staff)
            ->delete(route('staff.courses.cover.remove', $this->course))
            ->assertRedirect();

        $this->assertNull($this->course->fresh()->cover_image_url);
    }

    public function test_instructor_can_pick_a_pattern_and_adjust_the_header_picture(): void
    {
        $this->actingAs($this->staff)
            ->put(route('staff.courses.cover.update', $this->course), ['pattern' => 3])
            ->assertRedirect();

        $this->assertSame('/images/course-headers/pattern-3.svg', $this->course->fresh()->cover_image_url);

        $this->actingAs($this->staff)
            ->put(route('staff.courses.cover.update', $this->course), ['cover_zoom' => 1.5, 'cover_x' => 20, 'cover_y' => 70])
            ->assertRedirect();

        $this->course->refresh();
        $this->assertEquals(1.5, (float) $this->course->cover_zoom);
        $this->assertSame(20, $this->course->cover_x);
        $this->assertSame(70, $this->course->cover_y);

        $this->actingAs($this->staff)
            ->put(route('staff.courses.cover.update', $this->course), ['category_logo' => 'white'])
            ->assertRedirect();
        $this->assertSame('white', $this->course->fresh()->category_logo);

        $this->actingAs($this->staff)
            ->put(route('staff.courses.cover.update', $this->course), ['pattern' => 99])
            ->assertSessionHasErrors('pattern');
    }

    public function test_header_picture_must_be_an_image(): void
    {
        $this->actingAs($this->staff)
            ->post(route('staff.courses.cover.upload', $this->course), [
                'cover_image' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf'),
            ])->assertSessionHasErrors('cover_image');
    }

    public function test_instructor_can_delete_a_topics_practice_quiz_only(): void
    {
        $attributes = [
            'question' => 'Q',
            'option_a' => 'A',
            'option_b' => 'B',
            'option_c' => 'C',
            'option_d' => 'D',
            'correct_option' => 'a',
        ];
        $this->course->assessments()->create($attributes + ['module_id' => $this->module->id]);
        $this->course->assessments()->create($attributes);

        $this->actingAs($this->staff)
            ->delete(route('staff.courses.modules.assessments.destroy-all', [$this->course, $this->module]))
            ->assertRedirect();

        $this->assertSame(0, $this->course->assessments()->forModule($this->module->id)->count());
        $this->assertSame(1, $this->course->assessments()->final()->count());
    }
}
