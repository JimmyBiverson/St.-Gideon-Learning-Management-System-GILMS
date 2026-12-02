<?php

namespace App\Models;

use App\Notifications\VerifyEmailNotification;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\DatabaseNotificationCollection;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Schema;
use Modules\Course\Models\Course;
use Modules\Course\Models\CourseEnrollment;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

/**
 * @property DatabaseNotificationCollection $unreadNotifications
 * @property DatabaseNotificationCollection $notifications
 * @property string|null $user_type
 * @property int|null $instructor_id
 */
class User extends Authenticatable implements HasMedia, MustVerifyEmail
{
    use HasFactory, InteractsWithMedia, Notifiable;

    protected static function booted(): void
    {
        static::created(function (User $user): void {
            if (! Schema::hasTable('institutions') || ! Schema::hasTable('institution_memberships')) {
                return;
            }

            if ($user->institutionMemberships()->exists()) {
                return;
            }

            $institutions = Institution::query()
                ->where('status', 'active')
                ->limit(2)
                ->get(['id']);

            if ($institutions->count() !== 1) {
                return;
            }

            InstitutionMembership::query()->create([
                'institution_id' => $institutions->first()->id,
                'user_id' => $user->id,
                'status' => 'active',
                'is_default' => true,
            ]);
        });
    }

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'status',
        'photo',
        'google_id',
        'social_links',
        'email_verified_at',
        'instructor_id',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'google_access_token',
        'google_refresh_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'social_links' => 'array',
        'status' => 'integer',
    ];

    protected function photo(): Attribute
    {
        return Attribute::make(get: fn (?string $value): ?string => app(\App\Services\BrandingService::class)->url($value));
    }

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(Instructor::class);
    }

    public function institutionMemberships(): HasMany
    {
        return $this->hasMany(InstitutionMembership::class);
    }

    public function institutions(): BelongsToMany
    {
        return $this->belongsToMany(Institution::class, 'institution_memberships')
            ->withPivot(['status', 'is_default'])
            ->withTimestamps();
    }

    public function institutionRoleAssignments(): HasMany
    {
        return $this->hasMany(InstitutionRoleAssignment::class);
    }

    public function platformRoleAssignments(): HasMany
    {
        return $this->hasMany(PlatformRoleAssignment::class);
    }

    public function instructorCourses(): HasManyThrough
    {
        return $this->hasManyThrough(Course::class, Instructor::class, 'user_id', 'instructor_id')
            ->where('courses.status', 'approved');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(CourseEnrollment::class);
    }

    public function academicEnrollments(): HasMany
    {
        return $this->hasMany(InstitutionAcademicEnrollment::class, 'student_id');
    }

    public function teachingAssignments(): HasMany
    {
        return $this->hasMany(InstitutionTeachingAssignment::class, 'teacher_user_id');
    }

    public function sendEmailVerificationNotification()
    {
        $this->notify(new VerifyEmailNotification);
    }

    // ==================== Query Scopes ====================

    /**
     * Scope to filter admin users
     */
    public function scopeAdmins(Builder $query): Builder
    {
        return $query->where('role', 'admin');
    }

    /**
     * Scope to filter instructor users
     */
    public function scopeInstructors(Builder $query): Builder
    {
        return $query->where('role', 'instructor');
    }

    /**
     * Scope to filter student users
     */
    public function scopeStudents(Builder $query): Builder
    {
        return $query->where('role', 'student');
    }

    /**
     * Scope to filter active users
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 1);
    }

    /**
     * Scope to filter inactive/suspended users
     */
    public function scopeInactive(Builder $query): Builder
    {
        return $query->where('status', 0);
    }

    /**
     * Scope to filter verified users
     */
    public function scopeVerified(Builder $query): Builder
    {
        return $query->whereNotNull('email_verified_at');
    }

    /**
     * Scope to filter unverified users
     */
    public function scopeUnverified(Builder $query): Builder
    {
        return $query->whereNull('email_verified_at');
    }

    /**
     * Scope to filter by role
     */
    public function scopeOfRole(Builder $query, string $role): Builder
    {
        return $query->where('role', $role);
    }
}
