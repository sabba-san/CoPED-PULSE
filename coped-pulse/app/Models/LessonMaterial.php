<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * An extra material (video, PDF, link) attached to a subtopic, shown after its primary material.
 */
class LessonMaterial extends Model
{
    use HasFactory;

    protected $fillable = [
        'lesson_id',
        'title',
        'content_type',
        'content_url',
        'order',
        'checkpoints',
    ];

    protected $with = ['assignment'];

    protected static function booted(): void
    {
        static::deleting(function (LessonMaterial $material): void {
            Assignment::where('lesson_material_id', $material->id)->get()->each->delete();
        });
    }

    protected $casts = [
        'checkpoints' => 'array',
        'order' => 'integer',
    ];

    public function assignment(): HasOne
    {
        return $this->hasOne(Assignment::class, 'lesson_material_id');
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
