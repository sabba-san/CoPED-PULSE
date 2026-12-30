<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CourseDate extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'title',
        'description',
        'due_on',
    ];

    protected $casts = [
        'due_on' => 'date:Y-m-d',
    ];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }
}
