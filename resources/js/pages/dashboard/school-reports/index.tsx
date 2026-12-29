import { Head, Link, router, useForm, usePage, useRemember } from '@inertiajs/react';
import { BookOpenCheck, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import InputError from '@/components/input-error';
import { AcademicFeedback, AcademicTaskNav } from '@/components/academic-task-nav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/layouts/dashboard/layout';
import type { ReportTemplate } from '@/components/report-card-document';
import ReportTemplateEditor from './report-template-editor';
import Marksheet from './marksheet';
import WeightedPolicy, { type AssessmentPolicy } from './weighted-policy';
import WeightedMarks from './weighted-marks';

type Mark = {
   id: number;
   score: string | null;
   grade: string | null;
   comment: string | null;
   status: string;
   review_note: string | null;
   academic_report_id: number | null;
   grading_scale: GradingScale;
   physical_exam_id: number | null;
   exam_title: string | null;
   assessment_state?: 'pending' | 'completed' | 'absent' | 'exempted';
};

type Learner = { id: number; name: string; email: string; admission: string | null; submissions: Mark[] };
type PhysicalExam = { id: number; title: string; maximum_score: string; assessment_code?: string | null; scheduled_on?: string | null; instructions?: string | null };
type ExamAssignment = { period_id: number; marksRestriction?: string | null; id: number; label: string; teacher_id: number; physical_exams: PhysicalExam[]; assessments: AssessmentPolicy['assessments'] };

export type Assignment = {
   id: number;
   learning_area: string;
   subject_title: string | null;
   course_code: string | null;
   group_name: string;
   period_name: string;
   level: string;
   grading_scale: GradingScale;
   learners: Learner[];
   physical_exams: PhysicalExam[];
   weighted: AssessmentPolicy | null;
};

type Report = {
   staff_comments?: Partial<Record<CommentSection, string>>;
   id: number;
   submitted_by: number | null;
   status: string;
   academic_summary: { group_id: number; average: number | null; aggregate: number | null; division: string | null; complete: boolean } | null;
   revision: number;
   results?: { item: string; score?: number | string | null; grade?: string | null; comment?: string | null }[];
   online_results?: { exam: string; score: number; total_marks: number }[] | null;
   summary?: string | null;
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

interface SchoolReportsProps extends SharedData {
   reportTotals: Partial<Record<string, number>>;
   commentPeriods: CommentPeriod[];
   institution: { name: string; academic_level: string | null };
   permissions: string[];
   assignments: Assignment[];
   examAssignments: ExamAssignment[];
   markSubmissions: MarkSubmission[];
   reviewQueue: MarkSubmission[];
   compileTargets: Array<{
      missing_subjects: string[];
      student_id: number;
      student_name: string;
      academic_period_id: number;
      period_name: string;
      group_name: string;
      required_marks: number;
      approved_marks: number;
      has_report: boolean;
      weighted: boolean;
   }>;
   reports: Report[];
   reportFilters: { report_search?: string; report_status?: string; period_id?: string };
   analytics?: {
      average: number | null; highest: number | null; lowest: number | null; missing: number; prepared: number; published: number;
      gradeDistribution: Record<string, number>; divisionDistribution: Record<string, number>; subjects: Record<string, number>;
   } | null;
   gradingPeriods: GradingPeriod[];
   schoolGradeBands: SchoolGradeBand[];
   reportTemplate: ReportTemplate | null;
   initialSheet: { assignment: string; exam: string };
}

const academicUrl = '/dashboard/school-academics';
const fieldClass = 'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm';
const commentLabels = { leadership: 'School leadership', academics: 'Academic office' };
type CommentSection = keyof typeof commentLabels;
type CommentRule = { minimum: number | string; comment: string };
type CommentPeriod = { id: number; name: string; report_comment_rules: Partial<Record<CommentSection, CommentRule[]>> | null };
type GradingBand = { minimum: number | string; maximum?: number | string; grade: string };
type SchoolGradeBand = GradingBand & { points: number | string; remark?: string };
export type GradingScale = { maximum: number; bands: GradingBand[] };
type GradingPeriod = GradingScale & { id: number; name: string; level: string; weighted: AssessmentPolicy | null; defaultWeighted: AssessmentPolicy };
const commentSections = (permissions: string[]) => (Object.keys(commentLabels) as CommentSection[])
   .filter(section => permissions.includes(`reports.comments.${section}`));

function GradingScaleForm({ bands }: { bands: SchoolGradeBand[] }) {
   const form = useForm({
      bands: bands.length ? bands : [{ minimum: 0, maximum: '', grade: '', points: 1, remark: '' }],
   });
   const [showDetails, setShowDetails] = useState(false);

   return (
      <form className="space-y-3" onSubmit={event => {
            event.preventDefault();
            form.put(`${academicUrl}/grading-scale`, { preserveScroll: true });
         }}>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showDetails} onChange={event => setShowDetails(event.target.checked)} /> Edit grade points and remarks</label>
            {form.data.bands.map((band, index) => (
               <div key={index} className="grid items-end gap-2 sm:grid-cols-[6rem_6rem_1fr_auto]">
                  <label className="space-y-1 text-sm">From (%)
                     <Input required type="number" min={0} max={100} step={1} value={band.minimum}
                        onChange={event => form.setData('bands', form.data.bands.map((row, i) => i === index ? { ...row, minimum: event.target.value } : row))} />
                  </label>
                  <label className="space-y-1 text-sm">To (%)
                     <Input required type="number" min={0} max={100} step={1} value={band.maximum}
                        onChange={event => form.setData('bands', form.data.bands.map((row, i) => i === index ? { ...row, maximum: event.target.value } : row))} />
                  </label>
                  <label className="space-y-1 text-sm">Grade
                     <Input required maxLength={12} placeholder="C5" value={band.grade}
                        onChange={event => form.setData('bands', form.data.bands.map((row, i) => i === index ? { ...row, grade: event.target.value } : row))} />
                  </label>
                  <Button type="button" variant="outline" disabled={form.data.bands.length === 1}
                     onClick={() => form.setData('bands', form.data.bands.filter((_, i) => i !== index))}>Remove</Button>
                  {showDetails && <div className="grid gap-2 border-b pb-3 sm:col-span-4 sm:grid-cols-[6rem_1fr]">
                     <label className="text-sm">Points<Input required type="number" min={1} max={99} value={band.points}
                        onChange={event => form.setData('bands', form.data.bands.map((row, i) => i === index ? { ...row, points: event.target.value } : row))} /></label>
                     <label className="text-sm">Remark<Input maxLength={100} value={band.remark ?? ''}
                        onChange={event => form.setData('bands', form.data.bands.map((row, i) => i === index ? { ...row, remark: event.target.value } : row))} /></label>
                  </div>}
               </div>
            ))}
            {Object.entries(form.errors).map(([field, message]) => <InputError key={field} message={message} />)}
            <div className="flex flex-wrap gap-2">
               <Button type="button" variant="outline" disabled={form.data.bands.length >= 20}
                  onClick={() => form.setData('bands', [...form.data.bands, { minimum: '', maximum: '', grade: '', points: 1, remark: '' }])}>Add grade band</Button>
               <Button type="submit" disabled={form.processing}>Save school grading</Button>
            </div>
         </form>
   );
}

function PhysicalExamActions({ exam }: { exam: PhysicalExam }) {
   const [editing, setEditing] = useState(false);
   const form = useForm({ exam_title: exam.title, exam_maximum: String(exam.maximum_score), exam_date: exam.scheduled_on ?? '', exam_instructions: exam.instructions ?? '' });
   const path = `${academicUrl}/physical-exams/${exam.id}`;

   return <>
      <Button type="button" variant="ghost" size="sm" aria-expanded={editing} onClick={() => {
         form.resetAndClearErrors();
         setEditing(!editing);
      }}>{editing ? 'Cancel' : 'Edit exam'}</Button>
      <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => {
         if (window.confirm(`Delete “${exam.title}”? An exam with saved marks will be kept.`)) {
            router.delete(path, { preserveScroll: true });
         }
      }}>Delete exam</Button>
      {editing && <form className="grid w-full gap-3 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2" onSubmit={event => {
         event.preventDefault();
         form.put(path, { preserveScroll: true, onSuccess: () => { form.setDefaults(); setEditing(false); } });
      }}>
         {!exam.assessment_code && <>
            <label className="grid gap-1 text-sm">Exam title<Input required maxLength={150} value={form.data.exam_title} onChange={event => form.setData('exam_title', event.target.value)} /></label>
            <label className="grid gap-1 text-sm">Maximum score<Input required type="number" min={1} max={999999.99} step="0.01" value={form.data.exam_maximum} onChange={event => form.setData('exam_maximum', event.target.value)} /></label>
         </>}
         <label className="grid gap-1 text-sm">Exam date<Input type="date" value={form.data.exam_date} onChange={event => form.setData('exam_date', event.target.value)} /></label>
         <label className="grid gap-1 text-sm">Instructions for learners<Input maxLength={2000} value={form.data.exam_instructions} onChange={event => form.setData('exam_instructions', event.target.value)} /></label>
         {Object.entries(form.errors).map(([field, message]) => <InputError key={field} className="sm:col-span-2" message={message} />)}
         <Button type="submit" className="w-fit" disabled={form.processing}>Save exam changes</Button>
      </form>}
   </>;
}

