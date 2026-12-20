<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ForumPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'module_id',
        'lesson_id',
        'user_id',
        'parent_id',
        'body',
    ];

    /**
     * Post the instructor's prompt as the opening message of a forum, unless the same message is already there.
     */
    public static function postPrompt(Module $module, ?Lesson $lesson, User $author, string $body): self
    {
        return self::firstOrCreate([
            'module_id' => $module->id,
            'lesson_id' => $lesson?->id,
            'user_id' => $author->id,
            'parent_id' => null,
            'body' => trim($body),
        ], ['course_id' => $module->course_id]);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function replies(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }
}
