<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Validation\ValidationException;

class Lesson extends Model
{
    use HasFactory;

    protected $fillable = [
        'module_id',
        'title',
        'content_type',
        'content_url',
        'content',
        'transcript',
        'order',
        'duration',
        'is_hidden',
        'checkpoints',
    ];

    protected $with = ['assignment'];

    protected static function booted(): void
    {
        static::deleting(function (Lesson $lesson): void {
            Assignment::where('lesson_id', $lesson->id)->get()->each->delete();
        });
    }

    protected $casts = [
        'checkpoints' => 'array',
        'order' => 'integer',
        'duration' => 'integer',
        'is_hidden' => 'boolean',
    ];

    /**
     * Validation rules for optional in-video quiz checkpoints.
     *
     * @return array<string, array<int, string>>
     */
    public static function checkpointRules(): array
    {
        return [
            'checkpoints' => ['nullable', 'array', 'max:20'],
            'checkpoints.*.time' => ['required', 'integer', 'min:0', 'max:86400'],
            'checkpoints.*.question' => ['required', 'string', 'max:500'],
            'checkpoints.*.option_a' => ['required', 'string', 'max:255'],
            'checkpoints.*.option_b' => ['required', 'string', 'max:255'],
            'checkpoints.*.option_c' => ['nullable', 'string', 'max:255'],
            'checkpoints.*.option_d' => ['nullable', 'string', 'max:255'],
            'checkpoints.*.correct_option' => ['required', 'in:a,b,c,d'],
        ];
    }

    /**
     * Order validated checkpoints by time and drop empty options. Returns null when there are none.
     *
     * @param  array<int, array<string, mixed>>|null  $checkpoints
     * @return array<int, array<string, mixed>>|null
     *
     * @throws ValidationException
     */
    public static function normalizeCheckpoints(?array $checkpoints): ?array
    {
        $normalized = collect($checkpoints ?? [])
            ->map(fn (array $checkpoint): array => [
                'time' => (int) $checkpoint['time'],
                'question' => $checkpoint['question'],
                'option_a' => $checkpoint['option_a'],
                'option_b' => $checkpoint['option_b'],
                'option_c' => $checkpoint['option_c'] ?? null,
                'option_d' => $checkpoint['option_d'] ?? null,
                'correct_option' => $checkpoint['correct_option'],
            ])
            ->sortBy('time')
            ->values()
            ->all();

        foreach ($normalized as $checkpoint) {
            if (blank($checkpoint['option_'.$checkpoint['correct_option']])) {
                throw ValidationException::withMessages([
                    'checkpoints' => 'The correct answer must be one of the filled-in options.',
                ]);
            }
        }

        return $normalized === [] ? null : $normalized;
    }

    /**
     * Subtopics learners can see: not hidden themselves.
     */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_hidden', false);
    }

    public function module()
    {
        return $this->belongsTo(Module::class);
    }

    /** The assignment when this subtopic is itself an assignment (not one of its extra materials). */
    public function assignment(): HasOne
    {
        return $this->hasOne(Assignment::class)->whereNull('lesson_material_id');
    }

    public function materials(): HasMany
    {
        return $this->hasMany(LessonMaterial::class)->orderBy('order')->orderBy('id');
    }

    public function completions(): HasMany
    {
        return $this->hasMany(LessonCompletion::class);
    }
}
