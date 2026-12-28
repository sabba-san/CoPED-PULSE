<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Enrollment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'course_id',
        'progress',
        'enrolled_at',
        'completed_at',
    ];

    protected $casts = [
        'progress' => 'decimal:2',
        'enrolled_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function isCompleted(): bool
    {
        return ! is_null($this->completed_at);
    }

    /**
     * Whether the learner has completed every visible module of the enrolled course.
     * Hidden modules cannot be opened, so they never count.
     */
    public function hasCompletedAllModules(): bool
    {
        $visibleModuleIds = Module::where('course_id', $this->course_id)->visible()->pluck('id');

        $doneModules = ModuleCompletion::where('user_id', $this->user_id)
            ->whereIn('module_id', $visibleModuleIds)
            ->count();

        return $doneModules >= $visibleModuleIds->count();
    }

    /**
     * The final assessment opens once every visible module is done, and stays open after completion.
     */
    public function canTakeFinalAssessment(): bool
    {
        return $this->isCompleted() || $this->hasCompletedAllModules();
    }

    public function scopeCompleted($query)
    {
        return $query->whereNotNull('completed_at');
    }

    public function scopeInProgress($query)
    {
        return $query->whereNull('completed_at');
    }
}
