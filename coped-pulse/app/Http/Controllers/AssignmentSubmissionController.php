<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesCourseAccess;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\AssignmentSubmissionFile;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Learner hand-in and instructor review of assignment submissions, as JSON for the shared panel.
 */
class AssignmentSubmissionController extends Controller
{
    use AuthorizesCourseAccess;

    public function show(Request $request, Course $course, Assignment $assignment): JsonResponse
    {
        $user = $request->user();
        $this->authorizeAssignment($user, $course, $assignment);

        $staff = $this->canModerateCourse($user, $course);

        return response()->json([
            'assignment' => $this->presentAssignment($assignment),
            'is_staff' => $staff,
            'submission' => $staff ? null : $this->presentSubmission($assignment->submissions()->with('files')->where('user_id', $user->id)->first(), $course),
            'submissions' => $staff ? $this->presentRoster($assignment, $course) : [],
        ]);
    }

    public function submit(Request $request, Course $course, Assignment $assignment): JsonResponse
    {
        $user = $request->user();
        $this->authorizeAssignment($user, $course, $assignment);
        abort_if($this->canModerateCourse($user, $course), 403, 'Instructors cannot submit assignments.');

        $existing = $assignment->submissions()->with('files')->where('user_id', $user->id)->first();
        abort_unless($assignment->acceptsSubmissions(), 422, 'This assignment is not accepting submissions right now.');
        abort_if($existing?->isGraded(), 422, 'This submission has been graded and can no longer be changed.');

        $rules = [
            'files' => ['required', 'array', 'min:1', 'max:'.$assignment->max_files],
            'files.*' => ['file', 'mimes:'.implode(',', $assignment->allowedExtensions()), 'max:'.Assignment::MAX_FILE_KB],
        ];
        if ($assignment->require_declaration) {
            $rules['declaration'] = ['accepted'];
        }
        $request->validate($rules, [
            'declaration.accepted' => 'Please confirm the submission is your own work.',
        ]);

        $directory = 'assignment-submissions/'.$assignment->id.'/'.$user->id;
        $stored = collect($request->file('files'))->map(fn ($file): array => [
            'original_name' => $file->getClientOriginalName(),
            'path' => $file->store($directory, ['disk' => Assignment::DISK]),
            'size' => $file->getSize(),
        ]);

        $existing?->clearFiles();

        $submission = $assignment->submissions()->updateOrCreate(
            ['user_id' => $user->id],
            ['submitted_at' => now(), 'is_late' => $assignment->isPastDue()]
        );
        $submission->files()->createMany($stored->all());

        return response()->json(['submission' => $this->presentSubmission($submission->load('files'), $course)]);
    }

    public function remove(Request $request, Course $course, Assignment $assignment): JsonResponse
    {
        $user = $request->user();
        $this->authorizeAssignment($user, $course, $assignment);

        $submission = $assignment->submissions()->where('user_id', $user->id)->firstOrFail();
        abort_if($submission->isGraded(), 422, 'This submission has been graded and can no longer be removed.');
        abort_unless($assignment->acceptsSubmissions(), 422, 'This assignment is not accepting changes right now.');

        $submission->delete();

        return response()->json(['submission' => null]);
    }

    public function grade(Request $request, Course $course, Assignment $assignment, AssignmentSubmission $submission): JsonResponse
    {
        $user = $request->user();
        $this->authorizeAssignment($user, $course, $assignment);
        abort_unless($this->canModerateCourse($user, $course), 403);
        abort_if($submission->assignment_id !== $assignment->id, 404);

        $validated = $request->validate([
            'grade' => ['required', 'numeric', 'min:0', 'max:'.$assignment->max_grade],
            'feedback' => ['nullable', 'string', 'max:5000'],
            'feedback_files' => ['nullable', 'array', 'max:5'],
            'feedback_files.*' => ['file', 'max:'.Assignment::MAX_FILE_KB],
            'remove_feedback_files' => ['nullable', 'array'],
            'remove_feedback_files.*' => ['integer'],
        ]);

        $submission->update([
            'grade' => $validated['grade'],
            'feedback' => $validated['feedback'] ?? null,
            'feedback_files' => $this->syncFeedbackFiles($request, $submission),
            'graded_at' => now(),
            'graded_by' => $user->id,
        ]);

        return response()->json(['submission' => $this->presentSubmission($submission->load('files'), $course)]);
    }

    /**
     * Apply removed and newly uploaded marked-work files to a submission.
     *
     * @return array<int, array{name: string, path: string, size: int}>|null
     */
    private function syncFeedbackFiles(Request $request, AssignmentSubmission $submission): ?array
    {
        $disk = Storage::disk(Assignment::DISK);
        $remove = array_map('intval', $request->input('remove_feedback_files', []));
        $kept = [];

        foreach ($submission->feedback_files ?? [] as $index => $file) {
            if (in_array($index, $remove, true)) {
                $disk->delete($file['path']);
            } else {
                $kept[] = $file;
            }
        }

        foreach ($request->file('feedback_files', []) as $upload) {
            if (count($kept) >= 5) {
                break;
            }
            $kept[] = [
                'name' => $upload->getClientOriginalName(),
                'path' => $upload->store('assignment-feedback/'.$submission->assignment_id.'/'.$submission->id, Assignment::DISK),
                'size' => $upload->getSize(),
            ];
        }

        return $kept ?: null;
    }

