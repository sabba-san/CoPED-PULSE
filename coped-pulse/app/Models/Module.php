<?php

namespace App\Models;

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
    ];

    protected $casts = [
        'order' => 'integer',
        'content_type' => 'string',
        'duration' => 'integer',
        'interactive_modes' => 'array',
    ];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('order');
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class);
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
