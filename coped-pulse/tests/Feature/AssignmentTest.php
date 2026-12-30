<?php

namespace Tests\Feature;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Module;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AssignmentTest extends TestCase
{
    use RefreshDatabase;

    private User $staff;

    private User $learner;

    private Course $course;

    private Module $module;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake(Assignment::DISK);

        $this->staff = User::factory()->create(['role' => 'staff']);
        $this->learner = User::factory()->learner()->create();
        $this->course = Course::factory()->published()->forInstructor($this->staff)->create();
        $this->module = $this->course->modules()->create(['title' => 'Unit 1', 'order' => 1]);
        Enrollment::factory()->create(['user_id' => $this->learner->id, 'course_id' => $this->course->id]);
    }

    /**
     * @return array<string, mixed>
     */
    private function settings(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Assignment 1',
            'instructions' => 'Upload your case study.',
            'allowed_types' => ['pdf', 'word'],
            'max_files' => 1,
            'max_grade' => 100,
            'allow_late' => false,
            'require_declaration' => true,
        ], $overrides);
    }

    private function makeAssignment(array $attributes = []): Assignment
    {
        $lesson = $this->module->lessons()->create(['title' => 'Assignment 1', 'content_type' => 'assignment', 'order' => 1]);

        return $lesson->assignment()->create($attributes + [
            'allowed_types' => ['pdf', 'word'],
            'max_files' => 1,
            'max_grade' => 100,
            'require_declaration' => true,
        ]);
    }

    private function submitUrl(Assignment $assignment): string
    {
        return route('courses.assignments.submit', [$this->course, $assignment]);
    }

    public function test_instructor_can_add_an_assignment_as_a_subtopic(): void
    {
        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.assignments.store', [$this->course, $this->module]), $this->settings(['due_at' => '2027-01-20 23:59']))
            ->assertRedirect();

        $lesson = $this->module->lessons()->where('content_type', 'assignment')->firstOrFail();

        $this->assertSame('Assignment 1', $lesson->title);
        $this->assertSame(['pdf', 'word'], $lesson->assignment->allowed_types);
        $this->assertNotNull($lesson->assignment->due_at);
    }

    public function test_instructor_can_add_an_assignment_as_a_material_inside_a_subtopic(): void
    {
        $lesson = $this->module->lessons()->create(['title' => 'Fractions', 'content_type' => 'link', 'order' => 1]);

        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.lessons.assignments.store', [$this->course, $this->module, $lesson]), $this->settings(['title' => 'Worksheet']))
            ->assertRedirect();

        $material = $lesson->materials()->firstOrFail();

        $this->assertSame('assignment', $material->content_type);
        $this->assertNull($material->content_url);
        $this->assertNotNull($material->assignment);
        $this->assertNull($lesson->fresh()->assignment);
    }

    public function test_instructor_can_attach_question_files_and_learners_can_download_them(): void
    {
        Storage::fake(Assignment::DISK);

        $this->actingAs($this->staff)
            ->post(route('staff.courses.modules.assignments.store', [$this->course, $this->module]), $this->settings([
                'question_files' => [UploadedFile::fake()->create('question.pdf', 100, 'application/pdf')],
            ]))
            ->assertRedirect();

        $assignment = $this->module->lessons()->where('content_type', 'assignment')->firstOrFail()->assignment;

        $this->assertSame('question.pdf', $assignment->question_files[0]['name']);
        $this->assertArrayNotHasKey('attachments', $assignment->toArray());

        $this->actingAs($this->learner)
            ->get(route('courses.assignments.questions.download', [$this->course, $assignment, 0]))
            ->assertOk()
            ->assertDownload('question.pdf');
    }

    public function test_instructor_can_remove_a_question_file_when_editing(): void
    {
        Storage::fake(Assignment::DISK);

        $assignment = $this->makeAssignment();
        $path = UploadedFile::fake()->create('old.pdf', 10)->store('assignment-questions/'.$assignment->id, Assignment::DISK);
        $assignment->update(['attachments' => [['name' => 'old.pdf', 'path' => $path, 'size' => 10240]]]);

        $this->actingAs($this->staff)
            ->put(route('staff.courses.assignments.update', [$this->course, $assignment]), $this->settings(['remove_attachments' => [0]]))
            ->assertRedirect();

        $this->assertNull($assignment->fresh()->attachments);
        Storage::disk(Assignment::DISK)->assertMissing($path);
    }

    public function test_assignment_settings_are_validated(): void
    {
        $this->actingAs($this->staff)
            ->postJson(route('staff.courses.modules.assignments.store', [$this->course, $this->module]), $this->settings([
                'allowed_types' => [],
                'max_files' => 9,
                'opens_at' => '2027-02-01',
                'due_at' => '2027-01-01',
            ]))
            ->assertJsonValidationErrors(['allowed_types', 'max_files', 'due_at']);
    }

    public function test_another_instructor_cannot_add_or_edit_assignments(): void
    {
        $stranger = User::factory()->create(['role' => 'staff']);
        $assignment = $this->makeAssignment();

        $this->actingAs($stranger)
            ->post(route('staff.courses.modules.assignments.store', [$this->course, $this->module]), $this->settings())
            ->assertForbidden();

        $this->actingAs($stranger)
            ->put(route('staff.courses.assignments.update', [$this->course, $assignment]), $this->settings())
            ->assertForbidden();
    }

    public function test_instructor_can_update_settings_and_title(): void
    {
        $assignment = $this->makeAssignment();

        $this->actingAs($this->staff)
            ->put(route('staff.courses.assignments.update', [$this->course, $assignment]), $this->settings(['title' => 'Renamed', 'max_grade' => 50]))
            ->assertRedirect();

        $this->assertSame(50, $assignment->fresh()->max_grade);
        $this->assertSame('Renamed', $assignment->lesson->fresh()->title);
    }

    public function test_learner_can_submit_replace_and_remove_a_file(): void
    {
        $assignment = $this->makeAssignment();

        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('first.pdf', 100, 'application/pdf')], 'declaration' => true])
            ->assertOk()
            ->assertJsonPath('submission.files.0.name', 'first.pdf');

        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('second.pdf', 100, 'application/pdf')], 'declaration' => true])
            ->assertOk();

        $submission = AssignmentSubmission::firstOrFail();
        $this->assertSame(1, AssignmentSubmission::count());
        $this->assertSame(['second.pdf'], $submission->files->pluck('original_name')->all());
        Storage::disk(Assignment::DISK)->assertCount('assignment-submissions/'.$assignment->id.'/'.$this->learner->id, 1);

        $this->actingAs($this->learner)->deleteJson(route('courses.assignments.remove', [$this->course, $assignment]))->assertOk();

        $this->assertSame(0, AssignmentSubmission::count());
        Storage::disk(Assignment::DISK)->assertDirectoryEmpty('assignment-submissions/'.$assignment->id.'/'.$this->learner->id);
    }

    public function test_submission_needs_an_allowed_file_and_the_declaration(): void
    {
        $assignment = $this->makeAssignment();

        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('virus.exe', 10)], 'declaration' => true])
            ->assertJsonValidationErrors('files.0');

        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('ok.pdf', 10, 'application/pdf')]])
            ->assertJsonValidationErrors('declaration');

        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [
                UploadedFile::fake()->create('a.pdf', 10, 'application/pdf'),
                UploadedFile::fake()->create('b.pdf', 10, 'application/pdf'),
            ], 'declaration' => true])
            ->assertJsonValidationErrors('files');

        $this->assertSame(0, AssignmentSubmission::count());
    }

    public function test_submissions_close_after_the_due_date_unless_late_work_is_allowed(): void
    {
        $closed = $this->makeAssignment(['due_at' => now()->subDay()]);
        $file = fn () => ['files' => [UploadedFile::fake()->create('late.pdf', 10, 'application/pdf')], 'declaration' => true];

        $this->actingAs($this->learner)->postJson($this->submitUrl($closed), $file())->assertUnprocessable();

        $closed->update(['allow_late' => true]);
        $this->actingAs($this->learner)->postJson($this->submitUrl($closed), $file())->assertOk();
        $this->assertTrue(AssignmentSubmission::firstOrFail()->is_late);
    }

    public function test_submissions_are_closed_before_the_open_date(): void
    {
        $assignment = $this->makeAssignment(['opens_at' => now()->addDay()]);

        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('early.pdf', 10, 'application/pdf')], 'declaration' => true])
            ->assertUnprocessable();
    }

    public function test_unenrolled_learner_and_instructors_cannot_submit(): void
    {
        $assignment = $this->makeAssignment();
        $payload = ['files' => [UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')], 'declaration' => true];

        $outsider = User::factory()->learner()->create();
        $this->actingAs($outsider)->postJson($this->submitUrl($assignment), $payload)->assertForbidden();
        $this->actingAs($this->staff)->postJson($this->submitUrl($assignment), $payload)->assertForbidden();
    }

    public function test_instructor_sees_the_roster_and_can_grade(): void
    {
        $assignment = $this->makeAssignment();
        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('work.pdf', 10, 'application/pdf')], 'declaration' => true]);
        $submission = AssignmentSubmission::firstOrFail();

        $this->actingAs($this->staff)
            ->getJson(route('courses.assignments.show', [$this->course, $assignment]))
            ->assertOk()
            ->assertJsonPath('is_staff', true)
            ->assertJsonPath('submissions.0.user.id', $this->learner->id)
            ->assertJsonPath('submissions.0.submission.files.0.name', 'work.pdf');

        $this->actingAs($this->staff)
            ->putJson(route('courses.assignments.grade', [$this->course, $assignment, $submission]), ['grade' => 85, 'feedback' => 'Good work'])
            ->assertOk()
            ->assertJsonPath('submission.grade', 85);

        $this->actingAs($this->learner)
            ->getJson(route('courses.assignments.show', [$this->course, $assignment]))
            ->assertJsonPath('submission.feedback', 'Good work');
    }

    public function test_instructor_can_return_marked_work_and_only_the_owner_can_download_it(): void
    {
        Storage::fake(Assignment::DISK);

        $assignment = $this->makeAssignment();
        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('work.pdf', 10, 'application/pdf')], 'declaration' => true]);
        $submission = AssignmentSubmission::firstOrFail();

        $this->actingAs($this->staff)
            ->post(route('courses.assignments.grade', [$this->course, $assignment, $submission]), [
                '_method' => 'PUT',
                'grade' => 70,
                'feedback_files' => [UploadedFile::fake()->create('marked.pdf', 10, 'application/pdf')],
            ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('submission.feedback_files.0.name', 'marked.pdf');

        $url = route('courses.assignments.feedback.download', [$this->course, $assignment, $submission, 0]);

        $this->actingAs($this->learner)->get($url)->assertOk()->assertDownload('marked.pdf');

        $other = User::factory()->create();
        Enrollment::create(['user_id' => $other->id, 'course_id' => $this->course->id]);
        $this->actingAs($other)->get($url)->assertForbidden();
    }

    public function test_grade_cannot_exceed_the_maximum_and_learners_cannot_grade(): void
    {
        $assignment = $this->makeAssignment(['max_grade' => 20]);
        $submission = $assignment->submissions()->create(['user_id' => $this->learner->id, 'submitted_at' => now()]);
        $url = route('courses.assignments.grade', [$this->course, $assignment, $submission]);

        $this->actingAs($this->staff)->putJson($url, ['grade' => 21])->assertJsonValidationErrors('grade');
        $this->actingAs($this->learner)->putJson($url, ['grade' => 10])->assertForbidden();
    }

    public function test_graded_submission_is_locked(): void
    {
        $assignment = $this->makeAssignment();
        $assignment->submissions()->create(['user_id' => $this->learner->id, 'submitted_at' => now(), 'grade' => 70, 'graded_at' => now()]);

        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('again.pdf', 10, 'application/pdf')], 'declaration' => true])
            ->assertUnprocessable();
        $this->actingAs($this->learner)->deleteJson(route('courses.assignments.remove', [$this->course, $assignment]))->assertUnprocessable();
    }

    public function test_only_the_owner_or_staff_can_download_a_submitted_file(): void
    {
        $assignment = $this->makeAssignment();
        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('work.pdf', 10, 'application/pdf')], 'declaration' => true]);
        $url = route('courses.assignments.files.download', [$this->course, AssignmentSubmission::firstOrFail()->files()->firstOrFail()]);

        $this->actingAs($this->learner)->get($url)->assertOk();
        $this->actingAs($this->staff)->get($url)->assertOk();

        $classmate = User::factory()->learner()->create();
        Enrollment::factory()->create(['user_id' => $classmate->id, 'course_id' => $this->course->id]);
        $this->actingAs($classmate)->get($url)->assertForbidden();
    }

    public function test_deleting_an_assignment_subtopic_removes_submissions_and_files(): void
    {
        $assignment = $this->makeAssignment();
        $this->actingAs($this->learner)
            ->postJson($this->submitUrl($assignment), ['files' => [UploadedFile::fake()->create('work.pdf', 10, 'application/pdf')], 'declaration' => true]);

        Lesson::findOrFail($assignment->lesson_id)->delete();

        $this->assertSame(0, Assignment::count());
        $this->assertSame(0, AssignmentSubmission::count());
        Storage::disk(Assignment::DISK)->assertDirectoryEmpty('assignment-submissions/'.$assignment->id);
    }
}
