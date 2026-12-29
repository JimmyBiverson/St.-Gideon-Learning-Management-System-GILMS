<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionAdmissionApplication;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionMembership;
use App\Models\User;
use App\Notifications\CourseActivityNotification;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InstitutionAdmissionsController extends Controller
{
    public function index(Request $request, InstitutionRoleAccess $access): Response
    {
        $institution = $this->currentPrimaryInstitution($request, $access);
        $filters = $request->validate([
            'student_search' => ['nullable', 'string', 'max:100'],
        ]);
        $studentSearch = trim((string) ($filters['student_search'] ?? ''));
        $canLinkLearners = $access->hasPermission($request->user(), 'institution.students.manage', $institution, $request);

        return Inertia::render('dashboard/school-admissions/index', [
            'institution' => [
                'id' => $institution->id,
                'name' => $institution->name,
                'slug' => $institution->slug,
            ],
            'profile' => $institution->admissions_profile ?? $this->emptyProfile(),
            'studentSearch' => $studentSearch,
            'canLinkLearners' => $canLinkLearners,
            'applications' => $institution->admissionApplications()
                ->with(['linkedStudent:id,name,email', 'reviewer:id,name'])
                ->latest('id')
                ->paginate(25)
                ->withQueryString()
                ->through(fn (InstitutionAdmissionApplication $application): array => [
                    'id' => $application->id,
                    'applicant_name' => $application->applicant_name,
                    'guardian_name' => $application->guardian_name,
                    'guardian_phone' => $application->guardian_phone,
                    'guardian_email' => $application->guardian_email,
                    'requested_class' => $application->requested_class,
                    'previous_school' => $application->previous_school,
                    'interview_fee_ugx' => $application->interview_fee_ugx,
                    'interview_fee_paid' => $application->interview_fee_paid,
                    'guardian_present' => $application->guardian_present,
                    'required_documents_snapshot' => $application->required_documents_snapshot ?? [],
                    'document_statuses' => $application->document_statuses ?? [],
                    'status' => $application->status,
                    'decision_note' => $application->decision_note,
                    'linked_student' => $application->linkedStudent
                        ? ['id' => $application->linkedStudent->id, 'name' => $application->linkedStudent->name, 'email' => $application->linkedStudent->email]
                        : null,
                    'reviewer' => $application->reviewer
                        ? ['name' => $application->reviewer->name]
                        : null,
                    'created_at' => $application->created_at?->toDateTimeString(),
                ]),
            'students' => $canLinkLearners ? User::students()
                ->active()
                ->whereHas('institutionMemberships', fn ($query) => $query
                    ->where('institution_id', $institution->id)
                    ->where('status', 'active'))
                ->when($studentSearch !== '', fn ($query) => $query->where(function ($query) use ($studentSearch): void {
                    $query->where('name', 'like', "%{$studentSearch}%")
                        ->orWhere('email', 'like', "%{$studentSearch}%");
                }))
                ->orderBy('name')
                ->limit(50)
                ->get(['id', 'name', 'email']) : [],
            'periods' => AcademicPeriod::query()
                ->where('institution_id', $institution->id)
                ->latest('starts_on')
                ->get(['id', 'name', 'level']),
            'groups' => InstitutionAcademicGroup::query()
                ->where('institution_id', $institution->id)
                ->where('is_active', true)
                ->whereDoesntHave('children', fn ($query) => $query
                    ->where('institution_id', $institution->id)
                    ->where('is_active', true))
                ->orderBy('name')
                ->get(['id', 'name', 'group_type', 'level_snapshot']),
        ]);
    }

    public function updateProfile(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentPrimaryInstitution($request, $access);
        $data = $request->validate([
            'is_open' => ['required', 'boolean'],
            'address' => ['nullable', 'string', 'max:200'],
            'telephone' => ['nullable', 'string', 'max:100'],
            'opening_days' => ['nullable', 'string', 'max:100'],
            'opening_hours' => ['nullable', 'string', 'max:100'],
            'interview_fee_ugx' => ['required', 'integer', 'min:0', 'max:99999999'],
            'classes' => [
                Rule::requiredIf($request->boolean('is_open')),
                'array',
                'min:'.($request->boolean('is_open') ? 1 : 0),
                'max:30',
            ],
            'classes.*.name' => ['required', 'string', 'max:100', 'distinct:ignore_case'],
            'classes.*.fee_ugx' => ['required', 'integer', 'min:0', 'max:99999999'],
            'classes.*.uniform' => ['nullable', 'string', 'max:200'],
            'required_documents' => ['nullable', 'array', 'max:20'],
            'required_documents.*' => ['required', 'string', 'max:160', 'distinct:ignore_case'],
            'fee_installment_note' => ['nullable', 'string', 'max:200'],
            'general_information' => ['nullable', 'string', 'max:2000'],
            'general_requirements' => ['nullable', 'array', 'max:30'],
            'general_requirements.*' => ['required', 'string', 'max:160'],
            'sponsor_name' => ['nullable', 'string', 'max:160'],
            'sponsored_information' => ['nullable', 'string', 'max:1000'],
            'sponsored_requirements' => ['nullable', 'array', 'max:30'],
            'sponsored_requirements.*' => ['required', 'string', 'max:160'],
        ]);

        $profile = [
            'is_open' => $request->boolean('is_open'),
            'address' => trim((string) ($data['address'] ?? '')),
            'telephone' => trim((string) ($data['telephone'] ?? '')),
            'opening_days' => trim((string) ($data['opening_days'] ?? '')),
            'opening_hours' => trim((string) ($data['opening_hours'] ?? '')),
            'interview_fee_ugx' => (int) $data['interview_fee_ugx'],
            'classes' => array_values($data['classes'] ?? []),
            'required_documents' => array_values($data['required_documents'] ?? []),
            'fee_installment_note' => trim((string) ($data['fee_installment_note'] ?? '')),
            'general_information' => trim((string) ($data['general_information'] ?? '')),
            'general_requirements' => array_values($data['general_requirements'] ?? []),
            'sponsor_name' => trim((string) ($data['sponsor_name'] ?? '')),
            'sponsored_information' => trim((string) ($data['sponsored_information'] ?? '')),
            'sponsored_requirements' => array_values($data['sponsored_requirements'] ?? []),
        ];

        DB::transaction(function () use ($institution, $profile, $request): void {
            $institution->update(['admissions_profile' => $profile]);
            InstitutionAuditLog::create([
                'institution_id' => $institution->id,
                'actor_user_id' => $request->user()->id,
                'action' => 'admissions.profile_updated',
                'details' => [
                    'is_open' => $profile['is_open'],
                    'class_count' => count($profile['classes']),
                    'required_document_count' => count($profile['required_documents']),
                ],
            ]);
        });

        return back()->with('success', $profile['is_open']
            ? 'Admissions information saved and the public application form is open.'
            : 'Admissions information saved. The public application form is closed.');
    }

    public function updateApplication(
        Request $request,
        InstitutionAdmissionApplication $application,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $institution = $this->currentPrimaryInstitution($request, $access);
        abort_unless($application->institution_id === $institution->id, 404);

        $data = $request->validate([
            'status' => ['required', Rule::in(['submitted', 'interview', 'accepted', 'declined'])],
            'interview_fee_paid' => ['required', 'boolean'],
            'guardian_present' => ['required', 'boolean'],
            'document_statuses' => ['nullable', 'array'],
            'decision_note' => ['nullable', 'string', 'max:1000'],
            'linked_student_id' => ['nullable', 'integer'],
        ]);
        $documentStatuses = $data['document_statuses'] ?? [];
        $requiredDocuments = $application->required_documents_snapshot ?? [];

        foreach ($documentStatuses as $document => $status) {
            if (! in_array($document, $requiredDocuments, true) || ! in_array($status, ['pending', 'received', 'verified'], true)) {
                throw ValidationException::withMessages([
                    'document_statuses' => 'Choose a valid status for each required document.',
                ]);
            }
        }

        $linkedStudent = null;
        if (! empty($data['linked_student_id'])) {
            abort_unless($access->hasPermission($request->user(), 'institution.students.manage', $institution, $request), 403);
            $linkedStudent = User::students()
                ->active()
                ->whereHas('institutionMemberships', fn ($query) => $query
                    ->where('institution_id', $institution->id)
                    ->where('status', 'active'))
                ->findOrFail($data['linked_student_id']);
        }

        if ($data['status'] === 'accepted') {
            foreach ($requiredDocuments as $document) {
                if (($documentStatuses[$document] ?? 'pending') !== 'verified') {
                    throw ValidationException::withMessages([
                        'document_statuses' => 'Verify all required documents before accepting this applicant.',
                    ]);
                }
            }

            if ($application->interview_fee_ugx > 0 && ! $data['interview_fee_paid']) {
                throw ValidationException::withMessages([
                    'interview_fee_paid' => 'Record the interview fee before accepting this applicant.',
                ]);
            }

            if (! $data['guardian_present']) {
                throw ValidationException::withMessages([
                    'guardian_present' => 'Confirm that a parent or guardian attended the interview before accepting this applicant.',
                ]);
            }
        }

        DB::transaction(function () use ($application, $institution, $data, $documentStatuses, $linkedStudent, $request): void {
            $locked = InstitutionAdmissionApplication::query()
                ->where('institution_id', $institution->id)
                ->lockForUpdate()
                ->findOrFail($application->id);
            $beforeStatus = $locked->status;
            $beforeStudentId = $locked->linked_student_id;

            $locked->update([
                'status' => $data['status'],
                'interview_fee_paid' => $data['interview_fee_paid'],
                'guardian_present' => $data['guardian_present'],
                'document_statuses' => $documentStatuses,
                'decision_note' => trim((string) ($data['decision_note'] ?? '')) ?: null,
                'linked_student_id' => $linkedStudent?->id,
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ]);

            InstitutionAuditLog::create([
                'institution_id' => $institution->id,
                'actor_user_id' => $request->user()->id,
                'subject_user_id' => $linkedStudent?->id,
                'action' => 'admissions.application_updated',
                'details' => [
                    'application_id' => $locked->id,
                    'previous_status' => $beforeStatus,
                    'status' => $data['status'],
                    'previous_linked_student_id' => $beforeStudentId,
                    'linked_student_id' => $linkedStudent?->id,
                    'interview_fee_paid' => $data['interview_fee_paid'],
                    'guardian_present' => $data['guardian_present'],
                    'document_statuses' => $documentStatuses,
                ],
            ]);
        });

        return back()->with('success', 'Applicant record updated.');
    }

    public function showPublic(Institution $institution): Response
    {
        $this->assertPublicAdmissionsOpen($institution);

        return Inertia::render('admissions/show', [
            'institution' => [
                'name' => $institution->name,
                'slug' => $institution->slug,
            ],
            'profile' => $institution->admissions_profile,
        ]);
    }

    public function directory(): Response
    {
        $schools = Institution::query()
            ->where('status', 'active')
            ->where('academic_level', 'primary')
            ->whereNotNull('admissions_profile')
            ->orderBy('name')
            ->limit(100)
            ->get(['id', 'name', 'slug', 'admissions_profile'])
            ->filter(fn (Institution $institution): bool => ($institution->admissions_profile['is_open'] ?? false)
                && count($institution->admissions_profile['classes'] ?? []) > 0)
            ->map(fn (Institution $institution): array => [
                'name' => $institution->name,
                'slug' => $institution->slug,
                'address' => $institution->admissions_profile['address'] ?? '',
                'opening_days' => $institution->admissions_profile['opening_days'] ?? '',
                'opening_hours' => $institution->admissions_profile['opening_hours'] ?? '',
            ])
            ->values();

        return Inertia::render('admissions/index', ['schools' => $schools]);
    }

    public function submitPublic(Request $request, Institution $institution): RedirectResponse
    {
        $this->assertPublicAdmissionsOpen($institution);
        $profile = $institution->admissions_profile;
        $classNames = collect($profile['classes'] ?? [])->pluck('name')->filter()->values()->all();
        $data = $request->validate([
            'applicant_name' => ['required', 'string', 'max:160'],
            'guardian_name' => ['required', 'string', 'max:160'],
            'guardian_phone' => ['required', 'string', 'max:40'],
            'guardian_email' => ['nullable', 'email', 'max:254'],
            'guardian_consent' => ['required', 'accepted'],
            'requested_class' => ['required', 'string', Rule::in($classNames)],
            'previous_school' => ['nullable', 'string', 'max:160'],
        ]);

        DB::transaction(function () use ($institution, $profile, $data): void {
            $application = $institution->admissionApplications()->create([
                ...$data,
                'consented_at' => now(),
                'interview_fee_ugx' => (int) ($profile['interview_fee_ugx'] ?? 0),
                'required_documents_snapshot' => array_values($profile['required_documents'] ?? []),
                'document_statuses' => array_fill_keys($profile['required_documents'] ?? [], 'pending'),
                'status' => 'submitted',
            ]);

            InstitutionAuditLog::create([
                'institution_id' => $institution->id,
                'action' => 'admissions.application_submitted',
                'details' => [
                    'application_id' => $application->id,
                    'requested_class' => $application->requested_class,
                ],
            ]);
        });

        $this->notifyAdmissionsStaff(
            $institution,
            'New admission application',
            "A new application for {$data['requested_class']} is ready for review.",
        );

        return back()->with('success', 'Application received. The school will contact the parent or guardian.');
    }

    private function currentPrimaryInstitution(Request $request, InstitutionRoleAccess $access): Institution
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        $membership = $access->currentMembership($user, $request);
        abort_unless($membership?->institution instanceof Institution, 403, 'An active institution membership is required.');
        abort_unless(
            $access->hasPermission($user, 'institution.admissions.manage', $membership->institution, $request),
            403,
        );
        abort_unless($membership->institution->academic_level === 'primary', 404);

        return $membership->institution;
    }

    private function assertPublicAdmissionsOpen(Institution $institution): void
    {
        abort_unless($institution->status === 'active' && $institution->academic_level === 'primary', 404);
        abort_unless(($institution->admissions_profile['is_open'] ?? false)
            && count($institution->admissions_profile['classes'] ?? []) > 0, 404);
    }

    private function notifyAdmissionsStaff(Institution $institution, string $title, string $body): void
    {
        $access = app(InstitutionRoleAccess::class);
        $recipients = InstitutionMembership::query()
            ->where('institution_id', $institution->id)
            ->where('status', 'active')
            ->with('user')
            ->get()
            ->pluck('user')
            ->filter(fn (?User $user): bool => $user instanceof User
                && (int) $user->status === 1
                && $access->hasPermission($user, 'institution.admissions.manage', $institution))
            ->unique('id');

        foreach ($recipients as $recipient) {
            try {
                $recipient->notify(new CourseActivityNotification(
                    $title,
                    $body,
                    route('school-admissions.index', [], false),
                    true,
                ));
            } catch (\Throwable $exception) {
                Log::warning('Admission application notification delivery failed.', [
                    'institution_id' => $institution->id,
                    'recipient_id' => $recipient->id,
                    'error' => $exception->getMessage(),
                ]);
            }
        }
    }

    private function emptyProfile(): array
    {
        return [
            'is_open' => false,
            'address' => '',
            'telephone' => '',
            'opening_days' => '',
            'opening_hours' => '',
            'interview_fee_ugx' => 0,
            'classes' => [],
            'required_documents' => [],
            'fee_installment_note' => '',
            'general_information' => '',
            'general_requirements' => [],
            'sponsor_name' => '',
            'sponsored_information' => '',
            'sponsored_requirements' => [],
        ];
    }
}
