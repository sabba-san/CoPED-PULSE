<?php

namespace App\Models;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class AssignmentSubmission extends Model
{
    protected $fillable = [
        'assignment_id',
        'user_id',
        'submitted_at',
        'is_late',
        'grade',
        'feedback',
        'feedback_files',
        'graded_at',
        'graded_by',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'is_late' => 'boolean',
        'grade' => 'decimal:2',
        'graded_at' => 'datetime',
        'feedback_files' => 'array',
    ];

    protected static function booted(): void
    {
        static::deleting(function (AssignmentSubmission $submission): void {
            $submission->files->each->delete();
            Storage::disk(Assignment::DISK)->deleteDirectory('assignment-feedback/'.$submission->assignment_id.'/'.$submission->id);
        });
    }

    public function assignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function files(): HasMany
    {
        return $this->hasMany(AssignmentSubmissionFile::class);
    }

    public function isGraded(): bool
    {
        return $this->graded_at !== null;
    }

    /** Remove every uploaded file of this submission from disk and the database. */
    public function clearFiles(): void
    {
        $this->files->each->delete();
        $this->unsetRelation('files');
    }

    public function filesDisk(): Filesystem
    {
        return Storage::disk(Assignment::DISK);
    }
}
