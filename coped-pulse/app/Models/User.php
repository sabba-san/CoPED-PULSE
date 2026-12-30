<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'phone', 'profile_photo_path', 'password', 'role', 'daily_goal_items', 'preferred_course_group'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $appends = ['profile_photo_url'];

    const ROLE_STAFF = 'staff';

    const ROLE_LEARNER = 'learner';

    const ROLE_COORDINATOR = 'coordinator';

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isStaff(): bool
    {
        return $this->role === self::ROLE_STAFF;
    }

    public function isCoordinator(): bool
    {
        return $this->role === self::ROLE_COORDINATOR;
    }

    public function isStaffOrCoordinator(): bool
    {
        return in_array($this->role, [self::ROLE_STAFF, self::ROLE_COORDINATOR], true);
    }

    public function isLearner(): bool
    {
        return $this->role === self::ROLE_LEARNER;
    }

    public function getProfilePhotoUrlAttribute(): ?string
    {
        return $this->profile_photo_path
            ? Storage::disk('public')->url($this->profile_photo_path)
            : null;
    }

    /**
     * Platform staff (no organization) administer the whole marketplace.
     * Partner instructors always belong to an organization.
     */
    public function isPlatformStaff(): bool
    {
        return $this->isStaff() && is_null($this->organization_id);
    }

    public function scopeStaff($query)
    {
        return $query->where('role', self::ROLE_STAFF);
    }

    public function scopeCoordinator($query)
    {
        return $query->where('role', self::ROLE_COORDINATOR);
    }

    public function scopeLearner($query)
    {
        return $query->where('role', self::ROLE_LEARNER);
    }

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class, 'instructor_id');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function coursePayments(): HasMany
    {
        return $this->hasMany(CoursePayment::class);
    }

    public function hasPaidFor(Course $course): bool
    {
        return $this->coursePayments()
            ->where('course_id', $course->id)
            ->where('status', 'sandbox_success')
            ->exists();
    }

    public function moduleCompletions(): HasMany
    {
        return $this->hasMany(ModuleCompletion::class);
    }

    public function completedModules(): BelongsToMany
    {
        return $this->belongsToMany(Module::class, 'module_user')->withTimestamps();
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
