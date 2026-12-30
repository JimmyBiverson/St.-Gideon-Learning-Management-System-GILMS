import { Head, router, useForm, usePage } from '@inertiajs/react';
import { BookOpen, GraduationCap, Users } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import InputError from '@/components/input-error';
import { AcademicFeedback, AcademicTaskNav } from '@/components/academic-task-nav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DashboardLayout from '@/layouts/dashboard/layout';

type StudentOption = { id: number; name: string; email: string };
type PeriodOption = { id: number; name: string; level: string; starts_on: string; ends_on: string };
type GroupOption = {
   id: number;
   name: string;
   group_type: string;
   parent_id: number | null;
   level_snapshot: string;
   is_active: boolean;
   children_count: number;
   primary_stage: string | null;
   parent: { id: number; name: string; group_type: string } | null;
};

interface AcademicRostersProps extends SharedData {
   institution: { name: string; academic_level: string | null };
   permissions: string[];
   studentSearch: string;
   enrollmentStudentId: string;
   counts: { groups: number; enrollments: number; assignments: number };
   groupTypes: Array<{ value: string; label: string; parent_type: string | null }>;
   primaryStages: Record<string, string> | null;
   primaryCurriculum: Record<number, Array<{ code: string; name: string; aggregate_eligible: boolean | number }>>;
   periods: PeriodOption[];
   groups: GroupOption[];
   students: StudentOption[];
   staff: StudentOption[];
   subjects: Array<{ id: number; title: string; teacher_id: number | null; teacher_name: string | null }>;
   enrollments: Array<{
      id: number;
      status: string;
      period_name_snapshot: string;
      level_snapshot: string;
      group_name_snapshot: string;
      student: StudentOption;
      academic_group: { id: number; name: string; group_type: string };
      academic_period: { id: number; name: string };
   }>;
   assignments: Array<{
      id: number;
      learning_area: string;
      course_code: string | null;
      lms_course: { id: number; title: string } | null;
      period_name_snapshot: string;
      group_name_snapshot: string;
      level_snapshot: string;
      is_active: boolean;
      teacher: { id: number; name: string };
      academic_group: { id: number; name: string; group_type: string };
      academic_period: { id: number; name: string };
   }>;
}

const rosterUrl = '/dashboard/school-academics/rosters';

function SubjectOptions({ subjects, teacherId }: { subjects: AcademicRostersProps['subjects']; teacherId: string }) {
   const teacherSubjects = subjects.filter(subject => String(subject.teacher_id) === teacherId);
   const otherSubjects = subjects.filter(subject => String(subject.teacher_id) !== teacherId);
   const options = (items: AcademicRostersProps['subjects']) => items.map(subject =>
      <option key={subject.id} value={subject.id}>{subject.title}{subject.teacher_name ? ` — ${subject.teacher_name}` : ''}</option>,
   );

   return <>
      {teacherSubjects.length > 0 && <optgroup label="Approved subjects by this teacher">{options(teacherSubjects)}</optgroup>}
      {otherSubjects.length > 0 && <optgroup label={teacherSubjects.length ? 'Other approved school subjects' : 'Approved school subjects'}>{options(otherSubjects)}</optgroup>}
   </>;
}

function SubjectLink({ assignment, subjects }: { assignment: AcademicRostersProps['assignments'][number]; subjects: AcademicRostersProps['subjects'] }) {
   const form = useForm({ lms_course_id: String(assignment.lms_course?.id ?? '') });
   return <details className="mt-1 text-left">
      <summary className="cursor-pointer text-primary">{assignment.lms_course ? `Linked to ${assignment.lms_course.title}` : 'Link an LMS subject'}</summary>
      <form className="mt-2 flex flex-wrap gap-2" onSubmit={event => {
         event.preventDefault();
         form.patch(`${rosterUrl}/teaching-assignments/${assignment.id}/subject`, { preserveScroll: true });
      }}>
         <select aria-label="Approved online subject" className="max-w-56 rounded border bg-background p-1 text-sm" value={form.data.lms_course_id}
            onChange={event => form.setData('lms_course_id', event.target.value)}>
            <option value="">Use the academic roster</option>
            <SubjectOptions subjects={subjects} teacherId={String(assignment.teacher.id)} />
         </select>
         <Button size="sm" disabled={form.processing}>Save subject link</Button>
         <InputError message={form.errors.lms_course_id} />
      </form>
   </details>;
}

