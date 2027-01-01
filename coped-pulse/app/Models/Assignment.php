<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

/**
 * A file-upload task attached to a subtopic (or to one of its extra materials).
 */
class Assignment extends Model
{
    use HasFactory;

    /** Disk that holds learners' uploaded files (private, served through a controller). */
    public const DISK = 'local';

    /** Max size of one uploaded file, in kilobytes. */
    public const MAX_FILE_KB = 15360;

    /**
     * Selectable file kinds and the extensions each one allows.
     *
     * @var array<string, array<int, string>>
     */
    public const FILE_TYPES = [
        'pdf' => ['pdf'],
        'word' => ['doc', 'docx', 'odt', 'rtf'],
        'powerpoint' => ['ppt', 'pptx'],
        'excel' => ['xls', 'xlsx', 'csv'],
        'image' => ['jpg', 'jpeg', 'png'],
        'archive' => ['zip'],
    ];

    protected $fillable = [
        'lesson_id',
        'lesson_material_id',
        'instructions',
        'opens_at',
        'due_at',
        'allow_late',
        'allowed_types',
        'max_files',
        'max_grade',
        'require_declaration',
        'attachments',
    ];

    protected $hidden = ['attachments'];

    protected $appends = ['question_files'];

    protected $casts = [
        'opens_at' => 'datetime',
        'due_at' => 'datetime',
        'allow_late' => 'boolean',
        'allowed_types' => 'array',
        'max_files' => 'integer',
        'max_grade' => 'integer',
        'require_declaration' => 'boolean',
        'attachments' => 'array',
    ];

    protected static function booted(): void
    {
        static::deleting(function (Assignment $assignment): void {
            $assignment->submissions()->with('files')->get()->each->delete();
            $assignment->deleteStoredFiles();
        });
    }

    /**
     * Question files the instructor attached, without their storage paths.
     *
     * @return array<int, array{index: int, name: string, size: int}>
     */
    public function getQuestionFilesAttribute(): array
    {
        return collect($this->attachments ?? [])
            ->map(fn (array $file, int $index): array => ['index' => $index, 'name' => $file['name'], 'size' => $file['size']])
            ->values()
            ->all();
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(LessonMaterial::class, 'lesson_material_id');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(AssignmentSubmission::class);
    }

    /**
     * File extensions learners may upload.
     *
     * @return array<int, string>
     */
    public function allowedExtensions(): array
    {
        return collect($this->allowed_types ?? [])
            ->flatMap(fn (string $type): array => self::FILE_TYPES[$type] ?? [])
            ->unique()
            ->values()
            ->all();
    }

    public function hasOpened(): bool
    {
        return $this->opens_at === null || $this->opens_at->isPast();
    }

    public function isPastDue(): bool
    {
        return $this->due_at !== null && $this->due_at->isPast();
    }

    /** Whether learners can still hand in or change work right now. */
    public function acceptsSubmissions(): bool
    {
        return $this->hasOpened() && (! $this->isPastDue() || $this->allow_late);
    }

    public function deleteStoredFiles(): void
    {
        Storage::disk(self::DISK)->deleteDirectory('assignment-submissions/'.$this->id);
        Storage::disk(self::DISK)->deleteDirectory('assignment-questions/'.$this->id);
        Storage::disk(self::DISK)->deleteDirectory('assignment-feedback/'.$this->id);
    }
}
