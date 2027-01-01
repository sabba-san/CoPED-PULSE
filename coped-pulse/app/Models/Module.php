<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Module extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'media_url',
        'content_type',
        'order',
        'duration',
        'transcript',
        'interactive_modes',
        'worksheet',
        'notes_enabled',
        'quizzes_enabled',
        'is_hidden',
    ];

    protected $casts = [
        'order' => 'integer',
        'content_type' => 'string',
        'duration' => 'integer',
        'interactive_modes' => 'array',
        'worksheet' => 'array',
        'notes_enabled' => 'boolean',
        'quizzes_enabled' => 'boolean',
        'is_hidden' => 'boolean',
    ];

    /**
     * A topic gets its own practice activity by title when it is created. Renaming it later keeps the activity.
     */
    protected static function booted(): void
    {
        static::creating(function (Module $module): void {
            $module->activity_key ??= config('topic_activities')[$module->title] ?? null;
        });
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    /**
     * Topics learners can see: not hidden by the instructor.
     */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_hidden', false);
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('order');
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class);
    }

    public function quizzes(): HasMany
    {
        return $this->hasMany(ModuleQuiz::class)->orderBy('order')->orderBy('id');
    }

    /**
     * Remove quizzes that never got a question, so abandoned "new quiz" clicks do not pile up.
     */
    public function pruneEmptyQuizzes(?int $keepQuizId = null): void
    {
        $this->quizzes()
            ->doesntHave('assessments')
            ->when($keepQuizId, fn ($query) => $query->where('id', '!=', $keepQuizId))
            ->delete();
    }

    /**
     * Questions saved without a quiz are grouped into the module's first quiz.
     */
    public function adoptOrphanAssessments(): void
    {
        $orphans = $this->assessments()->whereNull('module_quiz_id');

        if (! $orphans->exists()) {
            return;
        }

        $quiz = $this->quizzes()->first() ?? $this->quizzes()->create(['order' => 1]);
        $this->assessments()->whereNull('module_quiz_id')->update(['module_quiz_id' => $quiz->id]);
    }

    public function completions(): HasMany
    {
        return $this->hasMany(ModuleCompletion::class);
    }

    public function completedUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'module_user')->withTimestamps();
    }
}