function GroupStage({ group, stages }: { group: GroupOption; stages: Record<string, string> }) {
   const form = useForm({ stage: group.primary_stage ?? '' });
   return <form className="mt-2 flex flex-wrap items-center gap-2" onSubmit={event => {
      event.preventDefault();
      form.patch(`${rosterUrl}/groups/${group.id}/primary-stage`, { preserveScroll: true });
   }}>
      <select aria-label={`Primary stage for ${group.name}`} className="rounded border bg-background p-1 text-xs" value={form.data.stage}
         onChange={event => form.setData('stage', event.target.value)}>
         <option value="">{group.parent ? 'Use parent stage' : 'Choose primary stage'}</option>
         {Object.entries(stages).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <Button size="sm" variant="outline" disabled={form.processing || form.data.stage === (group.primary_stage ?? '')}>Save stage</Button>
      <InputError message={form.errors.stage} />
   </form>;
}

function PeriodSelect({
   id,
   periods,
   value,
   onChange,
   error,
}: {
   id: string;
   periods: PeriodOption[];
   value: string;
   onChange: (value: string) => void;
   error?: string;
}) {
   return (
      <div className="space-y-2">
         <Label htmlFor={id}>Academic period</Label>
         <select
            id={id}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required
         >
            <option value="">Choose a period</option>
            {periods.map((period) => (
               <option key={period.id} value={period.id}>
                  {period.name} · {period.level}
               </option>
            ))}
         </select>
         <InputError message={error} />
      </div>
   );
}

function GroupSelect({
   id,
   groups,
   value,
   onChange,
   error,
}: {
   id: string;
   groups: GroupOption[];
   value: string;
   onChange: (value: string) => void;
   error?: string;
}) {
   const leafGroups = groups.filter((group) => group.is_active && group.children_count === 0);

   return (
      <div className="space-y-2">
         <Label htmlFor={id}>Class, stream, programme, or cohort</Label>
         <select
            id={id}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required
         >
            <option value="">Choose a learner group</option>
            {leafGroups.map((group) => (
               <option key={group.id} value={group.id}>
                  {group.parent ? `${group.parent.name} · ` : ''}
                  {group.name}
               </option>
            ))}
         </select>
         <InputError message={error} />
         {leafGroups.length === 0 && (
            <p className="text-xs text-muted-foreground">Create a leaf group before enrolling learners or assigning teachers.</p>
         )}
      </div>
   );
}

const AcademicRosters = (props: AcademicRostersProps) => {
   const { institution, permissions, periods, groups, students, staff, groupTypes } = props;
   const can = (permission: string) => permissions.includes(permission);
   const page = usePage<SharedData>();
   const requestedTask = new URLSearchParams(page.url.split('?')[1]?.split('#')[0]).get('task');
   const tasks = [
      ...(can('institution.academics.manage') ? [{ id: 'teachers', label: 'Assign teachers' } as const, { id: 'assigned', label: 'Assigned teachers' } as const] : []),
      { id: 'classes', label: 'Classes & groups' } as const,
      ...(can('institution.students.manage') ? [{ id: 'learners', label: 'Learners & guardians' } as const] : []),
   ];
   const [task, setTask] = useState<(typeof tasks)[number]['id']>(
      tasks.find(item => item.id === requestedTask)?.id ?? tasks[0].id,
   );
   const activePeriod = String(props.institutionContext?.activePeriod?.id ?? '');
   const [assignmentPeriod, setAssignmentPeriod] = useState('');
   const [assignmentSearch, setAssignmentSearch] = useState('');
   const [unassigning, setUnassigning] = useState<number | null>(null);
   const search = assignmentSearch.trim().toLowerCase();
   const listedAssignments = props.assignments.filter(assignment =>
      (!assignmentPeriod || String(assignment.academic_period?.id) === assignmentPeriod) &&
      [assignment.learning_area, assignment.course_code, assignment.lms_course?.title, assignment.teacher.name, assignment.group_name_snapshot]
         .some(value => value?.toLowerCase().includes(search)),
   );
   const activeGroups = groups.filter((group) => group.is_active);
   const currentGroupType = groupTypes[0];
   const groupForm = useForm({
      name: '',
      group_type: currentGroupType?.value ?? '',
      parent_id: '',
   });
   const enrollmentForm = useForm({
      admission_number: '',
      sex: '',
      student_id: props.enrollmentStudentId,
      academic_period_id: '',
      academic_group_id: '',
   });
   const guardianForm = useForm({ student_id: '', guardian_email: '', remove: false });
   const assignmentForm = useForm({
      include_in_total: true,
      include_in_aggregate: true,
      teacher_user_id: '',
      academic_period_id: activePeriod,
      academic_group_id: '',
      learning_area: '',
      course_code: '',
      lms_course_id: '',
   });
   const selectedGroupType = groupTypes.find((type) => type.value === groupForm.data.group_type);
   const parentGroups = selectedGroupType?.parent_type
      ? activeGroups.filter((group) => group.group_type === selectedGroupType.parent_type)
      : [];
   const tertiary = institution.academic_level === 'tertiary';
   const assignmentGroup = groups.find(group => String(group.id) === assignmentForm.data.academic_group_id);
   const curriculum = assignmentGroup ? props.primaryCurriculum[assignmentGroup.id]
      ?? (assignmentGroup.parent_id ? props.primaryCurriculum[assignmentGroup.parent_id] : undefined) ?? [] : [];

   return (
      <div className="space-y-6">
         <Head title="Academic rosters and teaching assignments" />

         <section className="overflow-hidden rounded-2xl border border-primary/15 bg-linear-to-br from-primary/10 via-background to-background p-6 sm:p-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
               <div>
                  <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                     Academic administration · {institution.academic_level ?? 'Level not configured'}
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                     Academic rosters
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                     Choose a class and a teacher, then select the online subject in the same form. Learners who enroll appear on the teacher’s marksheet automatically.
                  </p>
               </div>
               <div className="rounded-xl border border-border/70 bg-background/80 px-4 py-3 text-sm">
                  <p className="font-medium">{institution.name}</p>
                  <p className="mt-1 text-muted-foreground">
                     {institution.academic_level
                        ? `${institution.academic_level[0].toUpperCase()}${institution.academic_level.slice(1)} structure`
                        : 'Select an institution level in Settings to begin.'}
                  </p>
               </div>
            </div>
         </section>

         <AcademicTaskNav tasks={tasks} active={task} onSelect={setTask} />
         <AcademicFeedback />
         <div className="space-y-4" hidden={task !== 'classes'}>
         {props.primaryStages && Object.keys(props.primaryCurriculum).length > 0 && <details className="rounded-xl border bg-card p-4">
            <summary className="cursor-pointer font-semibold">Uganda primary curriculum by class</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
               {groups.filter(group => props.primaryCurriculum[group.id]?.length).map(group => <div key={group.id} className="rounded-md border p-3">
                  <h3 className="text-sm font-semibold">{group.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{props.primaryCurriculum[group.id].map(area => area.name).join(' · ')}</p>
               </div>)}
            </div>
         </details>}
         {!institution.academic_level && (
            <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
               Institution level is required before creating groups. Existing custom academic terminology remains unchanged.
            </div>
         )}
         </div>
         <div hidden={task !== 'learners'}>
         {can('institution.students.manage') && <details className="rounded-xl border bg-card p-4">
            <summary className="cursor-pointer font-semibold">Guardian access to report cards</summary>
            <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={event => {
               event.preventDefault();
               guardianForm.post(`${rosterUrl}/guardians`, { preserveScroll: true });
            }}>
               <label className="grid gap-1 text-sm">Learner<select required className="h-9 rounded border bg-background px-2" value={guardianForm.data.student_id} onChange={event => guardianForm.setData('student_id', event.target.value)}>
                  <option value="">Choose a learner</option>{students.map(student => <option key={student.id} value={student.id}>{student.name}</option>)}
               </select></label>
               <label className="grid gap-1 text-sm">Guardian account email<Input required type="email" value={guardianForm.data.guardian_email} onChange={event => guardianForm.setData('guardian_email', event.target.value)} /></label>
               <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={guardianForm.data.remove} onChange={event => guardianForm.setData('remove', event.target.checked)} /> Remove existing access</label>
               <Button disabled={guardianForm.processing}>Save guardian access</Button>
               {Object.entries(guardianForm.errors).map(([key, message]) => <InputError key={key} message={message} />)}
            </form>
         </details>}
         </div>

         <div hidden={task !== 'classes'}>
            {can('institution.academics.manage') && (
               <Card className="border-border/70 p-5">
                  <div className="mb-5 flex items-center gap-3">
                     <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><GraduationCap className="size-5" aria-hidden="true" /></span>
                     <div>
                        <h2 id="create-class" className="font-semibold">Create a class or group</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Group structure follows the institution level and preserves parent-child relationships.</p>
                     </div>
                  </div>
                  <form
                     className="space-y-4"
                     onSubmit={(event) => {
                        event.preventDefault();
                        groupForm.post(`${rosterUrl}/groups`, {
                           preserveScroll: true,
                           onSuccess: () => groupForm.reset('name', 'parent_id'),
                        });
                     }}
                  >
                     <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                           <Label htmlFor="group-type">Group type</Label>
                           <select
                              id="group-type"
                              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                              value={groupForm.data.group_type}
                              onChange={(event) => groupForm.setData({ ...groupForm.data, group_type: event.target.value, parent_id: '' })}
                              required
                           >
                              <option value="">Choose a type</option>
                              {groupTypes.map((type) => (
                                 <option key={type.value} value={type.value}>{type.label}</option>
                              ))}
                           </select>
                           <InputError message={groupForm.errors.group_type} />
                        </div>
                        <div className="space-y-2">
                           <Label htmlFor="group-name">Name</Label>
                           <Input id="group-name" maxLength={100} required value={groupForm.data.name} onChange={(event) => groupForm.setData('name', event.target.value)} placeholder={tertiary ? 'Year 1' : props.primaryStages ? 'P.6' : 'S.4'} />
                           <InputError message={groupForm.errors.name} />
                        </div>
                     </div>
                     {selectedGroupType?.parent_type && (
                        <div className="space-y-2">
                           <Label htmlFor="group-parent">Parent {selectedGroupType.parent_type}</Label>
                           <select
                              id="group-parent"
                              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                              value={groupForm.data.parent_id}
                              onChange={(event) => groupForm.setData('parent_id', event.target.value)}
                              required
                           >
                              <option value="">Choose a parent group</option>
                              {parentGroups.map((group) => (
                                 <option key={group.id} value={group.id}>{group.name}</option>
                              ))}
                           </select>
                           <InputError message={groupForm.errors.parent_id} />
                        </div>
                     )}
                     <Button type="submit" disabled={groupForm.processing || groupTypes.length === 0}>
                        {groupForm.processing ? 'Saving…' : 'Create group'}
                     </Button>
                  </form>
               </Card>
            )}
         </div>

         <div hidden={task !== 'learners'}>
            {can('institution.students.manage') && (
               <details className="rounded-xl border border-border/70 bg-card p-5">
                  <summary className="cursor-pointer font-semibold">Manual enrollment for exceptions</summary>
                  <div className="mb-5 flex items-center gap-3">
                     <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Users className="size-5" aria-hidden="true" /></span>
                     <div>
                        <h2 className="font-semibold">Enroll a learner for a period</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Use this for a learner who needs a manual placement. Self-enrolling learners are added to the roster automatically.</p>
                     </div>
                  </div>
                  <form
                     className="mb-4 flex flex-col gap-2 sm:flex-row"
                     onSubmit={event => {
                        event.preventDefault();
                        const query = new FormData(event.currentTarget).get('student_search');
                        router.get(rosterUrl, { student_search: String(query ?? '') }, { preserveState: true });
                     }}
                  >
                     <Input name="student_search" defaultValue={props.studentSearch} placeholder="Find learner by name or email" />
                     <Button type="submit" variant="outline">Search</Button>
                  </form>
                  <form
                     className="space-y-4"
                     onSubmit={(event) => {
                        event.preventDefault();
                        enrollmentForm.post(`${rosterUrl}/enrollments`, {
                           preserveScroll: true,
                           onSuccess: () => enrollmentForm.reset('student_id'),
                        });
                     }}
                  >
                     <div className="space-y-2">
                        <Label htmlFor="enrollment-student">Learner</Label>
                        <select
                           id="enrollment-student"
                           className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                           value={enrollmentForm.data.student_id}
                           onChange={(event) => enrollmentForm.setData('student_id', event.target.value)}
                           required
                        >
                           <option value="">Choose an active learner</option>
                           {students.map((student) => (
                              <option key={student.id} value={student.id}>{student.name} · {student.email}</option>
                           ))}
                        </select>
                        <InputError message={enrollmentForm.errors.student_id} />
                     </div>
                     <PeriodSelect id="enrollment-period" periods={periods} value={enrollmentForm.data.academic_period_id} onChange={(value) => enrollmentForm.setData('academic_period_id', value)} error={enrollmentForm.errors.academic_period_id} />
                     <GroupSelect id="enrollment-group" groups={groups} value={enrollmentForm.data.academic_group_id} onChange={(value) => enrollmentForm.setData('academic_group_id', value)} error={enrollmentForm.errors.academic_group_id} />
                     <div className="grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-1 text-sm">Admission no. or LIN (optional)<Input maxLength={40} value={enrollmentForm.data.admission_number} onChange={event => enrollmentForm.setData('admission_number', event.target.value)} /></label>
                        <label className="grid gap-1 text-sm">Sex for the report card (optional)<Input maxLength={20} value={enrollmentForm.data.sex} onChange={event => enrollmentForm.setData('sex', event.target.value)} /></label>
                     </div>
                     <Button type="submit" disabled={enrollmentForm.processing || students.length === 0 || periods.length === 0 || activeGroups.length === 0}>
                        {enrollmentForm.processing ? 'Enrolling…' : 'Enroll learner'}
                     </Button>
                  </form>
               </details>
            )}
         </div>

         <div hidden={task !== 'teachers'}>
            {can('institution.academics.manage') && (
               <Card className="border-border/70 p-5 xl:col-span-2">
                  <div className="mb-5 flex items-center gap-3">
                     <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><BookOpen className="size-5" aria-hidden="true" /></span>
                     <div>
                        <h2 id="teaching-assignment" className="scroll-mt-24 font-semibold">Assign a teacher to a subject</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Choose the term, class, teacher and online subject. For offline subjects, use the class roster. Review or unassign teachers under Assigned teachers.</p>
                     </div>
                  </div>
                  <form
                     className="grid gap-4 md:grid-cols-2 xl:grid-cols-5"
                     onSubmit={(event) => {
                        event.preventDefault();
                        assignmentForm.post(`${rosterUrl}/teaching-assignments`, {
                           preserveScroll: true,
                           onSuccess: () => {
                              setAssignmentPeriod(assignmentForm.data.academic_period_id);
                              setAssignmentSearch('');
                              setTask('assigned');
                              assignmentForm.reset('learning_area', 'course_code', 'lms_course_id');
                           },
                        });
                     }}
                  >
                     <div className="space-y-2">
                        <Label htmlFor="assignment-teacher">Authorized teacher</Label>
                        <select
                           id="assignment-teacher"
                           className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                           value={assignmentForm.data.teacher_user_id}
                           onChange={(event) => assignmentForm.setData('teacher_user_id', event.target.value)}
                           required
                        >
                           <option value="">Choose a staff member</option>
                           {staff.map((member) => (
                              <option key={member.id} value={member.id}>{member.name} · {member.email}</option>
                           ))}
                        </select>
                        <InputError message={assignmentForm.errors.teacher_user_id} />
                     </div>
                     <PeriodSelect id="assignment-period" periods={periods} value={assignmentForm.data.academic_period_id} onChange={(value) => assignmentForm.setData('academic_period_id', value)} error={assignmentForm.errors.academic_period_id} />
                     <GroupSelect id="assignment-group" groups={groups} value={assignmentForm.data.academic_group_id} onChange={(value) => assignmentForm.setData('academic_group_id', value)} error={assignmentForm.errors.academic_group_id} />
                     <label className="grid min-w-0 gap-1 text-sm xl:col-span-2">Approved online subject
                        <select className="h-9 w-full min-w-0 rounded border bg-background px-2" value={assignmentForm.data.lms_course_id} onChange={event => {
                           const subject = props.subjects.find(item => String(item.id) === event.target.value);
                           const previousSubject = props.subjects.find(item => String(item.id) === assignmentForm.data.lms_course_id);
                           const previousName = assignmentForm.data.learning_area;
                           assignmentForm.setData({ ...assignmentForm.data, lms_course_id: event.target.value,
                              learning_area: !previousName || previousName === previousSubject?.title ? subject?.title ?? '' : previousName });
                        }}>
                           <option value="">Select approved subject or use class roster only</option>
                           <SubjectOptions subjects={props.subjects} teacherId={assignmentForm.data.teacher_user_id} />
                        </select>
                        <span className="text-xs text-muted-foreground">Select the subject learners will enroll in. If the teacher already has a row for this class and term, use its subject link below.</span>
                        <InputError message={assignmentForm.errors.lms_course_id} />
                     </label>
                     {curriculum.length > 0 && <label className="grid gap-1 text-sm">Use a curriculum subject (optional)
                        <select className="h-9 rounded border bg-background px-2" value={curriculum.some(area => area.code === assignmentForm.data.course_code) ? assignmentForm.data.course_code : ''}
                           onChange={event => {
                              const area = curriculum.find(row => row.code === event.target.value);
                              if (area) assignmentForm.setData({ ...assignmentForm.data, course_code: area.code,
                                 learning_area: area.name, include_in_aggregate: Boolean(area.aggregate_eligible) });
                           }}>
                           <option value="">Choose a prepared subject</option>
                           {curriculum.map(area => <option key={area.code} value={area.code}>{area.name}</option>)}
                        </select>
                     </label>}
                     <div className="space-y-2">
                        <Label htmlFor="assignment-area">{tertiary ? 'Course unit' : 'Subject / learning area'}</Label>
                        <Input id="assignment-area" required maxLength={100} value={assignmentForm.data.learning_area} onChange={(event) => assignmentForm.setData('learning_area', event.target.value)} placeholder={tertiary ? 'Database Systems' : 'Mathematics'} />
                        <InputError message={assignmentForm.errors.learning_area} />
                     </div>
                     <details open={tertiary || undefined} className="rounded-lg border p-3 xl:col-span-2">
                        <summary className="cursor-pointer text-sm font-medium">Subject code and report options</summary>
                     <div className="mt-3 space-y-2">
                        <Label htmlFor="assignment-code">{tertiary ? 'Course code' : 'Subject code (optional)'}</Label>
                        <Input id="assignment-code" required={tertiary} maxLength={30} value={assignmentForm.data.course_code} onChange={(event) => assignmentForm.setData('course_code', event.target.value)} placeholder={tertiary ? 'IS2101' : 'Optional'} />
                        <InputError message={assignmentForm.errors.course_code} />
                        <p className="text-xs text-muted-foreground">Use the same subject codes when mapping compulsory aggregate subjects.</p>
                     </div>
                     <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={assignmentForm.data.include_in_total} onChange={event => assignmentForm.setData('include_in_total', event.target.checked)} /> Include this subject in total and average</label>
                     <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={assignmentForm.data.include_in_aggregate} onChange={event => assignmentForm.setData('include_in_aggregate', event.target.checked)} /> Eligible for aggregate</label>
                     </details>
                     <div className="xl:col-span-5">
                        <Button type="submit" disabled={assignmentForm.processing || staff.length === 0 || periods.length === 0 || activeGroups.length === 0}>
                           {assignmentForm.processing ? 'Assigning…' : 'Assign teacher'}
                        </Button>
                        {staff.length === 0 && <p className="mt-2 text-xs text-muted-foreground">Assign a staff role with academic result submission permission before creating a teaching assignment.</p>}
                     </div>
                  </form>
               </Card>
            )}
         </div>

         <div hidden={task !== 'classes'}>
         <Card className="border-border/70 p-5">
            <div className="mb-4">
               <h2 id="academic-groups" className="scroll-mt-24 font-semibold">Classes and groups</h2>
               {can('institution.academics.manage') && <a href="#create-class" className="text-sm text-primary underline">Create a class</a>}
               <p className="mt-1 text-sm text-muted-foreground">Group names and levels are retained on enrollments even if the institution later changes its level.</p>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full min-w-[640px] text-sm">
                  <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                     <tr>
                        <th className="px-3 py-3 font-medium">Group</th>
                        <th className="px-3 py-3 font-medium">Type</th>
                        <th className="px-3 py-3 font-medium">Level snapshot</th>
                        <th className="px-3 py-3 font-medium">Status</th>
                        <th className="px-3 py-3 text-right font-medium">Action</th>
                     </tr>
                  </thead>
                  <tbody>
                     {groups.map((group) => (
                        <tr key={group.id} className="border-b last:border-0">
                           <td className="px-3 py-3 font-medium">{group.parent ? `${group.parent.name} · ` : ''}{group.name}
                              {props.primaryStages && group.level_snapshot === 'primary' && group.is_active && can('institution.academics.manage') &&
                                 <GroupStage group={group} stages={props.primaryStages} />}
                           </td>
                           <td className="px-3 py-3 capitalize">{group.group_type}</td>
                           <td className="px-3 py-3 capitalize">{group.level_snapshot}</td>
                           <td className="px-3 py-3">
                              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${group.is_active ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-muted text-muted-foreground'}`}>
                                 {group.is_active ? 'Active' : 'Inactive'}
                              </span>
                           </td>
                           <td className="px-3 py-3 text-right">
                              {group.is_active && can('institution.academics.manage') && (
                                 <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                       if (window.confirm(`Deactivate ${group.name}? Historical enrollments will remain unchanged.`)) {
                                          router.patch(`${rosterUrl}/groups/${group.id}/deactivate`, {}, { preserveScroll: true });
                                       }
                                    }}
                                 >
                                    Deactivate
                                 </Button>
                              )}
                           </td>
                        </tr>
                     ))}
                     {groups.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">No academic groups have been created yet.</td></tr>}
                  </tbody>
               </table>
            </div>
         </Card>
         </div>

         <div hidden={task !== 'learners'}>
            {can('institution.students.manage') && <Card className="border-border/70 p-5">
               <div className="mb-4">
                  <h2 className="font-semibold">Recent period enrollments</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Up to 100 most recent institution-scoped enrollments.</p>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-sm">
                     <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                        <tr><th className="px-3 py-3 font-medium">Learner</th><th className="px-3 py-3 font-medium">Group</th><th className="px-3 py-3 font-medium">Period</th><th className="px-3 py-3 font-medium">Status</th></tr>
                     </thead>
                     <tbody>
                        {props.enrollments.map((enrollment) => (
                           <tr key={enrollment.id} className="border-b last:border-0">
                              <td className="px-3 py-3">{enrollment.student.name}</td>
                              <td className="px-3 py-3">{enrollment.group_name_snapshot}</td>
                              <td className="px-3 py-3">{enrollment.period_name_snapshot}</td>
                              <td className="px-3 py-3 capitalize">{enrollment.status}</td>
                           </tr>
                        ))}
                        {props.enrollments.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">No learners enrolled for an academic period.</td></tr>}
                     </tbody>
                  </table>
               </div>
            </Card>}
         </div>

         {task === 'assigned' && can('institution.academics.manage') && (
            <Card className="min-w-0 border-border/70 p-4 sm:p-5">
               <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 id="subject-links" className="font-semibold">Assigned teachers ({listedAssignments.length})</h2>
                  <Button type="button" variant="outline" onClick={() => setTask('teachers')}>Assign a teacher</Button>
               </div>
               <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid min-w-0 gap-1 text-sm">Academic period
                     <select className="h-11 w-full min-w-0 truncate rounded-md border bg-background px-3" value={assignmentPeriod} onChange={event => setAssignmentPeriod(event.target.value)}>
                        <option value="">All periods</option>
                        {periods.map(period => <option key={period.id} value={period.id}>{period.name}</option>)}
                     </select>
                  </label>
                  <label className="grid min-w-0 gap-1 text-sm">Find an assignment
                     <Input type="search" placeholder="Subject, teacher or class" value={assignmentSearch} onChange={event => setAssignmentSearch(event.target.value)} className="h-11" />
                  </label>
               </div>
               <div className="divide-y [overflow-wrap:anywhere]">
                  {listedAssignments.map(assignment => (
                     <div key={assignment.id} className="grid items-center gap-3 py-4 md:grid-cols-[1.4fr_1fr_1fr_auto]">
                        <div className="min-w-0">
                           <h3 className="font-semibold">{assignment.learning_area}</h3>
                           {assignment.course_code && <p className="text-sm text-muted-foreground">{assignment.course_code}</p>}
                           <SubjectLink assignment={assignment} subjects={props.subjects} />
                        </div>
                        <div className="min-w-0 text-sm">
                           <p className="font-medium">{assignment.group_name_snapshot}</p>
                           <p className="text-muted-foreground">{assignment.period_name_snapshot}</p>
                        </div>
                        <p className="text-sm font-semibold">{assignment.teacher.name}</p>
                        <Button type="button" variant="outline" className="min-h-11 text-destructive"
                           disabled={unassigning !== null}
                           onClick={() => {
                              if (!window.confirm(`Unassign ${assignment.teacher.name} from ${assignment.learning_area} for ${assignment.group_name_snapshot} (${assignment.period_name_snapshot})?\n\nExisting marks will be kept.`)) return;
                              setUnassigning(assignment.id);
                              router.patch(`${rosterUrl}/teaching-assignments/${assignment.id}/deactivate`, {}, {
                                 preserveScroll: true,
                                 onFinish: () => setUnassigning(null),
                              });
                           }}>
                           {unassigning === assignment.id ? 'Unassigning…' : 'Unassign'}
                        </Button>
                     </div>
                  ))}
                  {!listedAssignments.length && <p className="py-6 text-sm text-muted-foreground">
                     {assignmentSearch.trim() ? 'No assignments match your search.' : 'No teachers assigned for this selection.'}
                  </p>}
               </div>
            </Card>
         )}
      </div>
   );
};

AcademicRosters.layout = (page: ReactNode & AcademicRostersProps) => (
   <DashboardLayout children={page} />
);

export default AcademicRosters;
