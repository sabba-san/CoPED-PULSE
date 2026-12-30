<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ModuleQuiz extends Model
{
    use HasFactory;

    protected $fillable = [
        'module_id',
        'title',
        'order',
    ];

    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class);
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class)->orderBy('id');
    }
}
