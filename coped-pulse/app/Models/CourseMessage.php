<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CourseMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'sender_id',
        'recipient_id',
        'body',
        'read_at',
    ];

    protected $casts = [
        'read_at' => 'datetime',
    ];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function recipient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recipient_id');
    }

    /**
     * Broadcasts plus direct messages sent to or by the given staff members.
     *
     * @param  array<int, int|null>  $staffIds
     */
    public function scopeVisibleToStaff(Builder $query, array $staffIds): Builder
    {
        $staffIds = array_values(array_filter($staffIds));

        return $query->where(fn (Builder $visible) => $visible
            ->whereNull('recipient_id')
            ->orWhereIn('sender_id', $staffIds)
            ->orWhereIn('recipient_id', $staffIds));
    }

    public function isGroupMessage(): bool
    {
        return $this->recipient_id === null;
    }

    public function isDirectMessage(): bool
    {
        return $this->recipient_id !== null;
    }
}
