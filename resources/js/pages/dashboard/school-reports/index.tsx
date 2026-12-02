import { Head, router, useForm } from '@inertiajs/react';
import { BookOpenCheck, ClipboardCheck, FileCheck2, GraduationCap, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/layouts/dashboard/layout';

type Mark = {
   id: number;
   score: string | null;
   grade: string | null;
   comment: string | null;
   status: string;
   review_note: string | null;
   academic_report_id: number | null;
};

type Learner = { id: number; name: string; email: string; submission: Mark | null };

type Assignment = {
   id: number;
   learning_area: string;
   course_code: string | null;
   group_name: string;
   period_name: string;
   level: string;
   learners: Learner[];
};

type Report = {
   id: number;
   status: string;
   period_name_snapshot: string;
   student: { id: number; name: string; email: string };
   academic_period: { id: number; name: string };
};

type MarkSubmission = Mark & {
   student: { id: number; name: string; email: string };
   submitted_by: { id: number; name: string };
   reviewed_by: { id: number; name: string } | null;
   academic_period: { id: number; name: string };
   academic_group: { id: number; name: string };
   teaching_assignment: { id: number; learning_area: string; course_code: string | null };
};

type OnlineExamMapping = {
   id: number;
   academic_period_id: number;
   academic_period_name: string;
   academic_group_id: number;
   academic_group_name: string;
   exam_id: number;
   exam_title: string;
   learning_area: string;
   total_marks: string | number;
};

interface SchoolReportsProps extends SharedData {
   institution: { name: string; academic_level: string | null };
   permissions: string[];
   assignments: Assignment[];
   markSubmissions: MarkSubmission[];
   reviewQueue: MarkSubmission[];
   compileTargets: Array<{
      student_id: number;
      student_name: string;
      academic_period_id: number;
      period_name: string;
      group_name: string;
      required_marks: number;
      approved_marks: number;
      mapped_online_exams: number;
      has_report: boolean;
   }>;
   reports: Report[];
   onlineExamMappings: OnlineExamMapping[];
   academicPeriods: Array<{ id: number; name: string; level: string }>;
   academicGroups: Array<{ id: number; name: string; level_snapshot: string }>;
   onlineExams: Array<{ id: number; title: string; total_marks: string | number }>;
}

const academicUrl = '/dashboard/school-academics';

function MarkEntry({
   learner,
   onEdit,
}: {
   learner: Learner;
   onEdit: () => void;
}) {
   const submission = learner.submission;

   return (
      <tr className="border-b last:border-0">
         <td className="px-3 py-3">
            <p className="font-medium">{learner.name}</p>
            <p className="text-xs text-muted-foreground">{learner.email}</p>
         </td>
         <td className="px-3 py-3 tabular-nums">{submission?.score ?? '—'}</td>
         <td className="px-3 py-3">{submission?.grade ?? '—'}</td>
         <td className="px-3 py-3">
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
               submission?.status === 'approved'
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  : submission?.status === 'submitted'
                    ? 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                    : submission?.status === 'rejected'
                      ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'
                      : 'bg-muted text-muted-foreground'
            }`}>
               {submission?.status ?? 'Not entered'}
            </span>
            {submission?.review_note && (
               <p className="mt-1 max-w-xs text-xs text-muted-foreground">{submission.review_note}</p>
            )}
         </td>
         <td className="px-3 py-3 text-right">
            {submission && ['draft', 'rejected'].includes(submission.status) && (
               <Button type="button" size="sm" variant="outline" onClick={onEdit}>
                  Edit draft
               </Button>
            )}
            {submission?.status === 'draft' && (
               <Button
                  type="button"
                  size="sm"
                  className="ml-2"
                  onClick={() => router.post(`${academicUrl}/mark-submissions/${submission.id}/submit`, {}, { preserveScroll: true })}
               >
                  Submit
               </Button>
            )}
         </td>
      </tr>
   );
}

function MarkReview({ submission }: { submission: MarkSubmission }) {
   const form = useForm({ review_note: '' });
   const submitDecision = (decision: 'approve' | 'return') => {
      form.transform((data) => ({ ...data, decision }));
      form.post(`${academicUrl}/mark-submissions/${submission.id}/review`, { preserveScroll: true });
   };

   return (
      <div className="grid gap-3 border-t py-4 lg:grid-cols-[1.2fr_1fr_auto] lg:items-center">
         <div>
            <p className="font-medium">{submission.student.name} · {submission.teaching_assignment.learning_area}</p>
            <p className="mt-1 text-sm text-muted-foreground">
               {submission.academic_group.name} · {submission.academic_period.name} · {submission.score ?? 'No score'}{submission.grade ? ` · ${submission.grade}` : ''}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Submitted by {submission.submitted_by.name}{submission.comment ? ` · ${submission.comment}` : ''}</p>
         </div>
         <div className="space-y-2">
            <Label htmlFor={`review-note-${submission.id}`}>Reviewer note</Label>
            <Textarea
               id={`review-note-${submission.id}`}
               rows={2}
               maxLength={1000}
               value={form.data.review_note}
               onChange={(event) => form.setData('review_note', event.target.value)}
               placeholder="Required when returning a mark"
            />
            <InputError message={form.errors.review_note} />
         </div>
         <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={form.processing} onClick={() => submitDecision('approve')}>
               Approve
            </Button>
            <Button type="button" variant="outline" disabled={form.processing} onClick={() => submitDecision('return')}>
               Return
            </Button>
         </div>
      </div>
   );
}

function ReportWorkflow({
   report,
   permissions,
}: {
   report: Report;
   permissions: string[];
}) {
   const canSubmit = permissions.includes('reports.submit') || permissions.includes('institution.academics.manage');
   const action = report.status === 'draft' && canSubmit
      ? 'submit'
      : report.status === 'submitted' && permissions.includes('reports.approve')
        ? 'approve'
        : report.status === 'approved' && permissions.includes('reports.publish')
          ? 'publish'
          : null;

   return (
      <div className="flex flex-col gap-3 border-t py-4 sm:flex-row sm:items-center sm:justify-between">
         <div>
            <p className="font-medium">{report.student.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{report.period_name_snapshot} · {report.student.email}</p>
         </div>
         <div className="flex items-center gap-3">
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize">{report.status}</span>
            {action ? (
               <Button
                  type="button"
                  size="sm"
                  onClick={() => router.post(`${academicUrl}/reports/${report.id}/${action}`, {}, { preserveScroll: true })}
               >
                  {action === 'submit' ? 'Submit for approval' : action === 'approve' ? 'Approve report' : 'Publish report'}
               </Button>
            ) : report.status === 'published' ? (
               <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Published · student access follows financial clearance</span>
            ) : null}
         </div>
      </div>
   );
}

const SchoolReports = (props: SchoolReportsProps) => {
   const { assignments, permissions } = props;
   const can = (permission: string) => permissions.includes(permission);
   const [assignmentId, setAssignmentId] = useState(assignments[0]?.id.toString() ?? '');
   const [studentId, setStudentId] = useState('');
   const markForm = useForm({
      teaching_assignment_id: assignments[0]?.id.toString() ?? '',
      student_id: '',
      score: '',
      grade: '',
      comment: '',
   });
   const mappingForm = useForm({
      academic_period_id: '',
      academic_group_id: '',
      exam_id: '',
      learning_area: '',
   });
   const assignment = assignments.find((row) => row.id.toString() === assignmentId);
   const selectedLearner = assignment?.learners.find((learner) => learner.id.toString() === studentId);
   const selectedSubmission = selectedLearner?.submission;
   const selectedPeriod = props.academicPeriods.find((period) => period.id.toString() === mappingForm.data.academic_period_id);
   const mappingGroups = props.academicGroups.filter((group) => group.level_snapshot === selectedPeriod?.level);

   const selectAssignment = (value: string) => {
      setAssignmentId(value);
      setStudentId('');
      markForm.setData({
         teaching_assignment_id: value,
         student_id: '',
         score: '',
         grade: '',
         comment: '',
      });
   };

   const editLearnerMark = (rowAssignment: Assignment, learner: Learner) => {
      setAssignmentId(rowAssignment.id.toString());
      setStudentId(learner.id.toString());
      markForm.setData({
         teaching_assignment_id: rowAssignment.id.toString(),
         student_id: learner.id.toString(),
         score: learner.submission?.score ?? '',
         grade: learner.submission?.grade ?? '',
         comment: learner.submission?.comment ?? '',
      });
   };

   return (
      <div className="space-y-6">
         <Head title="Academic results and reports" />

         <section className="rounded-2xl border border-primary/15 bg-linear-to-br from-primary/10 via-background to-background p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
               {props.institution.academic_level ?? 'Institution'} · Academic workflow
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Results, moderation & reports</h1>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
               Teachers submit marks only for their assigned learners and learning areas. Academic reviewers moderate each mark; only approved marks can be compiled into a report, which remains unpublished until its separate report workflow is complete.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
               <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 p-3 text-sm"><GraduationCap className="size-4 text-primary" /> {assignments.length} assigned learning areas</div>
               <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 p-3 text-sm"><ClipboardCheck className="size-4 text-primary" /> {props.reviewQueue.length} marks awaiting review</div>
               <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 p-3 text-sm"><FileCheck2 className="size-4 text-primary" /> {props.reports.length} recent reports</div>
            </div>
         </section>

         {can('reports.submit') && (
            <Card className="border-border/70 p-5">
               <div className="mb-5">
                  <h2 className="flex items-center gap-2 font-semibold"><BookOpenCheck className="size-5 text-primary" /> Enter marks for an assigned learner</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Drafts can be corrected; submitted marks are locked until a reviewer returns them.</p>
               </div>
               <form
                  className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
                  onSubmit={(event) => {
                     event.preventDefault();
                     markForm.post(`${academicUrl}/mark-submissions`, {
                        preserveScroll: true,
                        onSuccess: () => markForm.reset('score', 'grade', 'comment'),
                     });
                  }}
               >
                  <div className="space-y-2">
                     <Label htmlFor="mark-assignment">Class and learning area</Label>
                     <select
                        id="mark-assignment"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={assignmentId}
                        onChange={(event) => selectAssignment(event.target.value)}
                        required
                     >
                        <option value="">Choose an assignment</option>
                        {assignments.map((row) => (
                           <option key={row.id} value={row.id}>{row.group_name} · {row.learning_area} · {row.period_name}</option>
                        ))}
                     </select>
                     <InputError message={markForm.errors.teaching_assignment_id} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="mark-student">Learner</Label>
                     <select
                        id="mark-student"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={studentId}
                        onChange={(event) => {
                           const value = event.target.value;
                           const learner = assignment?.learners.find((row) => row.id.toString() === value);
                           setStudentId(value);
                           markForm.setData({
                              ...markForm.data,
                              student_id: value,
                              score: learner?.submission?.score ?? '',
                              grade: learner?.submission?.grade ?? '',
                              comment: learner?.submission?.comment ?? '',
                           });
                        }}
                        required
                     >
                        <option value="">Choose an assigned learner</option>
                        {assignment?.learners.map((learner) => (
                           <option key={learner.id} value={learner.id}>{learner.name} · {learner.email}</option>
                        ))}
                     </select>
                     <InputError message={markForm.errors.student_id} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                     <div className="space-y-2">
                        <Label htmlFor="mark-score">Score</Label>
                        <Input id="mark-score" type="number" min="0" max="999999.99" step="0.01" value={markForm.data.score} onChange={(event) => markForm.setData('score', event.target.value)} />
                        <InputError message={markForm.errors.score} />
                     </div>
                     <div className="space-y-2">
                        <Label htmlFor="mark-grade">Grade</Label>
                        <Input id="mark-grade" maxLength={12} value={markForm.data.grade} onChange={(event) => markForm.setData('grade', event.target.value)} placeholder="A" />
                        <InputError message={markForm.errors.grade} />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="mark-comment">Teacher comment</Label>
                     <Textarea id="mark-comment" rows={2} maxLength={500} value={markForm.data.comment} onChange={(event) => markForm.setData('comment', event.target.value)} />
                     <InputError message={markForm.errors.comment} />
                  </div>
                  <div className="flex flex-wrap items-end gap-2 xl:col-span-4">
                     <Button type="submit" disabled={markForm.processing || !assignment || !selectedLearner || ['submitted', 'approved'].includes(selectedSubmission?.status ?? '')}>
                        {markForm.processing ? 'Saving…' : selectedSubmission?.status === 'rejected' ? 'Save corrected draft' : 'Save mark draft'}
                     </Button>
                     <InputError message={markForm.errors.submission} />
                     {selectedSubmission?.status === 'draft' && (
                        <Button type="button" variant="outline" onClick={() => router.post(`${academicUrl}/mark-submissions/${selectedSubmission.id}/submit`, {}, { preserveScroll: true })}>
                           Submit for moderation
                        </Button>
                     )}
                     {assignment && <p className="text-xs text-muted-foreground">{assignment.learners.length} assigned learner(s) · {assignment.level} · {assignment.course_code ?? assignment.learning_area}</p>}
                  </div>
               </form>

               {assignment && (
                  <div className="mt-6 overflow-x-auto">
                     <table className="w-full min-w-[700px] text-sm">
                        <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                           <tr><th className="px-3 py-3 font-medium">Learner</th><th className="px-3 py-3 font-medium">Score</th><th className="px-3 py-3 font-medium">Grade</th><th className="px-3 py-3 font-medium">Status</th><th className="px-3 py-3 text-right font-medium">Action</th></tr>
                        </thead>
                        <tbody>
                           {assignment.learners.map((learner) => (
                              <MarkEntry key={learner.id} learner={learner} onEdit={() => editLearnerMark(assignment, learner)} />
                           ))}
                           {assignment.learners.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">No active learners are enrolled in this assigned group and period.</td></tr>}
                        </tbody>
                     </table>
                  </div>
               )}
            </Card>
         )}

         {can('reports.approve') && (
            <Card className="border-border/70 p-5">
               <div className="mb-3">
                  <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-primary" /> Mark moderation</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Reviewers cannot approve their own submissions. Returned marks require a reason and may be corrected by the assigned teacher.</p>
               </div>
               <div className="divide-y">
                  {props.reviewQueue.map((submission) => <MarkReview key={submission.id} submission={submission} />)}
                  {props.reviewQueue.length === 0 && <p className="border-t py-5 text-sm text-muted-foreground">No submitted marks are awaiting moderation.</p>}
               </div>
            </Card>
         )}

         {can('reports.publish') && (
            <Card className="border-border/70 p-5">
               <div className="mb-4">
                  <h2 className="font-semibold">Compile period results into reports</h2>
                  <p className="mt-1 text-sm text-muted-foreground">A draft report snapshots approved physical marks and completed online attempts mapped to the learner’s group and period. Attempts awaiting manual grading must be finalized first.</p>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-sm">
                     <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                        <tr><th className="px-3 py-3 font-medium">Learner</th><th className="px-3 py-3 font-medium">Group / period</th><th className="px-3 py-3 font-medium">Approved learning areas</th><th className="px-3 py-3 text-right font-medium">Action</th></tr>
                     </thead>
                     <tbody>
                        {props.compileTargets.map((target) => {
                           const physicalMarksReady = target.required_marks > 0 && target.approved_marks === target.required_marks;
                           const onlineOnlyReady = target.required_marks === 0 && target.mapped_online_exams > 0;
                           const ready = (physicalMarksReady || onlineOnlyReady) && !target.has_report;

                           return (
                              <tr key={`${target.academic_period_id}-${target.student_id}`} className="border-b last:border-0">
                                 <td className="px-3 py-3 font-medium">{target.student_name}</td>
                                 <td className="px-3 py-3">{target.group_name} · {target.period_name}</td>
                                 <td className="px-3 py-3">
                                    {target.has_report
                                       ? 'Report already exists'
                                       : `${target.approved_marks} / ${target.required_marks} physical marks · ${target.mapped_online_exams} mapped online exam(s)`}
                                 </td>
                                 <td className="px-3 py-3 text-right">
                                    {ready && (
                                       <Button
                                          type="button"
                                          size="sm"
                                          onClick={() => router.post(`${academicUrl}/reports/compile`, {
                                             student_id: target.student_id,
                                             academic_period_id: target.academic_period_id,
                                          }, { preserveScroll: true })}
                                       >
                                          Compile draft report
                                       </Button>
                                    )}
                                 </td>
                              </tr>
                           );
                        })}
                        {props.compileTargets.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">No active period enrollments are ready for compilation.</td></tr>}
                     </tbody>
                  </table>
               </div>
            </Card>
         )}

         {can('institution.academics.manage') && (
            <Card className="border-border/70 p-5">
               <div className="mb-4">
                  <h2 className="font-semibold">Map online exams to academic groups</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                     Explicitly associate a published online exam with the institution, period, and learner group. Exam difficulty level is not used as the institution level.
                  </p>
               </div>
               <form
                  className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
                  onSubmit={(event) => {
                     event.preventDefault();
                     mappingForm.post(`${academicUrl}/online-exam-mappings`, {
                        preserveScroll: true,
                        onSuccess: () => mappingForm.reset(),
                     });
                  }}
               >
                  <div className="space-y-2">
                     <Label htmlFor="online-exam-period">Academic period</Label>
                     <select
                        id="online-exam-period"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={mappingForm.data.academic_period_id}
                        onChange={(event) => mappingForm.setData({
                           ...mappingForm.data,
                           academic_period_id: event.target.value,
                           academic_group_id: '',
                        })}
                        required
                     >
                        <option value="">Choose a period</option>
                        {props.academicPeriods.map((period) => (
                           <option key={period.id} value={period.id}>{period.name} · {period.level}</option>
                        ))}
                     </select>
                     <InputError message={mappingForm.errors.academic_period_id} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="online-exam-group">Class, stream, programme or cohort</Label>
                     <select
                        id="online-exam-group"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={mappingForm.data.academic_group_id}
                        onChange={(event) => mappingForm.setData('academic_group_id', event.target.value)}
                        disabled={!selectedPeriod}
                        required
                     >
                        <option value="">Choose a group</option>
                        {mappingGroups.map((group) => (
                           <option key={group.id} value={group.id}>{group.name}</option>
                        ))}
                     </select>
                     <InputError message={mappingForm.errors.academic_group_id} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="online-exam-select">Published online exam</Label>
                     <select
                        id="online-exam-select"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={mappingForm.data.exam_id}
                        onChange={(event) => mappingForm.setData('exam_id', event.target.value)}
                        required
                     >
                        <option value="">Choose an exam</option>
                        {props.onlineExams.map((exam) => (
                           <option key={exam.id} value={exam.id}>{exam.title} · {exam.total_marks} marks</option>
                        ))}
                     </select>
                     <InputError message={mappingForm.errors.exam_id} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="online-exam-area">Learning area</Label>
                     <Input
                        id="online-exam-area"
                        maxLength={100}
                        value={mappingForm.data.learning_area}
                        onChange={(event) => mappingForm.setData('learning_area', event.target.value)}
                        placeholder="e.g. Mathematics"
                        required
                     />
                     <InputError message={mappingForm.errors.learning_area} />
                  </div>
                  <div className="flex items-end xl:col-span-4">
                     <Button type="submit" disabled={mappingForm.processing || props.academicPeriods.length === 0 || props.academicGroups.length === 0 || props.onlineExams.length === 0}>
                        {mappingForm.processing ? 'Saving mapping…' : 'Map exam'}
                     </Button>
                  </div>
               </form>
               {(props.academicPeriods.length === 0 || props.academicGroups.length === 0 || props.onlineExams.length === 0) && (
                  <p className="mt-3 text-sm text-muted-foreground">
                     To map an exam, set up an academic period and group, and publish at least one online exam.
                  </p>
               )}
               <div className="mt-6 divide-y">
                  {props.onlineExamMappings.map((mapping) => (
                     <div key={mapping.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                           <p className="font-medium">{mapping.exam_title} · {mapping.learning_area}</p>
                           <p className="mt-1 text-sm text-muted-foreground">
                              {mapping.academic_group_name} · {mapping.academic_period_name} · {mapping.total_marks} marks
                           </p>
                        </div>
                        <Button
                           type="button"
                           size="sm"
                           variant="outline"
                           onClick={() => router.patch(`${academicUrl}/online-exam-mappings/${mapping.id}/deactivate`, {}, { preserveScroll: true })}
                        >
                           Deactivate
                        </Button>
                     </div>
                  ))}
                  {props.onlineExamMappings.length === 0 && (
                     <p className="border-t py-5 text-sm text-muted-foreground">No online exams are mapped to a learner group and academic period.</p>
                  )}
               </div>
            </Card>
         )}

         {can('reports.view') && (
            <Card className="border-border/70 p-5">
               <div className="mb-3">
                  <h2 className="font-semibold">Report approval and publication</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Published status does not override the student-period financial access decision.</p>
               </div>
               <div className="divide-y">
                  {props.reports.map((report) => <ReportWorkflow key={report.id} report={report} permissions={permissions} />)}
                  {props.reports.length === 0 && <p className="border-t py-5 text-sm text-muted-foreground">No academic reports have been prepared.</p>}
               </div>
            </Card>
         )}

         {props.markSubmissions.length > 0 && (
            <Card className="border-border/70 p-5">
               <div className="mb-3">
                  <h2 className="font-semibold">Recent mark history</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Each mark remains attached to its original assignment, group, period, and grading snapshot.</p>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-sm">
                     <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                        <tr><th className="px-3 py-3 font-medium">Learner</th><th className="px-3 py-3 font-medium">Learning area</th><th className="px-3 py-3 font-medium">Group / period</th><th className="px-3 py-3 font-medium">Mark</th><th className="px-3 py-3 font-medium">Status</th></tr>
                     </thead>
                     <tbody>
                        {props.markSubmissions.map((submission) => (
                           <tr key={submission.id} className="border-b last:border-0">
                              <td className="px-3 py-3">{submission.student.name}</td>
                              <td className="px-3 py-3">{submission.teaching_assignment.course_code ? `${submission.teaching_assignment.course_code} · ` : ''}{submission.teaching_assignment.learning_area}</td>
                              <td className="px-3 py-3">{submission.academic_group.name} · {submission.academic_period.name}</td>
                              <td className="px-3 py-3 tabular-nums">{submission.score ?? '—'}{submission.grade ? ` · ${submission.grade}` : ''}</td>
                              <td className="px-3 py-3 capitalize">{submission.status}{submission.academic_report_id ? ` · Report #${submission.academic_report_id}` : ''}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </Card>
         )}
      </div>
   );
};

SchoolReports.layout = (page: ReactNode & SchoolReportsProps) => (
   <DashboardLayout children={page} />
);

export default SchoolReports;
