<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionMembership;
use App\Models\InstitutionRoleAssignment;
use App\Models\InstitutionTeachingAssignment;
use App\Models\PlatformRoleAssignment;
use App\Models\User;
use App\Services\ClassTuitionService;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InstitutionAcademicRosterController extends Controller
{
    public function index(Request $request, InstitutionRoleAccess $access): Response
    {
        $institution = $this->currentInstitution($request, $access);
        $studentSearch = trim((string) $request->query('student_search', ''));
        $permissions = $access->permissionsFor($request->user(), $institution, $request);
        $canManageLearners = in_array('institution.students.manage', $permissions, true);

        $teacherIds = InstitutionRoleAssignment::query()
            ->where('institution_id', $institution->id)
            ->where('is_active', true)
            ->whereHas('role', function ($query) use ($institution): void {
                $query->whereJsonContains('permissions', 'reports.submit');

                if ($institution->academic_level !== null) {
                    $query->where(function ($levelQuery) use ($institution): void {
                        $levelQuery->whereNull('available_levels')
                            ->orWhereJsonContains('available_levels', $institution->academic_level);
                    });
                } else {
                    $query->whereNull('available_levels');
                }
            })
            ->pluck('user_id');

        $defaultAdminIds = InstitutionMembership::query()
            ->where('institution_id', $institution->id)
            ->where('status', 'active')
            ->where('is_default', true)
            ->whereHas('user', fn ($query) => $query->where('role', 'admin'))
            ->pluck('user_id');

        $superAdministratorIds = PlatformRoleAssignment::query()
            ->where('role_key', 'super_administrator')
            ->where('is_active', true)
            ->pluck('user_id');

        $staffIds = $teacherIds
            ->merge($defaultAdminIds)
            ->merge($superAdministratorIds)
            ->unique()
            ->values();

        $staff = InstitutionMembership::query()
            ->where('institution_id', $institution->id)
            ->where('status', 'active')
            ->where(fn ($query) => $query->whereIn('user_id', $staffIds)
                ->orWhereHas('user', fn ($user) => $user->where('role', 'instructor')))
            ->with('user:id,name,email')
            ->get()
            ->pluck('user')
            ->filter()
            ->sortBy('name')
            ->values();
        $students = $canManageLearners ? User::students()
            ->active()
            ->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)
                ->where('status', 'active'))
            ->when($studentSearch !== '', function ($query) use ($studentSearch): void {
                $query->where(function ($query) use ($studentSearch): void {
                    $query->where('name', 'like', "%{$studentSearch}%")
                        ->orWhere('email', 'like', "%{$studentSearch}%");
                });
            })
            ->orderBy('name')
            ->limit(50)
            ->get(['id', 'name', 'email']) : collect();
        $requestedEnrollmentStudentId = $request->integer('enrollment_student_id');
        $enrollmentStudentId = $students->contains('id', $requestedEnrollmentStudentId)
            ? (string) $requestedEnrollmentStudentId
            : '';

        return Inertia::render('dashboard/school-rosters/index', [
            'institution' => [
                'name' => $institution->name,
                'academic_level' => $institution->academic_level,
            ],
            'permissions' => $permissions,
            'studentSearch' => $studentSearch,
            'enrollmentStudentId' => $enrollmentStudentId,
            'groupTypes' => $this->groupTypes($institution->academic_level),
            'primaryStages' => $institution->academic_level === 'primary' ? \App\Services\AcademicSubjectCatalog::STAGES : null,
            'primaryCurriculum' => $institution->academic_level === 'primary'
                ? DB::table('institution_curriculum_subjects')->where('institution_id', $institution->id)->orderBy('id')
                    ->get(['academic_group_id', 'code', 'name', 'aggregate_eligible'])->groupBy('academic_group_id')
                : [],
            'periods' => AcademicPeriod::query()
                ->where('institution_id', $institution->id)
                ->latest('starts_on')
                ->get(['id', 'name', 'level', 'starts_on', 'ends_on']),
            'groups' => InstitutionAcademicGroup::query()
                ->where('institution_id', $institution->id)
                ->with('parent:id,name,group_type')
                ->withCount('children')
                ->orderByDesc('is_active')
                ->orderBy('name')
                ->get(),
            'counts' => [
                'groups' => InstitutionAcademicGroup::query()
                    ->where('institution_id', $institution->id)
                    ->where('is_active', true)
                    ->count(),
                'enrollments' => InstitutionAcademicEnrollment::query()
                    ->where('institution_id', $institution->id)
                    ->where('status', 'active')
                    ->count(),
                'assignments' => InstitutionTeachingAssignment::query()
                    ->where('institution_id', $institution->id)
                    ->where('is_active', true)
                    ->count(),
            ],
            'students' => $students,
            'staff' => $staff,
            'subjects' => in_array('institution.academics.manage', $permissions, true)
                ? $this->subjects($institution)->withoutGlobalScope('order')->orderBy('title')
                    ->with(['instructor:id,user_id', 'instructor.user:id,name'])->get(['id', 'title', 'instructor_id'])->map(fn ($subject) => [
                        'id' => $subject->id, 'title' => $subject->title,
                        'teacher_id' => $subject->instructor?->user_id, 'teacher_name' => $subject->instructor?->user?->name,
                    ])
                : [],
            'enrollments' => $canManageLearners ? InstitutionAcademicEnrollment::query()
                ->where('institution_id', $institution->id)
                ->with([
                    'student:id,name,email',
                    'academicGroup:id,name,group_type',
                    'academicPeriod:id,name',
                ])
                ->latest('id')
                ->limit(100)
                ->get() : [],
            'assignments' => in_array('institution.academics.manage', $permissions, true) ? InstitutionTeachingAssignment::query()
                ->where('institution_id', $institution->id)
                ->with([
                    'teacher:id,name',
                    'academicPeriod:id,name',
                    'lmsCourse:id,title',
                ])
                ->where('is_active', true)
                ->orderBy('learning_area')->orderBy('group_name_snapshot')
                ->get() : [],
        ]);
    }

    public function storeGroup(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $groupTypes = $this->groupTypes($institution->academic_level);

        if ($groupTypes === []) {
            throw ValidationException::withMessages([
                'institution_level' => 'Choose the institution level before creating academic groups.',
            ]);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'group_type' => ['required', 'string', Rule::in(array_column($groupTypes, 'value'))],
            'parent_id' => ['nullable', 'integer'],
        ]);

        $name = trim($data['name']);
        if ($name === '') {
            throw ValidationException::withMessages([
                'name' => 'Enter a name for this academic group.',
            ]);
        }

        $definition = collect($groupTypes)->firstWhere('value', $data['group_type']);
        $parent = null;
        if ($definition['parent_type'] !== null) {
            if (empty($data['parent_id'])) {
                throw ValidationException::withMessages([
                    'parent_id' => 'Choose the required parent group.',
                ]);
            }

            $parent = InstitutionAcademicGroup::query()
                ->where('institution_id', $institution->id)
                ->where('is_active', true)
                ->where('group_type', $definition['parent_type'])
                ->findOrFail($data['parent_id'] ?? 0);
        } elseif (! empty($data['parent_id'])) {
            throw ValidationException::withMessages([
                'parent_id' => 'This group type must be a top-level academic group.',
            ]);
        }

        $duplicate = InstitutionAcademicGroup::query()
            ->where('institution_id', $institution->id)
            ->where('group_type', $data['group_type'])
            ->where('name', $name)
            ->when(
                $parent,
                fn ($query) => $query->where('parent_id', $parent->id),
                fn ($query) => $query->whereNull('parent_id'),
            )
            ->exists();

        if ($duplicate) {
            throw ValidationException::withMessages([
                'name' => 'A group with this name and parent already exists.',
            ]);
        }

        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        DB::transaction(function () use ($institution, $actor, $data, $name, $parent): void {
            $group = InstitutionAcademicGroup::query()->create([
                'institution_id' => $institution->id,
                'parent_id' => $parent?->id,
                'name' => $name,
                'group_type' => $data['group_type'],
                'level_snapshot' => $institution->academic_level,
                'is_active' => true,
            ]);

            $this->audit($institution, $actor, null, 'academic_group.created', [
                'group_id' => $group->id,
                'group_name' => $group->name,
                'group_type' => $group->group_type,
                'parent_id' => $group->parent_id,
                'level_snapshot' => $group->level_snapshot,
            ]);
        });

        return back()->with('success', 'Academic group created.');
    }

    public function storeEnrollment(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'academic_period_id' => ['required', 'integer'],
            'academic_group_id' => ['required', 'integer'],
            'admission_number' => ['nullable', 'string', 'max:40'],
            'sex' => ['nullable', 'string', 'max:20'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $student = User::students()
            ->active()
            ->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)
                ->where('status', 'active'))
            ->findOrFail($data['student_id']);
        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($data['academic_period_id']);
        $group = InstitutionAcademicGroup::query()
            ->where('institution_id', $institution->id)
            ->where('is_active', true)
            ->findOrFail($data['academic_group_id']);

        if ($group->level_snapshot !== $period->level) {
            throw ValidationException::withMessages([
                'academic_group_id' => 'The academic group and period use different institution levels.',
            ]);
        }

        if ($group->children()->where('institution_id', $institution->id)->where('is_active', true)->exists()) {
            throw ValidationException::withMessages([
                'academic_group_id' => 'Enroll learners in a class, stream, programme, or cohort leaf group.',
            ]);
        }

        if (InstitutionAcademicEnrollment::query()
            ->where('institution_id', $institution->id)
            ->where('academic_period_id', $period->id)
            ->where('student_id', $student->id)
            ->exists()) {
            throw ValidationException::withMessages([
                'student_id' => 'This learner already has an enrollment for the selected academic period.',
            ]);
        }

        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        DB::transaction(function () use ($institution, $actor, $student, $period, $group, $data): void {
            AcademicPeriod::query()->lockForUpdate()->findOrFail($period->id);
            $enrollment = InstitutionAcademicEnrollment::query()->create([
                'institution_id' => $institution->id,
                'academic_period_id' => $period->id,
                'academic_group_id' => $group->id,
                'student_id' => $student->id,
                'enrolled_by' => $actor->id,
                'status' => 'active',
                'period_name_snapshot' => $period->name,
                'level_snapshot' => $period->level,
                'group_name_snapshot' => $group->name,
                'group_type_snapshot' => $group->group_type,
                'admission_number' => $data['admission_number'] ?? null,
                'sex' => $data['sex'] ?? null,
            ]);
            app(ClassTuitionService::class)->charge($enrollment);

            $this->audit($institution, $actor, $student->id, 'academic_enrollment.created', [
                'enrollment_id' => $enrollment->id,
                'period_id' => $period->id,
                'period_name' => $period->name,
                'group_id' => $group->id,
                'group_name' => $group->name,
                'level_snapshot' => $period->level,
            ]);
        });

        return back()->with('success', 'Learner enrolled in the academic group.');
    }

    public function linkGuardian(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $data = $request->validate(['student_id' => ['required', 'integer'], 'guardian_email' => ['required', 'email', 'max:255'],
            'remove' => ['sometimes', 'boolean']]);
        $members = User::query()->whereHas('institutionMemberships', fn ($query) => $query
            ->where('institution_id', $institution->id)->where('status', 'active'));
        $student = (clone $members)->students()->findOrFail($data['student_id']);
        $guardian = $members->where('email', $data['guardian_email'])->firstOrFail();
        abort_if($student->id === $guardian->id, 422, 'A learner cannot be linked to their own account.');
        $link = ['institution_id' => $institution->id, 'guardian_id' => $guardian->id, 'student_id' => $student->id];
        DB::transaction(function () use ($request, $institution, $student, $link, $data): void {
            if ($data['remove'] ?? false) {
                DB::table('institution_guardian_learners')->where($link)->delete();
            } else {
                DB::table('institution_guardian_learners')->upsert($link, array_keys($link), ['guardian_id']);
            }
            $this->audit($institution, $request->user(), $student->id, ($data['remove'] ?? false) ? 'guardian.unlinked' : 'guardian.linked',
                ['guardian_id' => $link['guardian_id']]);
        });

        return back()->with('success', ($data['remove'] ?? false) ? 'Guardian access removed.' : 'Guardian linked to this learner.');
    }

    public function storeTeachingAssignment(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $data = $request->validate([
            'teacher_user_id' => ['required', 'integer'],
            'academic_period_id' => ['required', 'integer'],
            'academic_group_id' => ['required', 'integer'],
            'learning_area' => ['required', 'string', 'max:100'],
            'course_code' => [$institution->academic_level === 'tertiary' ? 'required' : 'nullable', 'string', 'max:30'],
            'lms_course_id' => ['nullable', 'integer', 'min:1'],
            'include_in_total' => ['sometimes', 'boolean'],
            'include_in_aggregate' => ['sometimes', 'boolean'],
        ]);

        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($data['academic_period_id']);
        $group = InstitutionAcademicGroup::query()
            ->where('institution_id', $institution->id)
            ->where('is_active', true)
            ->findOrFail($data['academic_group_id']);

        if ($group->level_snapshot !== $period->level) {
            throw ValidationException::withMessages([
                'academic_group_id' => 'The academic group and period use different institution levels.',
            ]);
        }

        if ($group->children()->where('institution_id', $institution->id)->where('is_active', true)->exists()) {
            throw ValidationException::withMessages([
                'academic_group_id' => 'Assign teachers to a class, stream, programme, or cohort leaf group.',
            ]);
        }

        $teacher = User::query()
            ->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)
                ->where('status', 'active'))
            ->findOrFail($data['teacher_user_id']);

        if ($teacher->role !== 'instructor' && ! $access->hasPermission($teacher, 'reports.submit', $institution)) {
            throw ValidationException::withMessages([
                'teacher_user_id' => 'Assign a staff member with academic result submission permission.',
            ]);
        }

        $learningArea = trim($data['learning_area']);
        if ($learningArea === '') {
            throw ValidationException::withMessages([
                'learning_area' => 'Enter the subject, learning area, or course unit.',
            ]);
        }

        $activeAreaKey = Str::lower($learningArea);
        $courseId = isset($data['lms_course_id']) ? (int) $data['lms_course_id'] : null;
        if ($courseId) {
            $this->subjects($institution)->findOrFail($courseId);
        }
        if (InstitutionTeachingAssignment::query()
            ->where('institution_id', $institution->id)
            ->where('academic_period_id', $period->id)
            ->where('academic_group_id', $group->id)
            ->where('active_area_key', $activeAreaKey)
            ->exists()) {
            throw ValidationException::withMessages([
                'learning_area' => 'This class already has that subject in the selected term. Open the existing row under Assigned teachers to link the approved subject.',
            ]);
        }

        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        DB::transaction(function () use ($institution, $actor, $teacher, $period, $group, $learningArea, $activeAreaKey, $data, $courseId): void {
            AcademicPeriod::query()->lockForUpdate()->findOrFail($period->id);
            // Exams and marks belong to the class subject, even when its teacher changes.
            $previous = InstitutionTeachingAssignment::query()
                ->where('institution_id', $institution->id)
                ->where('academic_period_id', $period->id)
                ->where('academic_group_id', $group->id)
                ->where('is_active', false)
                ->latest('id')->lockForUpdate()->get()
                ->first(fn ($row) => Str::lower(trim($row->learning_area)) === $activeAreaKey);
            $resume = $previous && ($previous->markSubmissions()->exists()
                || \App\Models\InstitutionPhysicalExam::where('teaching_assignment_id', $previous->id)->exists());
            $assignment = $resume ? $previous : new InstitutionTeachingAssignment;
            $previousTeacher = $assignment->teacher_user_id;
            if ($resume) {
                $courseId ??= $assignment->lms_course_id;
            }
            $this->ensureSubjectLinkAvailable($period->id, $courseId);
            $assignment->fill([
                'institution_id' => $institution->id,
                'academic_period_id' => $period->id,
                'academic_group_id' => $group->id,
                'teacher_user_id' => $teacher->id,
                'assigned_by' => $actor->id,
                'learning_area' => $learningArea,
                'course_code' => $data['course_code'] ?? $assignment->course_code,
                'lms_course_id' => $courseId,
                'include_in_total' => $resume ? $assignment->include_in_total : ($data['include_in_total'] ?? true),
                'include_in_aggregate' => $resume ? $assignment->include_in_aggregate : ($data['include_in_aggregate'] ?? true),
                'active_area_key' => $activeAreaKey,
                'period_name_snapshot' => $period->name,
                'level_snapshot' => $period->level,
                'group_name_snapshot' => $group->name,
                'is_active' => true,
            ])->save();

            DB::afterCommit(fn () => app(\App\Services\NotificationAudienceService::class)->academicUpdate(
                $teacher,
                'New subject assignment',
                "{$learningArea} · {$group->name} · {$period->name}. Open your assigned subjects to start.",
                route('school-academics.reports.index', ['task' => 'marks', 'sheet_assignment' => $assignment->id], false),
            ));

            $this->audit($institution, $actor, $teacher->id, $resume ? 'teaching_assignment.reassigned' : 'teaching_assignment.created', [
                'previous_teacher_id' => $previousTeacher,
                'assignment_id' => $assignment->id,
                'period_id' => $period->id,
                'period_name' => $period->name,
                'group_id' => $group->id,
                'group_name' => $group->name,
                'learning_area' => $learningArea,
                'course_code' => $assignment->course_code,
            ]);
        });

        return back()->with('success', 'Teacher assigned to the academic group and learning area.');
    }

    public function deactivateGroup(
        Request $request,
        InstitutionAcademicGroup $group,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $institution = $this->currentInstitution($request, $access);
        $group = InstitutionAcademicGroup::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($group->id);

        if ($group->children()->where('institution_id', $institution->id)->where('is_active', true)->exists()) {
            throw ValidationException::withMessages([
                'group' => 'Deactivate active child groups before deactivating this group.',
            ]);
        }

        if ($group->enrollments()
            ->where('status', 'active')
            ->whereHas('academicPeriod', fn ($query) => $query->whereDate('ends_on', '>=', now()->toDateString()))
            ->exists()) {
            throw ValidationException::withMessages([
                'group' => 'A group with current or future learner enrollments cannot be deactivated.',
            ]);
        }

        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        DB::transaction(function () use ($institution, $actor, $group): void {
            $group->update(['is_active' => false]);
            $group->teachingAssignments()->where('is_active', true)->update([
                'is_active' => false,
                'active_area_key' => null,
            ]);

            $this->audit($institution, $actor, null, 'academic_group.deactivated', [
                'group_id' => $group->id,
                'group_name' => $group->name,
            ]);
        });

        return back()->with('success', 'Academic group deactivated. Historical enrollments remain unchanged.');
    }

    private function subjects(Institution $institution): \Illuminate\Database\Eloquent\Builder
    {
        return \Modules\Course\Models\Course::query()->where('status', 'approved')
            ->whereHas('instructor.user.institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)->where('status', 'active'));
    }

    public function setPrimaryStage(Request $request, InstitutionAcademicGroup $group, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($group->institution_id === $institution->id && $group->is_active
            && $group->level_snapshot === 'primary' && $institution->academic_level === 'primary', 404);
        $data = $request->validate(['stage' => ['nullable', Rule::in(array_keys(\App\Services\AcademicSubjectCatalog::STAGES))]]);
        $group->forceFill(['primary_stage' => $data['stage'] ?? null])->save();

        return back()->with('success', 'Class stage saved.');
    }

    public function linkSubject(Request $request, InstitutionTeachingAssignment $assignment, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($assignment->institution_id === $institution->id && $assignment->is_active, 404);
        $data = $request->validate(['lms_course_id' => ['nullable', 'integer', 'min:1']]);
        $courseId = isset($data['lms_course_id']) ? (int) $data['lms_course_id'] : null;
        if ($courseId !== null) {
            $this->subjects($institution)->findOrFail($courseId);
        }

        DB::transaction(function () use ($request, $assignment, $institution, $courseId): void {
            AcademicPeriod::query()->lockForUpdate()->findOrFail($assignment->academic_period_id);
            $locked = InstitutionTeachingAssignment::query()->lockForUpdate()->findOrFail($assignment->id);
            abort_unless($locked->is_active, 404);
            if ($locked->lms_course_id === $courseId) {
                return;
            }
            $hasRegistrations = $locked->lms_course_id && InstitutionAcademicEnrollment::query()
                ->where('institution_id', $institution->id)
                ->where('academic_period_id', $locked->academic_period_id)
                ->where('academic_group_id', $locked->academic_group_id)
                ->whereHas('subjects', fn ($subjects) => $subjects->whereKey($locked->lms_course_id))->exists();
            if ($locked->lms_course_id && ($hasRegistrations || $locked->markSubmissions()->exists())) {
                throw ValidationException::withMessages(['lms_course_id' => 'This subject already has registrations or marks. Keep its link for this period.']);
            }
            $this->ensureSubjectLinkAvailable($locked->academic_period_id, $courseId, $locked->id);
            $locked->update(['lms_course_id' => $courseId]);
            $this->audit($institution, $request->user(), $locked->teacher_user_id, 'teaching_assignment.subject_linked', [
                'assignment_id' => $locked->id, 'lms_course_id' => $courseId,
            ]);
        });

        return back()->with('success', $courseId ? 'Subject linked to the teaching assignment.' : 'Subject link removed.');
    }

    private function ensureSubjectLinkAvailable(int $periodId, ?int $courseId, ?int $except = null): void
    {
        if ($courseId === null) {
            return;
        }
        $linked = InstitutionTeachingAssignment::query()->where('academic_period_id', $periodId)
            ->where('is_active', true)->where('lms_course_id', $courseId)
            ->when($except, fn ($query) => $query->whereKeyNot($except))
            ->with(['teacher:id,name', 'academicPeriod:id,name', 'lmsCourse:id,title'])->first();
        if ($linked) {
            throw ValidationException::withMessages(['lms_course_id' =>
                "{$linked->lmsCourse->title} is already assigned to {$linked->teacher->name} for {$linked->group_name_snapshot} in {$linked->academicPeriod->name}. "
                .'Use that assignment to create the exam in Academic reports → Exams & marks.',
            ]);
        }
    }

    public function deactivateTeachingAssignment(
        Request $request,
        InstitutionTeachingAssignment $assignment,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $institution = $this->currentInstitution($request, $access);
        $assignment = InstitutionTeachingAssignment::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($assignment->id);
        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        DB::transaction(function () use ($institution, $actor, $assignment): void {
            $assignment = InstitutionTeachingAssignment::where('institution_id', $institution->id)
                ->where('is_active', true)->where('teacher_user_id', $assignment->teacher_user_id)
                ->lockForUpdate()->findOrFail($assignment->id);
            $assignment->update([
                'is_active' => false,
                'active_area_key' => null,
            ]);

            // Remove stale subject links from both the bell and the paginated notification history.
            $assignment->teacher?->notifications()
                ->where('type', \App\Notifications\CourseActivityNotification::class)
                ->where('data', 'like', '%sheet_assignment%')
                ->each(function ($notification) use ($assignment): void {
                    $url = $notification->data['url'] ?? '';
                    parse_str((string) parse_url($url, PHP_URL_QUERY), $params);
                    if (($params['sheet_assignment'] ?? null) === (string) $assignment->id) {
                        $notification->update(['data' => [
                            'title' => 'Teaching assignment ended',
                            'body' => 'This marksheet is no longer assigned to you.',
                            'url' => route('dashboard', [], false),
                        ], 'read_at' => now()]);
                    }
                });

            $this->audit($institution, $actor, $assignment->teacher_user_id, 'teaching_assignment.deactivated', [
                'assignment_id' => $assignment->id,
                'period_id' => $assignment->academic_period_id,
                'group_id' => $assignment->academic_group_id,
                'learning_area' => $assignment->learning_area,
            ]);
        });

        return back()->with('success', 'Teacher unassigned.');
    }

    /**
     * @return list<array{value: string, label: string, parent_type: string|null}>
     */
    private function groupTypes(?string $level): array
    {
        return match ($level) {
            'primary' => [
                ['value' => 'class', 'label' => 'Class', 'parent_type' => null],
                ['value' => 'stream', 'label' => 'Stream', 'parent_type' => 'class'],
            ],
            'secondary' => [
                ['value' => 'form', 'label' => 'Form', 'parent_type' => null],
                ['value' => 'stream', 'label' => 'Stream', 'parent_type' => 'form'],
            ],
            'tertiary' => [
                ['value' => 'department', 'label' => 'Department', 'parent_type' => null],
                ['value' => 'programme', 'label' => 'Programme', 'parent_type' => 'department'],
                ['value' => 'cohort', 'label' => 'Year / Cohort', 'parent_type' => 'programme'],
            ],
            default => [],
        };
    }

    /**
     * @param  array<string, mixed>  $details
     */
    private function audit(
        Institution $institution,
        User $actor,
        ?int $subjectUserId,
        string $action,
        array $details,
    ): void {
        InstitutionAuditLog::query()->create([
            'institution_id' => $institution->id,
            'actor_user_id' => $actor->id,
            'subject_user_id' => $subjectUserId,
            'action' => $action,
            'details' => $details,
            'created_at' => now(),
        ]);
    }

    private function currentInstitution(Request $request, InstitutionRoleAccess $access): Institution
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $membership = $access->currentMembership($user, $request);
        abort_unless($membership?->institution instanceof Institution, 403);

        return $membership->institution;
    }
}
