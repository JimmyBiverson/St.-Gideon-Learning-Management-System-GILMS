<?php

namespace App\Services;

use App\Models\Institution;
use App\Models\InstitutionRole;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class InstitutionRoleCatalog
{
    /**
     * @return array<string, array{name: string, category: string}>
     */
    public function permissions(): array
    {
        return [
            'institution.dashboard.view' => ['name' => 'View institution dashboard', 'category' => 'Institution'],
            'institution.users.view' => ['name' => 'View institution members', 'category' => 'Institution'],
            'institution.users.manage' => ['name' => 'Manage institution members', 'category' => 'Institution'],
            'institution.roles.manage' => ['name' => 'Manage institution roles', 'category' => 'Institution'],
            'institution.settings.manage' => ['name' => 'Manage institution settings', 'category' => 'Institution'],
            'institution.admissions.manage' => ['name' => 'Manage admissions', 'category' => 'Admissions'],
            'institution.academics.manage' => ['name' => 'Manage academic periods', 'category' => 'Academics'],
            'institution.classes.manage' => ['name' => 'Manage classes and groups', 'category' => 'Academics'],
            'institution.courses.manage' => ['name' => 'Manage courses and subjects', 'category' => 'Academics'],
            'institution.students.manage' => ['name' => 'Manage learner records', 'category' => 'Academics'],
            'finance.dashboard.view' => ['name' => 'View finance dashboard', 'category' => 'Finance'],
            'finance.statements.view' => ['name' => 'View student statements', 'category' => 'Finance'],
            'finance.charges.manage' => ['name' => 'Create and manage charges', 'category' => 'Finance'],
            'finance.payments.record' => ['name' => 'Record payments', 'category' => 'Finance'],
            'finance.payments.verify' => ['name' => 'Verify payments', 'category' => 'Finance'],
            'finance.payments.reverse' => ['name' => 'Reverse payments', 'category' => 'Finance'],
            'finance.access-policy.manage' => ['name' => 'Manage result access policy', 'category' => 'Finance'],
            'finance.reports.view' => ['name' => 'View finance reports', 'category' => 'Finance'],
            'reports.view' => ['name' => 'View academic reports', 'category' => 'Reports'],
            'reports.submit' => ['name' => 'Submit academic results', 'category' => 'Reports'],
            'reports.approve' => ['name' => 'Approve academic reports', 'category' => 'Reports'],
            'reports.publish' => ['name' => 'Publish academic reports', 'category' => 'Reports'],
            'reports.access.override' => ['name' => 'Grant temporary result access', 'category' => 'Reports'],
            'reports.comments.leadership' => ['name' => 'Write school leadership report comments', 'category' => 'Reports'],
            'reports.comments.academics' => ['name' => 'Write academic office report comments', 'category' => 'Reports'],
        ];
    }

    /**
     * @return array<string, array{name: string, category: string, description: string, permissions: list<string>, available_levels: list<string>|null}>
     */
    public function roleDefinitions(): array
    {
        $permissionKeys = array_keys($this->permissions());
        $role = static fn (
            string $name,
            string $category,
            string $description,
            array $permissions = [],
            ?array $levels = null,
        ): array => [
            'name' => $name,
            'category' => $category,
            'description' => $description,
            'permissions' => $permissions,
            'available_levels' => $levels,
        ];

        $administrator = $role(
            'Institution Administrator',
            'Leadership',
            'Full administrative access within this institution only.',
            $permissionKeys,
        );
        $leadership = [
            'institution.dashboard.view',
            'institution.users.view',
            'institution.academics.manage',
            'institution.classes.manage',
            'institution.courses.manage',
            'institution.students.manage',
            'finance.dashboard.view',
            'finance.statements.view',
            'finance.reports.view',
            'reports.view',
            'reports.approve',
            'reports.publish',
            'reports.access.override',
            'reports.comments.leadership',
        ];
        $financeManager = [
            'finance.dashboard.view',
            'finance.statements.view',
            'finance.charges.manage',
            'finance.payments.record',
            'finance.payments.verify',
            'finance.payments.reverse',
            'finance.access-policy.manage',
            'reports.access.override',
            'finance.reports.view',
        ];

        return [
            'institution_administrator' => $administrator,
            'school_board_chairperson' => $role('School Board Chairperson', 'Leadership', 'Provides institution oversight without operational or learner-record access.', [
                'institution.dashboard.view',
                'finance.reports.view',
            ]),
            'school_board_member' => $role('School Board Member', 'Leadership', 'Provides governance oversight without operational or learner-record access.', [
                'institution.dashboard.view',
            ]),
            'director_proprietor' => $role('Director / Proprietor', 'Leadership', 'Institution owner and strategic leader.', [
                'institution.dashboard.view',
                'institution.users.view',
                'finance.dashboard.view',
                'finance.statements.view',
                'finance.reports.view',
                'reports.view',
            ]),
            'headteacher' => $role('Headteacher', 'Leadership', 'Primary-school academic and operational leadership.', $leadership, ['primary']),
            'principal' => $role('Principal', 'Leadership', 'Secondary-school academic and operational leadership.', $leadership, ['secondary']),
            'vice_chancellor' => $role('Vice Chancellor', 'Leadership', 'Tertiary institution academic and operational leadership.', $leadership, ['tertiary']),
            'deputy_headteacher' => $role('Deputy Headteacher', 'Leadership', 'Supports primary-school leadership.', array_slice($leadership, 0, 9), ['primary']),
            'deputy_principal' => $role('Deputy Principal', 'Leadership', 'Supports secondary-school leadership.', array_slice($leadership, 0, 9), ['secondary']),
            'deputy_vice_chancellor' => $role('Deputy Vice Chancellor', 'Leadership', 'Supports tertiary institution leadership.', array_slice($leadership, 0, 9), ['tertiary']),
            'director_of_studies' => $role('Director of Studies', 'Academics', 'Coordinates academic planning and assessment.', [
                'institution.dashboard.view',
                'institution.academics.manage',
                'institution.classes.manage',
                'institution.courses.manage',
                'reports.view',
                'reports.approve',
            ]),
            'academic_registrar' => $role('Academic Registrar', 'Academics', 'Manages academic periods, assessment records, and approved publication.', [
                'reports.comments.academics',
                'institution.dashboard.view',
                'institution.academics.manage',
                'institution.classes.manage',
                'reports.view',
                'reports.approve',
                'reports.publish',
            ]),
            'dean_of_faculty' => $role('Dean of Faculty', 'Academics', 'Leads faculty academic delivery.', [
                'institution.dashboard.view',
                'institution.classes.manage',
                'institution.courses.manage',
                'reports.view',
                'reports.approve',
            ], ['tertiary']),
            'dean_of_students' => $role('Dean of Students', 'Student support', 'Coordinates student support and wellbeing.', [
                'institution.dashboard.view',
                'institution.students.manage',
                'reports.view',
            ], ['tertiary']),
            'head_of_department' => $role('Head of Department', 'Academics', 'Coordinates a department and moderates its submissions.', [
                'institution.dashboard.view',
                'institution.classes.manage',
                'institution.courses.manage',
                'reports.view',
                'reports.submit',
                'reports.approve',
            ], ['secondary', 'tertiary']),
            'exams_officer' => $role('Exams Officer', 'Academics', 'Coordinates assessment, moderation, and approved report publication.', [
                'reports.comments.academics',
                'institution.dashboard.view',
                'institution.academics.manage',
                'reports.view',
                'reports.approve',
                'reports.publish',
            ]),
            'admissions_officer' => $role('Admissions Officer', 'Administration', 'Manages applicant and learner admission records.', [
                'institution.dashboard.view',
                'institution.users.view',
                'institution.users.manage',
                'institution.students.manage',
                'institution.admissions.manage',
            ]),
            'quality_assurance_officer' => $role('Quality Assurance Officer', 'Academics', 'Reviews academic quality and approved reports.', [
                'institution.dashboard.view',
                'reports.view',
                'reports.approve',
            ]),
            'elearning_coordinator' => $role('E-learning Coordinator', 'Academics', 'Coordinates digital learning delivery.', [
                'institution.dashboard.view',
                'institution.users.view',
                'institution.courses.manage',
            ]),
            'ict_administrator' => $role('ICT Administrator', 'Administration', 'Manages institution configuration and technical operations.', [
                'institution.dashboard.view',
                'institution.settings.manage',
            ]),
            'bursar' => $role('Bursar / Finance Officer', 'Finance', 'Manages tuition charges, reconciliation, payments, reversals, and finance reporting.', $financeManager),
            'finance_officer' => $role('Finance Officer', 'Finance', 'Manages charges and records payments without payment reversal authority.', [
                'finance.dashboard.view',
                'finance.statements.view',
                'finance.charges.manage',
                'finance.payments.record',
                'finance.reports.view',
            ]),
            'cashier' => $role('Cashier', 'Finance', 'Records payments and views statements; cannot verify or reverse payments.', [
                'finance.dashboard.view',
                'finance.statements.view',
                'finance.payments.record',
            ]),
            'hr_manager' => $role('HR Manager', 'Administration', 'Manages staff records.', [
                'institution.dashboard.view',
                'institution.users.view',
                'institution.users.manage',
            ]),
            'secretary' => $role('Secretary', 'Administration', 'Supports institution administration and records.', [
                'institution.dashboard.view',
                'institution.users.view',
            ]),
            'programme_coordinator' => $role('Programme Coordinator', 'Academics', 'Coordinates a programme and its course delivery.', [
                'institution.dashboard.view',
                'institution.courses.manage',
                'institution.classes.manage',
                'reports.view',
                'reports.submit',
            ], ['secondary', 'tertiary']),
            'class_teacher' => $role('Class Teacher', 'Teaching', 'Coordinates a class and submits learner results.', [
                'institution.dashboard.view',
                'institution.classes.manage',
                'reports.view',
                'reports.submit',
            ], ['primary', 'secondary']),
            'subject_teacher' => $role('Subject Teacher', 'Teaching', 'Teaches assigned subjects and submits results.', [
                'institution.dashboard.view',
                'institution.courses.manage',
                'reports.view',
                'reports.submit',
            ], ['secondary']),
            'lecturer' => $role('Lecturer', 'Teaching', 'Teaches course units and submits assessment results.', [
                'institution.dashboard.view',
                'institution.courses.manage',
                'reports.view',
                'reports.submit',
            ], ['tertiary']),
            'assistant_teacher' => $role('Assistant Teacher', 'Teaching', 'Supports classroom teaching.', [
                'institution.dashboard.view',
                'reports.view',
            ], ['primary', 'secondary']),
            'assistant_lecturer' => $role('Assistant Lecturer', 'Teaching', 'Supports tertiary teaching.', [
                'institution.dashboard.view',
                'reports.view',
            ], ['tertiary']),
            'teaching_assistant' => $role('Teaching Assistant', 'Teaching', 'Supports teaching and supervised learner activities.', [
                'institution.dashboard.view',
                'reports.view',
            ], ['secondary', 'tertiary']),
            'research_supervisor' => $role('Research Supervisor', 'Teaching', 'Supervises tertiary research work.', [
                'institution.dashboard.view',
                'reports.view',
            ], ['tertiary']),
            'external_examiner' => $role('External Examiner', 'Academics', 'Reviews assigned assessments without publication authority.', [
                'institution.dashboard.view',
                'reports.view',
            ], ['tertiary']),
            'internship_coordinator' => $role('Internship Coordinator', 'Academics', 'Coordinates supervised placement activities.', [
                'institution.dashboard.view',
                'institution.students.manage',
            ], ['tertiary']),
            'librarian' => $role('Librarian', 'Support', 'Supports library services.', ['institution.dashboard.view']),
            'laboratory_technician' => $role('Laboratory Technician', 'Support', 'Supports laboratory operations.', ['institution.dashboard.view'], ['secondary', 'tertiary']),
            'counsellor' => $role('Counsellor', 'Support', 'Supports learner wellbeing.', ['institution.dashboard.view']),
            'school_nurse' => $role('School Nurse', 'Support', 'Supports learner health services.', ['institution.dashboard.view'], ['primary', 'secondary']),
            'warden_matron' => $role('Warden / Matron', 'Support', 'Supports boarding and residential services.', ['institution.dashboard.view']),
            'careers_guidance_officer' => $role('Careers Guidance Officer', 'Support', 'Supports career guidance and learner transitions.', ['institution.dashboard.view'], ['secondary', 'tertiary']),
            'pupil' => $role('Pupil', 'Learners', 'Primary learner role.', [], ['primary']),
            'student' => $role('Student', 'Learners', 'Secondary or tertiary learner role.', [], ['secondary', 'tertiary']),
            'parent_guardian' => $role('Parent / Guardian', 'Learners', 'Guardian role; access is further restricted to explicitly linked learners.', []),
            'alumni' => $role('Alumni', 'Learners', 'Former learner role.', []),
            'guest_applicant' => $role('Guest / Applicant', 'Learners', 'Applicant role with no staff permissions.', []),
        ];
    }

    /**
     * @return Collection<int, InstitutionRole>
     */
    public function provision(Institution $institution): Collection
    {
        return DB::transaction(function () use ($institution): Collection {
            foreach ($this->roleDefinitions() as $key => $definition) {
                InstitutionRole::updateOrCreate(
                    ['institution_id' => $institution->id, 'key' => $key],
                    [
                        ...$definition,
                        'is_system' => true,
                        'created_by' => null,
                    ],
                );
            }

            return $institution->roles()->orderBy('category')->orderBy('name')->get();
        });
    }
}
