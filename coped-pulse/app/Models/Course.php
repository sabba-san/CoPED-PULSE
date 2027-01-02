<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    use HasFactory;

    protected $fillable = [
        'instructor_id',
        'organization_id',
        'title',
        'description',
        'status',
        'course_mode',
        'academic_year',
        'badge',
        'category_logo',
        'billing_type',
        'price',
        'cert_title',
        'cert_url',
        'bundle_title',
        'bundle_url',
        'cover_image_url',
        'cover_zoom',
        'cover_x',
        'cover_y',
        'is_test_version',
        'mod_ceria',
        'free_modules',
    ];

    protected $casts = [
        'status' => 'string',
        'price' => 'decimal:2',
        'is_test_version' => 'boolean',
        'mod_ceria' => 'boolean',
        'free_modules' => 'integer',
    ];

    public function isCommercial(): bool
    {
        return $this->billing_type !== 'free' && (float) $this->price > 0;
    }

    /**
     * How many visible modules anyone can open before enrolling, even without signing in.
     * A free course has none until the instructor sets a number.
     */
    public function freeModuleCount(): int
    {
        $default = match (true) {
            ! $this->isCommercial() => 0,
            $this->course_mode === 'school' => 3,
            default => 2,
        };
        $chosen = $this->free_modules ?? $default;

        return min($chosen, $this->modules()->visible()->count());
    }

    public function hasBulkMaterial(): bool
    {
        return ! empty($this->bundle_url);
    }

    public function hasCertification(): bool
    {
        return ! empty($this->cert_title);
    }

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    public function modules(): HasMany
    {
        return $this->hasMany(Module::class)->orderBy('order');
    }

    public function dates(): HasMany
    {
        return $this->hasMany(CourseDate::class)->orderBy('due_on')->orderBy('id');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class);
    }

    public function learners(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'enrollments')
            ->withPivot('progress', 'enrolled_at', 'completed_at')
            ->wherePivotNull('deleted_at')
            ->withTimestamps();
    }

    public function moduleCompletions(): HasMany
    {
        return $this->hasMany(ModuleCompletion::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(CourseMessage::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * Courses owned by one organization. Local scope (not global) so platform
     * queries stay explicit. Per-user visibility lives in CoursePolicy.
     */
    public function scopeOfOrganization(Builder $query, $organizationId): Builder
    {
        return $query->where('organization_id', $organizationId);
    }
}