function PhysicalExamSetup({ choices, assignmentId, markableIds, onChooseSubject, onSelect }: {
   choices: ExamAssignment[]; assignmentId: string; markableIds: number[];
   onChooseSubject: (assignment: string) => void;
   onSelect: (assignment: string, exam: PhysicalExam) => void;
}) {
   const form = useForm({ assessment_code: '', exam_title: '', exam_maximum: '100', exam_date: '', exam_instructions: '' });
   const selected = choices.find(choice => String(choice.id) === assignmentId);
   const weighted = Boolean(selected?.assessments.length);

   return <Card id="physical-exams" className="scroll-mt-24 space-y-3 p-5">
      <h2 className="font-semibold">Physical exams</h2>
      <p className="text-sm text-muted-foreground">Choose a subject to see its class list and marks.</p>
      {choices.length === 0 ? <p className="text-sm text-muted-foreground">Set up an active teaching assignment in Academic rosters before creating an exam.</p>
      : <form className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_2fr_1fr_auto]" onSubmit={event => {
         event.preventDefault();
         if (!selected) return;
         form.transform(data => ({ ...data, exam_assignment_id: selected.id }));
         form.post(`${academicUrl}/physical-exams`, { preserveScroll: true, onSuccess: () => form.reset('exam_title', 'exam_date', 'exam_instructions') });
      }}>
         <label className="min-w-0 space-y-1 text-sm sm:col-span-2 lg:col-span-4">Assigned subject
            <select required className={fieldClass} value={assignmentId} onChange={event => {
               form.resetAndClearErrors();
               onChooseSubject(event.target.value);
            }}>
               <option value="">Choose a subject, class and term</option>
               {[...choices].sort((a, b) => a.label.localeCompare(b.label)).map(choice => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
            </select>
         </label>
         {selected?.marksRestriction && <p role="status" className="col-span-full text-sm text-amber-700">{selected.marksRestriction}</p>}
         {selected && !selected.marksRestriction && <>
         {weighted ? <label className="min-w-0 space-y-1 text-sm">Assessment
            <select required className={fieldClass} value={form.data.assessment_code} onChange={event => form.setData('assessment_code', event.target.value)}>
               <option value="">Choose an assessment</option>
               {selected?.assessments.map(paper => <option key={paper.code} value={paper.code}>{paper.code} · {paper.maximum} marks</option>)}
            </select>
         </label> : <>
         <label className="min-w-0 space-y-1 text-sm">Exam title
            <Input required maxLength={150} value={form.data.exam_title} onChange={event => form.setData('exam_title', event.target.value)} placeholder="End-of-term paper" />
         </label>
         <label className="min-w-0 space-y-1 text-sm">Maximum score
            <Input required type="number" step="0.01" min={1} max={999999.99} value={form.data.exam_maximum} onChange={event => form.setData('exam_maximum', event.target.value)} />
         </label>
         </>}
         <details key={assignmentId} className="col-span-full rounded-lg border p-3 text-sm" open={Boolean(form.errors.exam_date || form.errors.exam_instructions)}>
            <summary className="cursor-pointer font-medium">Date and instructions (optional)</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
               <label className="grid min-w-0 gap-1">Exam date
                  <Input className="min-w-0" type="date" value={form.data.exam_date} onChange={event => form.setData('exam_date', event.target.value)} />
               </label>
               <label className="grid min-w-0 gap-1">Instructions for learners
                  <Input maxLength={2000} value={form.data.exam_instructions} onChange={event => form.setData('exam_instructions', event.target.value)} />
               </label>
            </div>
         </details>
         <Button type="submit" className="col-span-full h-auto min-h-10 w-fit max-w-full whitespace-normal" disabled={form.processing}>{weighted ? 'Save assessment schedule' : 'Create physical exam'}</Button>
         {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
         </>}
      </form>}
      {selected && <div className="space-y-2">
         {!weighted && !selected.marksRestriction && selected.physical_exams.length === 0 && <p className="text-sm text-muted-foreground">Create the first exam above to open the class marksheet.</p>}
         {selected.physical_exams.map(exam => <div id={`physical-exam-${exam.id}`} className="flex scroll-mt-24 flex-wrap items-center gap-2 rounded-lg border p-2" key={exam.id}>
            {markableIds.includes(selected.id) && (!weighted || exam.assessment_code)
            ? <Button type="button" className="h-auto min-h-10 max-w-full whitespace-normal break-words" variant="outline" onClick={() => onSelect(String(selected.id), exam)}>
               Enter marks for {exam.title} · {Number(exam.maximum_score)} points
            </Button>
            : <span className="rounded-lg px-3 py-2 text-sm">{exam.title} · {Number(exam.maximum_score)} points</span>}
            {exam.scheduled_on && <span className="text-xs text-muted-foreground">{exam.scheduled_on}</span>}
            <PhysicalExamActions key={`${exam.id}-${exam.title}-${exam.maximum_score}-${exam.scheduled_on}-${exam.instructions}`} exam={exam} />
         </div>)}
      </div>}
   </Card>;
}

function CommentRules({ period, section }: { period: CommentPeriod; section: CommentSection }) {
   const form = useForm({ rules: period.report_comment_rules?.[section] ?? [] as CommentRule[] });
   return <details className="rounded-lg border p-3">
      <summary className="cursor-pointer font-medium">{period.name} · {commentLabels[section]}</summary>
      <form className="mt-3 space-y-3" onSubmit={event => {
         event.preventDefault();
         form.put(`${academicUrl}/periods/${period.id}/comment-rules/${section}`, { preserveScroll: true });
      }}>
         {form.data.rules.map((rule, index) => <div key={index} className="grid items-end gap-2 sm:grid-cols-[8rem_1fr_auto]">
            <label>Minimum score (%)
               <Input required type="number" min={0} max={100} value={rule.minimum} onChange={event => form.setData('rules', form.data.rules.map((row, i) => i === index ? { ...row, minimum: event.target.value } : row))} />
            </label>
            <label>Comment
               <Input required maxLength={1000} value={rule.comment} onChange={event => form.setData('rules', form.data.rules.map((row, i) => i === index ? { ...row, comment: event.target.value } : row))} />
            </label>
            <Button type="button" variant="outline" onClick={() => form.setData('rules', form.data.rules.filter((_, i) => i !== index))}>Remove</Button>
         </div>)}
         {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
         <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={form.data.rules.length >= 10} onClick={() => form.setData('rules', [...form.data.rules, { minimum: '', comment: '' }])}>Add score range</Button>
            <Button type="submit" disabled={form.processing}>Save ranges</Button>
         </div>
      </form>
   </details>;
}

function StaffComment({ report, section }: { report: Report; section: CommentSection }) {
   const form = useForm({ comment: report.staff_comments?.[section] ?? '' });
   return <form className="space-y-2 border-t pt-3" onSubmit={event => {
      event.preventDefault();
      form.put(`${academicUrl}/reports/${report.id}/comments/${section}`, { preserveScroll: true });
   }}>
      <label className="block text-sm font-medium">{commentLabels[section]} comment
         <Textarea maxLength={1000} value={form.data.comment} placeholder="Leave blank to use the score range at publication" onChange={event => form.setData('comment', event.target.value)} />
      </label>
      <InputError message={form.errors.comment} />
      <Button type="submit" size="sm" variant="outline" disabled={form.processing}>Save learner comment</Button>
   </form>;
}

function MarkEntry({
   learner,
   submission,
   onEdit,
}: {
   learner: Learner;
   submission?: Mark;
   onEdit: () => void;
}) {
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
               {submission.academic_group.name} · {submission.academic_period.name}{submission.exam_title ? ` · ${submission.exam_title}` : ''} · {submission.score ?? 'No score'}{submission.grade ? ` · ${submission.grade}` : ''}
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
   userId,
}: {
   report: Report;
   permissions: string[];
   userId: number;
}) {
   const canSubmit = permissions.includes('institution.academics.manage')
      || (permissions.includes('reports.submit') && report.submitted_by === userId);
   const [confirmRelease, setConfirmRelease] = useState(false);
   const [releasing, setReleasing] = useState(false);
   const canRelease = permissions.includes('reports.approve') && permissions.includes('reports.publish')
      && ['submitted', 'reviewed'].includes(report.status);
   const action = report.status === 'draft' && canSubmit
      ? 'submit'
      : report.status === 'submitted' && permissions.includes('reports.approve')
        ? report.academic_summary ? 'review' : 'approve'
        : report.status === 'reviewed' && permissions.includes('reports.approve')
          ? 'approve'
        : report.status === 'approved' && permissions.includes('reports.publish')
          ? 'publish'
          : null;
   const revision = useForm({ action: 'reopen', reason: '' });

   return (
      <div className="flex min-w-0 flex-col gap-3 border-t py-4 [overflow-wrap:anywhere] sm:flex-row sm:items-center sm:justify-between">
         <div>
            <p className="font-medium">{report.student.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{report.period_name_snapshot} · {report.student.email}</p>
         </div>
         <div className="flex flex-wrap items-center gap-3">
            {(permissions.includes('reports.approve') || permissions.includes('reports.publish')) && <a className="text-sm text-primary underline"
               href={`${academicUrl}/reports/${report.id}/document`} target="_blank" rel="noreferrer">Preview report card</a>}
            {report.status === 'published' && report.academic_summary && permissions.includes('reports.publish') && <a className="text-sm text-primary underline"
               href={`${academicUrl}/report-documents/class?period=${report.academic_period.id}&group=${report.academic_summary.group_id}`}>Print class reports</a>}
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize">{report.status}</span>
            {canRelease && (confirmRelease ? (
               <div className="w-full space-y-2 rounded-lg border p-3">
                  <p className="text-sm">Publish {report.student.name}’s report for {report.period_name_snapshot}? School fee rules apply.</p>
                  <div className="flex flex-wrap gap-2">
                     <Button type="button" size="sm" disabled={releasing} onClick={() => {
                        setReleasing(true);
                        router.post(academicUrl + '/reports/' + report.id + '/approve-and-publish', {}, {
                           preserveScroll: true,
                           onFinish: () => { setReleasing(false); setConfirmRelease(false); },
                        });
                     }}>{releasing ? 'Publishing…' : 'Confirm publication'}</Button>
                     <Button type="button" size="sm" variant="outline" disabled={releasing} onClick={() => setConfirmRelease(false)}>Cancel</Button>
                  </div>
               </div>
            ) : <Button type="button" size="sm" onClick={() => setConfirmRelease(true)}>Approve & publish</Button>)}
            {action && !confirmRelease ? (
               <Button
                  type="button"
                  size="sm"
                  onClick={() => router.post(`${academicUrl}/reports/${report.id}/${action}`, {}, { preserveScroll: true })}
               >
                  {action === 'submit' ? 'Submit for review' : action === 'review' ? 'Mark as reviewed' : action === 'approve' ? 'Approve report' : 'Publish report'}
               </Button>
            ) : report.status === 'published' ? (
               <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Published · student access follows financial clearance</span>
            ) : null}
            {report.status === 'published' && permissions.includes('reports.approve') && permissions.includes('reports.publish') && <details>
               <summary className="cursor-pointer text-sm text-primary">Correction or revocation</summary>
               <form className="mt-2 min-w-48 space-y-2" onSubmit={event => {
                  event.preventDefault();
                  if (window.confirm('This removes the published report from the student portal. Continue?')) {
                     revision.post(`${academicUrl}/reports/${report.id}/revision`, { preserveScroll: true });
                  }
               }}>
                  <label className="grid text-sm">Action<select className={fieldClass} value={revision.data.action} onChange={event => revision.setData('action', event.target.value)}>
                     <option value="reopen">Reopen for correction</option><option value="revoke">Revoke report</option>
                  </select></label>
                  <label className="grid text-sm">Reason<Input minLength={10} maxLength={500} required value={revision.data.reason} onChange={event => revision.setData('reason', event.target.value)} /></label>
                  <InputError message={revision.errors.reason} />
                  <Button variant="outline" size="sm" disabled={revision.processing}>Save decision</Button>
               </form>
            </details>}
         </div>
      </div>
   );
}

function ReportPreview({ report }: { report: Report }) {
   if (!report.results) return null;

   return (
      <details className="rounded-lg border bg-muted/30 px-4 py-3">
         <summary className="cursor-pointer text-sm font-semibold">Preview report card</summary>
         <div className="mt-3 space-y-3 text-sm">
            <h3 className="font-medium">Physical exam results</h3>
            <dl className="divide-y">
               {report.results.map((result, index) => (
                  <div key={index} className="grid gap-1 py-2 sm:grid-cols-[1fr_auto]">
                     <dt className="font-medium">{result.item}</dt>
                     <dd className="tabular-nums">{[result.score, result.grade].filter(value => value != null && value !== '').join(' · ') || '—'}</dd>
                     {result.comment && <dd className="text-muted-foreground sm:col-span-2">{result.comment}</dd>}
                  </div>
               ))}
            </dl>
            {report.online_results && report.online_results.length > 0 && (
               <>
                  <h3 className="font-medium">Online exam results saved with this report</h3>
                  <dl className="divide-y">
                     {report.online_results.map((result, index) => (
                        <div key={index} className="flex justify-between gap-4 py-2">
                           <dt>{result.exam}</dt>
                           <dd className="shrink-0 tabular-nums">{result.score} / {result.total_marks}</dd>
                        </div>
                     ))}
                  </dl>
               </>
            )}
            {report.summary && <p className="whitespace-pre-wrap">{report.summary}</p>}
            {report.staff_comments && Object.entries(report.staff_comments).map(([section, comment]) => (
               <p key={section} className="whitespace-pre-wrap"><strong>{commentLabels[section as CommentSection]}</strong><br />{comment}</p>
            ))}
         </div>
      </details>
   );
}

const SchoolReports = (props: SchoolReportsProps) => {
   const { assignments, permissions } = props;
   const can = (permission: string) => permissions.includes(permission);
   const page = usePage<SharedData>();
   const params = new URLSearchParams(page.url.split('?')[1]?.split('#')[0]);
   const requestedTask = params.get('task');
   const filteredReview = params.has('review_assignment_id');
   const [assignmentId, setAssignmentId] = useState(assignments[0]?.id.toString() ?? '');
   const [studentId, setStudentId] = useState('');
   const [selectedReview, setSelectedReview] = useState<number[]>([]);
   const currentChoices = props.examAssignments.filter(row => row.period_id === page.props.institutionContext?.activePeriod?.id);
   const defaultChoice = currentChoices.length === 1 ? currentChoices[0] : assignments.length === 1 ? assignments[0] : null;
   const [sheet, setSheet] = useRemember({
      ...props.initialSheet,
      assignment: props.initialSheet.assignment || (defaultChoice ? String(defaultChoice.id) : ''),
   }, `SchoolReportsSheet:${page.props.institutionContext?.id ?? ''}`);
   const [focusRequest, requestFocus] = useState(0);
   const selectedMarksAssignment = assignments.find(row => String(row.id) === sheet.assignment);
   const entryRestriction = props.examAssignments.find(row => String(row.id) === sheet.assignment)?.marksRestriction;
   const selectedPaper = selectedMarksAssignment?.physical_exams.find(paper => String(paper.id) === sheet.exam);
   const tasks = [
      ...(assignments.length || (can('reports.submit') && !can('institution.academics.manage')) ? [{ id: 'marks', label: 'Physical exams & marks' } as const] : []),
      ...(can('reports.approve') ? [{ id: 'review', label: 'Review marks' } as const] : []),
      { id: 'reports', label: 'Report cards' } as const,
      ...(can('institution.academics.manage') || commentSections(permissions).length ? [{ id: 'settings', label: 'Report settings' } as const] : []),
   ];
   const linkedTask = tasks.find(option => option.id === requestedTask)?.id;
   const [task, setTask] = useState<'marks' | 'review' | 'reports' | 'settings'>(
      linkedTask ?? (props.initialSheet.exam || (can('reports.submit') && !can('reports.approve')) ? 'marks' : props.reviewQueue.length ? 'review' : 'reports'),
   );
   useEffect(() => {
      if (linkedTask) setTask(linkedTask);
   }, [linkedTask]);
   const [settingsPeriod, setSettingsPeriod] = useState('');
   const settingPeriod = props.gradingPeriods.find(period => String(period.id) === settingsPeriod);
   const commentPeriod = props.commentPeriods.find(period => String(period.id) === settingsPeriod);
   const initialAssignment = props.initialSheet.assignment;
   const initialExam = props.initialSheet.exam;
   useEffect(() => {
      if (initialAssignment) {
         setTask('marks');
         setSheet({ assignment: initialAssignment, exam: initialExam });
         requestFocus(count => count + 1);
      }
   }, [initialAssignment, initialExam]);
   useEffect(() => {
      if (!focusRequest || !sheet.exam || selectedPaper?.assessment_code) return;
      const target = selectedPaper ? 'physical-mark-entry' : `physical-exam-${sheet.exam}`;
      document.getElementById(target)?.scrollIntoView({ block: 'start' });
   }, [focusRequest, sheet.exam, selectedPaper?.id, selectedPaper?.assessment_code]);
   const selectSheet = (assignment: string, exam: string) => setSheet({ assignment, exam });
   const readyReports = props.compileTargets.filter(row => !row.weighted && row.required_marks > 0 && row.required_marks === row.approved_marks && !row.has_report);
   const readyWeighted = props.compileTargets.filter(row => row.weighted && row.required_marks > 0 && row.required_marks === row.approved_marks && !row.has_report);
   const draftMarkCount = props.markSubmissions.filter(row => ['draft', 'rejected'].includes(row.status)).length;
   const reportsAwaitingReview = (props.reportTotals.submitted ?? 0) + (props.reportTotals.reviewed ?? 0);
   const learnersBlockedByMarks = props.compileTargets.filter(row => !row.has_report && row.required_marks > row.approved_marks).length;
   const publishReady = (rows: typeof readyReports, prepare_only = false) => {
      router.post(`${academicUrl}/reports/publish-ready`, {
         learners: rows.map(({ student_id, academic_period_id }) => ({ student_id, academic_period_id })),
         prepare_only,
      }, { preserveScroll: true });
   };
   const markForm = useForm({
      teaching_assignment_id: assignments[0]?.id.toString() ?? '',
      physical_exam_id: assignments[0]?.physical_exams[0]?.id.toString() ?? '',
      student_id: '',
      score: '',
      grade: '',
      comment: '',
   });
   const assignment = assignments.find((row) => row.id.toString() === assignmentId);
   const selectedLearner = assignment?.learners.find((learner) => learner.id.toString() === studentId);
   const physicalExam = assignment?.physical_exams.find(exam => String(exam.id) === markForm.data.physical_exam_id);
   const findMark = (learner: Learner | undefined, exam = markForm.data.physical_exam_id) => learner?.submissions
      .find(submission => String(submission.physical_exam_id ?? '') === exam);
   const selectedSubmission = findMark(selectedLearner);
   const assignmentScale = assignment?.grading_scale;
   const gradingScale = selectedSubmission?.grading_scale
      ?? (physicalExam && assignmentScale ? { ...assignmentScale, maximum: Number(physicalExam.maximum_score) } : assignmentScale);
   const automaticGrade = gradingScale && markForm.data.score !== ''
      ? gradingScale.bands.find(band => {
         const percentage = 100 * Number(markForm.data.score) / gradingScale.maximum;
         const mark = band.maximum == null ? percentage : Math.floor(percentage + 1e-9);
         return mark >= Number(band.minimum) && mark <= Number(band.maximum ?? 100);
      })?.grade
      : undefined;

   const selectAssignment = (value: string, examId = assignments.find(row => String(row.id) === value)?.physical_exams[0]?.id.toString() ?? '') => {
      setAssignmentId(value);
      setStudentId('');
      markForm.setData({
         teaching_assignment_id: value,
         physical_exam_id: examId,
         student_id: '',
         score: '',
         grade: '',
         comment: '',
      });
   };

   const editLearnerMark = (rowAssignment: Assignment, learner: Learner) => {
      const submission = findMark(learner);
      setAssignmentId(rowAssignment.id.toString());
      setStudentId(learner.id.toString());
      markForm.setData({
         ...markForm.data,
         teaching_assignment_id: rowAssignment.id.toString(),
         student_id: learner.id.toString(),
         score: submission?.score ?? '',
         grade: submission?.grade ?? '',
         comment: submission?.comment ?? '',
      });
   };

   const workload = [
      ...(assignments.length ? [
         { label: 'Subject assignments', value: assignments.length, task: 'marks' as const },
         { label: 'Drafts and corrections', value: draftMarkCount, task: 'marks' as const },
      ] : []),
      ...(can('reports.approve') ? [
         { label: 'Marks to review', value: props.reviewQueue.length, task: 'review' as const },
         { label: 'Reports awaiting review', value: reportsAwaitingReview, task: 'reports' as const },
      ] : []),
      ...(can('reports.publish') ? [
         { label: 'Waiting for marks', value: learnersBlockedByMarks, task: null },
         { label: 'Ready for report cards', value: readyReports.length + readyWeighted.length, task: 'reports' as const },
         { label: 'Reports published', value: props.reportTotals.published ?? 0, task: 'reports' as const },
      ] : []),
      ...(!can('reports.submit') && !can('reports.approve') && !can('reports.publish') ? [
         { label: 'Reports published', value: props.reportTotals.published ?? 0, task: 'reports' as const },
      ] : []),
   ];

   const workflowMessage = can('reports.publish')
      ? 'Prepare reports after every required mark is approved. Publishing does not bypass the school fee-clearance rules.'
      : can('reports.approve')
        ? 'Review marks first, then review and approve reports. Return any mark that needs correction with a reason.'
        : can('reports.submit')
          ? 'Choose an assigned class and term, enter marks, then submit them for review.'
          : 'View report status and published results available to your role.';

   return (
      <div className="space-y-6">
         <Head title="Academic results and reports" />

         <section className="min-w-0 rounded-2xl border border-primary/15 bg-linear-to-br from-primary/10 via-background to-background p-4 sm:p-8">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
               {props.institution.academic_level ?? 'Institution'} · Academic workflow
            </p>
            <h1 className="mt-2 break-words text-2xl font-semibold tracking-tight sm:text-3xl">
               {can('institution.settings.manage') ? 'School reports' : can('reports.publish') ? 'Approve & publish results' : can('reports.approve') ? 'Review marks' : 'Physical exams & marks'}
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
               {workflowMessage}
            </p>
         </section>

         <Card className="space-y-3 p-4 sm:p-5">
            <div>
               <h2 className="font-semibold">Work at a glance</h2>
               <p className="mt-1 text-sm text-muted-foreground">
                  {can('reports.publish')
                     ? 'Zero blockers means all required marks are approved for the active enrollments shown below.'
                     : can('reports.approve')
                       ? 'Open a count to go straight to the work waiting for you.'
                       : 'Your view includes only actions and records available to your role.'}
               </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
               {workload.map((item) => (
                  <div key={item.label} className="flex min-w-0 items-center justify-between gap-3 rounded-lg border bg-background p-3">
                     <span className="min-w-0 text-sm text-muted-foreground">{item.label}</span>
                     <div className="flex shrink-0 items-center gap-2">
                        <span className="text-lg font-semibold tabular-nums">{item.value}</span>
                        {item.task && (
                           <Button type="button" size="sm" variant="outline" aria-label={item.label} onClick={() => {
                              setTask(item.task);
                              if (item.task === 'marks' && !selectedMarksAssignment && assignments.length === 1) {
                                 selectSheet(String(assignments[0].id), '');
                              }
                              requestAnimationFrame(() => document.getElementById('academic-work')?.scrollIntoView({ block: 'start' }));
                           }}>
                              Open
                           </Button>
                        )}
                     </div>
                  </div>
               ))}
            </div>
         </Card>

         <div id="academic-work" className="scroll-mt-20"><AcademicTaskNav tasks={tasks} active={task} onSelect={setTask} /></div>
         <AcademicFeedback />
         <div className="space-y-4" hidden={task !== 'settings'}>
            {can('institution.academics.manage') && <Card className="space-y-3 p-5">
               <h2 className="font-semibold">School grading scale</h2>
               <p className="text-sm text-muted-foreground">Set From, To and Grade once for all subjects at this school level. Cover 0% to 100% without gaps. The scale applies to new periods and open or upcoming periods that have no marks or reports.</p>
               <GradingScaleForm bands={props.schoolGradeBands} />
            </Card>}
            {props.reportTemplate && <ReportTemplateEditor template={props.reportTemplate} />}
            {(props.gradingPeriods.length > 0 || props.commentPeriods.length > 0) && <details className="space-y-3 rounded-xl border bg-card p-5">
               <summary className="cursor-pointer font-semibold">Term options for assessment weights and comments</summary>
               <label className="grid max-w-md gap-1 text-sm">Academic period
                  <select className={fieldClass} value={settingsPeriod} onChange={event => setSettingsPeriod(event.target.value)}>
                     <option value="">Choose a term or semester</option>
                     {(props.gradingPeriods.length ? props.gradingPeriods : props.commentPeriods).map(period => <option key={period.id} value={period.id}>{period.name}</option>)}
                  </select>
               </label>
               {settingPeriod && <WeightedPolicy key={settingPeriod.id} period={settingPeriod} />}
               {commentPeriod && commentSections(permissions).map(section => <CommentRules key={`${commentPeriod.id}-${section}`} period={commentPeriod} section={section} />)}
            </details>}
         </div>
         <div className="space-y-4" hidden={task !== 'marks'}>
         {['admin', 'instructor'].includes(page.props.auth.user.role) && <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/exams?exam_type=physical">Back to Manage Exams</Link>
         </Button>}
         {can('reports.submit') && !assignments.length && <p className="rounded-lg border p-4 text-sm">Ask your administrator to assign a subject and class before entering marks.</p>}
         {can('reports.submit') && assignments.length > 0 &&
            <PhysicalExamSetup choices={props.examAssignments} assignmentId={sheet.assignment} markableIds={assignments.map(row => row.id)}
               onChooseSubject={assignment => selectSheet(assignment, '')} onSelect={(assignment, exam) => {
               selectSheet(assignment, String(exam.id));
               requestFocus(count => count + 1);
            }} />}
         {!entryRestriction && selectedMarksAssignment?.weighted && <WeightedMarks key={sheet.assignment} assignment={selectedMarksAssignment}
            focusCode={selectedPaper?.assessment_code ?? (sheet.assignment === initialAssignment && !sheet.exam ? params.get('assessment') : null)} focusRequest={focusRequest} />}
         {!entryRestriction && selectedMarksAssignment && !selectedMarksAssignment.weighted && selectedMarksAssignment.physical_exams.length > 0 &&
            <Marksheet assignment={selectedMarksAssignment} examId={sheet.exam} onSelectExam={exam => selectSheet(sheet.assignment, exam)} />}
         {can('reports.submit') && (
            <details className="rounded-xl border bg-card p-5">
               <summary className="cursor-pointer font-semibold">Earlier marks and individual corrections</summary>
               <div className="my-5">
                  <h2 className="flex items-center gap-2 font-semibold"><BookOpenCheck className="size-5 text-primary" /> Individual mark entry</h2>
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
                  {Boolean(assignment?.physical_exams.length) && <div className="space-y-2">
                     <Label htmlFor="mark-physical-exam">Physical exam</Label>
                     <select id="mark-physical-exam" className={fieldClass} value={markForm.data.physical_exam_id}
                        onChange={event => selectAssignment(assignmentId, event.target.value)} required>
                        <option value="">Choose an exam</option>
                        {assignment?.physical_exams.map(exam => <option key={exam.id} value={exam.id}>{exam.title} · / {Number(exam.maximum_score)}</option>)}
                     </select>
                     <InputError message={markForm.errors.physical_exam_id} />
                  </div>}
                  <div className="space-y-2">
                     <Label htmlFor="mark-student">Learner</Label>
                     <select
                        id="mark-student"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={studentId}
                        onChange={(event) => {
                           const value = event.target.value;
                           const learner = assignment?.learners.find((row) => row.id.toString() === value);
                           const submission = findMark(learner);
                           setStudentId(value);
                           markForm.setData({
                              ...markForm.data,
                              student_id: value,
                              score: submission?.score ?? '',
                              grade: submission?.grade ?? '',
                              comment: submission?.comment ?? '',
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
                        <Label htmlFor="mark-score">Score {gradingScale && `/ ${gradingScale.maximum}`}</Label>
                        <Input id="mark-score" required={Boolean(physicalExam)} type="number" min="0" max={gradingScale?.maximum ?? 100} step="0.01" value={markForm.data.score} onChange={(event) => markForm.setData('score', event.target.value)} />
                        <InputError message={markForm.errors.score} />
                     </div>
                     <div className="space-y-2">
                        <Label htmlFor="mark-grade">{physicalExam || automaticGrade ? 'Automatic grade' : 'Grade'}</Label>
                        <Input id="mark-grade" maxLength={12} readOnly={Boolean(physicalExam || automaticGrade)} value={automaticGrade ?? (physicalExam ? '' : markForm.data.grade)} onChange={(event) => markForm.setData('grade', event.target.value)} placeholder={physicalExam ? 'Calculated from score' : 'A'} />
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
                     <InputError message={(markForm.errors as Record<string, string>).submission} />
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
                              <MarkEntry key={learner.id} learner={learner} submission={findMark(learner)} onEdit={() => editLearnerMark(assignment, learner)} />
                           ))}
                           {assignment.learners.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">No active learners are enrolled in this assigned group and period.</td></tr>}
                        </tbody>
                     </table>
                  </div>
               )}
            </details>
         )}

         </div>
         <div hidden={task !== 'review'}>
         {can('reports.approve') && (
            <Card id="mark-moderation" className="scroll-mt-24 border-border/70 p-5">
               <div className="mb-3">
                  <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-primary" /> Mark moderation</h2>
                  {filteredReview && <a className="text-sm text-primary underline" href={`${academicUrl}/reports?task=review`}>View all pending marks</a>}
                  <p className="mt-1 text-sm text-muted-foreground">Reviewers cannot approve their own submissions. Returned marks require a reason and may be corrected by the assigned teacher.</p>
               </div>
               {props.reviewQueue.length > 0 && <div className="mb-2 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" onClick={() => setSelectedReview(selectedReview.length ? [] : props.reviewQueue.map(row => row.id))}>
                     {selectedReview.length ? 'Clear selection' : 'Select all pending marks'}
                  </Button>
                  <Button type="button" disabled={!selectedReview.length} onClick={() => router.post(`${academicUrl}/marksheets/review`, { marks: selectedReview }, {
                     preserveScroll: true, onSuccess: () => setSelectedReview([]),
                  })}>Approve selected ({selectedReview.length})</Button>
               </div>}
               <div className="divide-y">
                  {props.reviewQueue.map((submission) => <div key={submission.id} className="flex items-start gap-3">
                     <input className="mt-5" type="checkbox" aria-label={`Select mark for ${submission.student.name}`} checked={selectedReview.includes(submission.id)}
                        onChange={event => setSelectedReview(event.target.checked ? [...selectedReview, submission.id] : selectedReview.filter(id => id !== submission.id))} />
                     <div className="min-w-0 flex-1"><MarkReview submission={submission} /></div>
                  </div>)}
                  {props.reviewQueue.length === 0 && <p className="border-t py-5 text-sm text-muted-foreground">No submitted marks are awaiting moderation.</p>}
               </div>
            </Card>
         )}

         </div>
         <div className="space-y-4" hidden={task !== 'reports'}>
         {can('reports.publish') && (
            <Card id="prepare-reports" className="scroll-mt-24 border-border/70 p-5">
               <div className="mb-4">
                  <h2 className="font-semibold">Reports ready to issue</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Each report uses the approved marks and the period’s grading and comment rules. Prepare a draft if you need to add an individual comment first.</p>
                  {can('reports.approve') && readyReports.length > 1 && <Button type="button" className="mt-3" onClick={() => publishReady(readyReports.slice(0, 100))}>
                     Publish {Math.min(readyReports.length, 100)} ready reports
                  </Button>}
                  {can('reports.approve') && readyWeighted.length > 1 && <Button type="button" variant="outline" className="mt-3" onClick={() => publishReady(readyWeighted.slice(0, 100), true)}>
                     Prepare {Math.min(readyWeighted.length, 100)} weighted report drafts
                  </Button>}
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-sm">
                     <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                        <tr><th className="px-3 py-3 font-medium max-sm:sticky max-sm:left-0 max-sm:bg-muted">Learner</th><th className="px-3 py-3 font-medium">Group / period</th><th className="px-3 py-3 font-medium">Approved learning areas</th><th className="px-3 py-3 text-right font-medium">Action</th></tr>
                     </thead>
                     <tbody>
                        {props.compileTargets.map((target) => {
                           const ready = target.required_marks > 0 && target.approved_marks === target.required_marks && !target.has_report;

                           return (
                              <tr key={`${target.academic_period_id}-${target.student_id}`} className="border-b last:border-0">
                                 <td className="px-3 py-3 font-medium max-sm:sticky max-sm:left-0 max-sm:w-28 max-sm:max-w-28 max-sm:break-words max-sm:bg-card">{target.student_name}</td>
                                 <td className="px-3 py-3">{target.group_name} · {target.period_name}</td>
                                 <td className="px-3 py-3">
                                    {target.has_report ? 'Report already exists' : target.required_marks === 0 ? 'No active assignments' : `${target.approved_marks} / ${target.required_marks}`}
                                    {!target.has_report && target.missing_subjects.length > 0 && <p className="mt-1 text-xs text-muted-foreground">Awaiting approved marks for {target.missing_subjects.join(', ')}.</p>}
                                 </td>
                                 <td className="px-3 py-3 text-right">
                                    {ready && (
                                       <div className="flex flex-wrap justify-end gap-2"><Button
                                          type="button"
                                          size="sm"
                                          variant="outline"
                                          onClick={() => router.post(`${academicUrl}/reports/compile`, {
                                             student_id: target.student_id,
                                             academic_period_id: target.academic_period_id,
                                          }, { preserveScroll: true })}
                                       >
                                          Prepare draft
                                       </Button>
                                       {!target.weighted && can('reports.approve') && <Button type="button" size="sm" onClick={() => publishReady([target])}>Publish report</Button>}
                                       </div>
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

         {can('reports.view') && (
            <Card id="report-publication" className="scroll-mt-24 border-border/70 p-5">
               <div className="mb-3">
                  <h2 className="font-semibold">Report approval and publication</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Review, approve and publish the report. Learners can open the published report once they meet the fee policy or have individual clearance.</p>
               </div>
               <form method="get" action={`${academicUrl}/reports`} className="mb-3 flex flex-wrap items-end gap-3">
                  {props.gradingPeriods.length > 0 && <label className="grid gap-2 text-sm">Academic period
                     <select className={fieldClass} name="period_id" defaultValue={props.reportFilters.period_id ?? ''}>
                        <option value="">All periods</option>{props.gradingPeriods.map(period => <option key={period.id} value={period.id}>{period.name}</option>)}
                     </select>
                  </label>}
                  <div className="min-w-48 flex-1 space-y-2">
                     <Label htmlFor="report-search">Find a learner’s report</Label>
                     <Input id="report-search" name="report_search" defaultValue={props.reportFilters.report_search} placeholder="Name or email" maxLength={100} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="report-status">Status</Label>
                     <select id="report-status" name="report_status" defaultValue={props.reportFilters.report_status ?? ''} className="h-9 rounded-md border bg-background px-2">
                        <option value="">All statuses</option>
                        <option value="draft">Draft</option>
                        <option value="submitted">Submitted</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="approved">Approved</option>
                        <option value="published">Published</option>
                        <option value="revoked">Revoked</option>
                     </select>
                  </div>
                  <Button type="submit" variant="outline">Filter reports</Button>
               </form>
               {props.analytics && <details className="my-4 rounded-lg border p-3"><summary className="cursor-pointer font-medium">Performance for the selected period</summary>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                     <p>Average {props.analytics.average ?? '—'}% · High {props.analytics.highest ?? '—'}% · Low {props.analytics.lowest ?? '—'}%</p>
                     <p>{props.analytics.missing} saved pending marks</p><p>{props.analytics.published} / {props.analytics.prepared} published</p>
                     <p>Subject averages {Object.entries(props.analytics.subjects).map(([subject, value]) => `${subject} ${value}%`).join(' · ') || '—'}</p>
                     <p>Grades {Object.entries(props.analytics.gradeDistribution).map(([grade, value]) => `${grade} ${value}`).join(' · ') || '—'}</p>
                     <p>Divisions {Object.entries(props.analytics.divisionDistribution).map(([division, value]) => `${division} ${value}`).join(' · ') || '—'}</p>
                  </div>
               </details>}
               <div className="divide-y">
                  {props.reports.map(report => <div key={report.id} className="space-y-3 pb-4">
                     <ReportWorkflow report={report} permissions={permissions} userId={props.auth.user.id} />
                     <ReportPreview report={report} />
                     {report.status !== 'published' && commentSections(permissions).map(section => <StaffComment key={section} report={report} section={section} />)}
                  </div>)}
                  {props.reports.length === 0 && <p className="border-t py-5 text-sm text-muted-foreground">No academic reports match this view.</p>}
               </div>
            </Card>
         )}

         {props.markSubmissions.length > 0 && (
            <details className="rounded-xl border bg-card p-5">
               <summary className="cursor-pointer font-semibold">Recent mark history</summary>
               <div className="mb-3">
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
            </details>
         )}
         </div>
      </div>
   );
};

SchoolReports.layout = (page: ReactNode & SchoolReportsProps) => (
   <DashboardLayout children={page} />
);

export default SchoolReports;