    /** Download marked work the instructor returned to a learner. */
    public function downloadFeedback(Request $request, Course $course, Assignment $assignment, AssignmentSubmission $submission, int $index): StreamedResponse
    {
        $user = $request->user();
        $this->authorizeAssignment($user, $course, $assignment);
        abort_if($submission->assignment_id !== $assignment->id, 404);
        abort_unless($submission->user_id === $user->id || $this->canModerateCourse($user, $course), 403);

        $file = ($submission->feedback_files ?? [])[$index] ?? null;
        abort_unless($file && Storage::disk(Assignment::DISK)->exists($file['path']), 404);

        return Storage::disk(Assignment::DISK)->download($file['path'], $file['name']);
    }

    public function download(Request $request, Course $course, AssignmentSubmissionFile $file): StreamedResponse
    {
        $user = $request->user();
        $submission = $file->submission()->with('assignment.lesson.module')->firstOrFail();
        $assignment = $submission->assignment;
        $this->authorizeAssignment($user, $course, $assignment);

        abort_unless($submission->user_id === $user->id || $this->canModerateCourse($user, $course), 403);
        abort_unless(Storage::disk(Assignment::DISK)->exists($file->path), 404);

        return Storage::disk(Assignment::DISK)->download($file->path, $file->original_name);
    }

    /** Download a question file the instructor attached to the assignment. */
    public function downloadQuestion(Request $request, Course $course, Assignment $assignment, int $index): StreamedResponse
    {
        $this->authorizeAssignment($request->user(), $course, $assignment);

        $file = ($assignment->attachments ?? [])[$index] ?? null;
        abort_unless($file && Storage::disk(Assignment::DISK)->exists($file['path']), 404);

        return Storage::disk(Assignment::DISK)->download($file['path'], $file['name']);
    }

    private function authorizeAssignment(?User $user, Course $course, Assignment $assignment): void
    {
        $this->authorizeCourseAccess($user, $course);
        $lesson = $assignment->lesson()->with('module')->firstOrFail();
        abort_if($lesson->module->course_id !== $course->id, 404);

        if (! $this->canModerateCourse($user, $course)) {
            abort_if($lesson->is_hidden || $lesson->module->is_hidden, 404);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function presentAssignment(Assignment $assignment): array
    {
        return [
            'id' => $assignment->id,
            'title' => ($assignment->material ?? $assignment->lesson)->title,
            'instructions' => $assignment->instructions,
            'question_files' => $assignment->question_files,
            'opens_at' => $assignment->opens_at,
            'due_at' => $assignment->due_at,
            'allow_late' => $assignment->allow_late,
            'allowed_types' => $assignment->allowed_types,
            'allowed_extensions' => $assignment->allowedExtensions(),
            'max_files' => $assignment->max_files,
            'max_grade' => $assignment->max_grade,
            'require_declaration' => $assignment->require_declaration,
            'has_opened' => $assignment->hasOpened(),
            'is_past_due' => $assignment->isPastDue(),
            'accepts_submissions' => $assignment->acceptsSubmissions(),
            'max_file_mb' => (int) (Assignment::MAX_FILE_KB / 1024),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function presentSubmission(?AssignmentSubmission $submission, Course $course): ?array
    {
        if (! $submission) {
            return null;
        }

        return [
            'id' => $submission->id,
            'submitted_at' => $submission->submitted_at,
            'is_late' => $submission->is_late,
            'grade' => $submission->grade !== null ? (float) $submission->grade : null,
            'feedback' => $submission->feedback,
            'graded_at' => $submission->graded_at,
            'feedback_files' => collect($submission->feedback_files ?? [])->map(fn (array $file, int $index): array => [
                'id' => $index,
                'name' => $file['name'],
                'size' => $file['size'],
                'url' => route('courses.assignments.feedback.download', [$course, $submission->assignment_id, $submission, $index]),
            ])->values()->all(),
            'files' => $submission->files->map(fn (AssignmentSubmissionFile $file): array => [
                'id' => $file->id,
                'name' => $file->original_name,
                'size' => $file->size,
                'url' => route('courses.assignments.files.download', [$course, $file]),
            ])->values()->all(),
        ];
    }

    /**
     * Every enrolled learner with their submission, if any, for the instructor's review table.
     *
     * @return array<int, array<string, mixed>>
     */
    private function presentRoster(Assignment $assignment, Course $course): array
    {
        $submissions = $assignment->submissions()->with('files')->get()->keyBy('user_id');

        return Enrollment::where('course_id', $course->id)
            ->with('user:id,name,email')
            ->get()
            ->filter(fn (Enrollment $enrollment): bool => $enrollment->user !== null)
            ->map(fn (Enrollment $enrollment): array => [
                'user' => ['id' => $enrollment->user->id, 'name' => $enrollment->user->name, 'email' => $enrollment->user->email],
                'submission' => $this->presentSubmission($submissions->get($enrollment->user_id), $course),
            ])
            ->sortBy(fn (array $row): string => strtolower($row['user']['name']))
            ->values()
            ->all();
    }
}
