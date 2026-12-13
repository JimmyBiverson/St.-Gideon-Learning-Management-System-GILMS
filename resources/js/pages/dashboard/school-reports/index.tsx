import { Head, router, useForm } from '@inertiajs/react';
import { BookOpenCheck, ClipboardCheck, FileCheck2, GraduationCap, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import InputError from '@/components/input-error';
import WorkspaceSummary from '@/components/workspace-summary';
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
type PhysicalExam = { id: number; title: string; maximum_score: string; assessment_code?: string | null };
type ExamAssignment = { id: number; label: string; teacher_id: number; physical_exams: PhysicalExam[] };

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
export type GradingScale = { maximum: number; bands: GradingBand[] };
type GradingPeriod = GradingScale & { id: number; name: string; level: string; weighted: AssessmentPolicy | null; defaultWeighted: AssessmentPolicy };
const commentSections = (permissions: string[]) => (Object.keys(commentLabels) as CommentSection[])
   .filter(section => permissions.includes(`reports.comments.${section}`));

function GradingScaleForm({ period }: { period: GradingPeriod }) {
   const form = useForm({
      maximum: String(period.maximum),
      bands: period.bands.length > 0
         ? period.bands.map((band, index) => ({
            ...band,
            maximum: band.maximum ?? (index > 0 ? Math.ceil(Number(period.bands[index - 1].minimum)) - 1 : 100),
         })).reverse()
         : [{ minimum: 0, maximum: '', grade: '' }],
   });

   return (
      <details className="rounded-lg border p-3">
         <summary className="cursor-pointer font-medium">{period.name} · <span className="capitalize">{period.level}</span></summary>
         <form className="mt-4 space-y-3" onSubmit={event => {
            event.preventDefault();
            form.put(`${academicUrl}/periods/${period.id}/grading-scale`, { preserveScroll: true });
         }}>
            <div className="max-w-xs space-y-2">
               <Label htmlFor={`grading-maximum-${period.id}`}>Maximum raw score</Label>
               <Input id={`grading-maximum-${period.id}`} required type="number" min={1} step="0.01" value={form.data.maximum}
                  onChange={event => form.setData('maximum', event.target.value)} />
            </div>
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
               </div>
            ))}
            {Object.entries(form.errors).map(([field, message]) => <InputError key={field} message={message} />)}
            <div className="flex flex-wrap gap-2">
               <Button type="button" variant="outline" disabled={form.data.bands.length >= 20}
                  onClick={() => form.setData('bands', [...form.data.bands, { minimum: '', maximum: '', grade: '' }])}>Add grade band</Button>
               <Button type="submit" disabled={form.processing}>Save grading scale</Button>
            </div>
         </form>
      </details>
   );
}

function PhysicalExamSetup({ choices, markableIds, onSelect }: { choices: ExamAssignment[]; markableIds: number[]; onSelect: (assignment: string, exam: string) => void }) {
   const form = useForm({ exam_assignment_id: '', exam_title: '', exam_maximum: '100', exam_date: '', exam_instructions: '' });
   const selected = choices.find(choice => String(choice.id) === form.data.exam_assignment_id);

   return <Card id="physical-exams" className="scroll-mt-24 space-y-3 p-5">
      <h2 className="font-semibold">Physical exams</h2>
      <p className="text-sm text-muted-foreground">Choose a class and learning area to see its exams or add one. Each exam has a maximum score and uses the period’s grade bands.</p>
      {choices.length === 0 ? <p className="text-sm text-muted-foreground">Set up an active teaching assignment in Academic rosters before creating an exam.</p>
      : <form className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_2fr_1fr_auto]" onSubmit={event => {
         event.preventDefault();
         form.post(`${academicUrl}/physical-exams`, { preserveScroll: true, onSuccess: () => form.reset('exam_title', 'exam_date', 'exam_instructions') });
      }}>
         <label className="space-y-1 text-sm">Class and learning area
            <select required className={fieldClass} value={form.data.exam_assignment_id} onChange={event => form.setData('exam_assignment_id', event.target.value)}>
               <option value="">Select a teaching assignment</option>
               {choices.map(choice => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
            </select>
         </label>
         <label className="space-y-1 text-sm">Exam title
            <Input required maxLength={150} value={form.data.exam_title} onChange={event => form.setData('exam_title', event.target.value)} placeholder="End-of-term paper" />
         </label>
         <label className="space-y-1 text-sm">Maximum score
            <Input required type="number" step="0.01" min={1} max={999999.99} value={form.data.exam_maximum} onChange={event => form.setData('exam_maximum', event.target.value)} />
         </label>
         <Button type="submit" disabled={form.processing}>Create physical exam</Button>
         <label className="space-y-1 text-sm">Exam date (optional)
            <Input type="date" value={form.data.exam_date} onChange={event => form.setData('exam_date', event.target.value)} />
         </label>
         <label className="space-y-1 text-sm lg:col-span-3">Instructions for learners (optional)
            <Input maxLength={2000} value={form.data.exam_instructions} onChange={event => form.setData('exam_instructions', event.target.value)} />
         </label>
         {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
      </form>}
      {selected && <div className="flex flex-wrap gap-2">
         {selected.physical_exams.length === 0 && <p className="text-sm text-muted-foreground">No physical exams for this assignment yet.</p>}
         {selected.physical_exams.map(exam => markableIds.includes(selected.id)
            ? <Button key={exam.id} type="button" variant="outline" onClick={() => onSelect(String(selected.id), String(exam.id))}>
               Enter marks for {exam.title} · {Number(exam.maximum_score)} points
            </Button>
            : <span key={exam.id} className="rounded-lg border px-3 py-2 text-sm">{exam.title} · {Number(exam.maximum_score)} points</span>)}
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
      <div className="flex flex-col gap-3 border-t py-4 sm:flex-row sm:items-center sm:justify-between">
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
            {action ? (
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
   const [assignmentId, setAssignmentId] = useState(assignments[0]?.id.toString() ?? '');
   const [studentId, setStudentId] = useState('');
   const [selectedReview, setSelectedReview] = useState<number[]>([]);
   const [sheet, setSheet] = useState(props.initialSheet);
   const initialAssignment = props.initialSheet.assignment;
   const initialExam = props.initialSheet.exam;
   useEffect(() => {
      if (initialAssignment && initialExam) {
         setSheet({ assignment: initialAssignment, exam: initialExam });
         document.getElementById('physical-mark-entry')?.scrollIntoView({ block: 'start' });
      }
   }, [initialAssignment, initialExam]);
   const selectSheet = (assignment: string, exam: string) => setSheet({ assignment, exam });
   const readyReports = props.compileTargets.filter(row => !row.weighted && row.required_marks > 0 && row.required_marks === row.approved_marks && !row.has_report);
   const readyWeighted = props.compileTargets.filter(row => row.weighted && row.required_marks > 0 && row.required_marks === row.approved_marks && !row.has_report);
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

   return (
      <div className="space-y-6">
         <Head title="Academic results and reports" />

         <section className="rounded-2xl border border-primary/15 bg-linear-to-br from-primary/10 via-background to-background p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
               {props.institution.academic_level ?? 'Institution'} · Academic workflow
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
               {can('institution.settings.manage') ? 'Results, moderation & reports' : can('reports.publish') ? 'Approve & publish results' : can('reports.approve') ? 'Review submitted marks' : 'My classes & marking'}
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
               {can('reports.publish') ? 'Review marks, prepare reports, then approve and publish.' : can('reports.submit') ? 'Choose your term and subject. Learners who enroll appear on its marksheet automatically. Enter marks, then submit for review.' : 'Review assessment records for your institution.'}
            </p>
            <nav aria-label="Report tasks" className="mt-4 flex flex-wrap gap-2">
               {can('reports.submit') && assignments.some(row => row.weighted) && <Button asChild size="sm"><a href="#weighted-marks">Enter term marks</a></Button>}
               {can('reports.submit') && assignments.some(row => !row.weighted) && <Button asChild size="sm" variant="outline"><a href="#physical-mark-entry">Enter physical exam marks</a></Button>}
               {can('reports.approve') && <Button asChild size="sm" variant="outline"><a href="#mark-moderation">Review submitted marks</a></Button>}
               {can('reports.publish') && <Button asChild size="sm" variant="outline"><a href="#prepare-reports">Prepare reports</a></Button>}
               {can('reports.view') && <Button asChild size="sm" variant="outline"><a href="#report-publication">{can('reports.publish') ? 'Approve and publish reports' : 'Find reports'}</a></Button>}
            </nav>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
               <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 p-3 text-sm"><GraduationCap className="size-4 text-primary" /> {assignments.length} assigned learning areas</div>
               <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 p-3 text-sm"><ClipboardCheck className="size-4 text-primary" /> {props.reviewQueue.length} marks awaiting review</div>
               <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 p-3 text-sm"><FileCheck2 className="size-4 text-primary" /> {props.reports.length} recent reports</div>
            </div>
         </section>

         <WorkspaceSummary title="Report cards by status" entries={['Draft', 'Submitted', 'Approved', 'Published'].map(label => ({
            label, value: Number(props.reportTotals[label.toLowerCase()] ?? 0),
         }))} />
         {(can('institution.academics.manage') || can('reports.submit')) &&
            <PhysicalExamSetup choices={props.examAssignments} markableIds={assignments.map(row => row.id)} onSelect={(assignment, exam) => {
               selectSheet(assignment, exam);
               document.getElementById('physical-mark-entry')?.scrollIntoView({ block: 'start' });
            }} />}
         {can('reports.submit') && <WeightedMarks assignments={assignments} />}
         {can('reports.submit') && assignments.some(row => !row.weighted) && <Marksheet assignments={assignments.filter(row => !row.weighted)} selection={sheet} onSelect={selectSheet} />}
         {props.reportTemplate && <ReportTemplateEditor template={props.reportTemplate} />}
         {can('institution.academics.manage') && <Card className="space-y-3 p-5">
            <h2 className="font-semibold">Grading scales</h2>
            <p className="text-sm text-muted-foreground">Enter inclusive From and To percentages for each grade. Cover 0 through 100 without gaps or overlaps. For example, 50 to 60 can be C5. Decimals are rounded down to the whole percentage for these bands.</p>
            {props.gradingPeriods.length === 0 && <p className="text-sm text-muted-foreground">Create an academic period to set its scale.</p>}
            {props.gradingPeriods.map(period => <GradingScaleForm key={period.id} period={period} />)}
            <h3 className="font-semibold">Weighted assessment policies</h3>
            <p className="text-sm text-muted-foreground">Set the assessment weights and grading policy before teachers enter marks. The primary preset is MOT 40% and EOT 60%.</p>
            {props.gradingPeriods.map(period => <WeightedPolicy key={period.id} period={period} />)}
         </Card>}
         {commentSections(permissions).length > 0 && <Card className="space-y-3 p-5">
            <h2 className="font-semibold">Report card comment ranges</h2>
            <p className="text-sm text-muted-foreground">At publication, each section uses its highest matching minimum based on the learner’s average physical exam score. A personal comment takes priority.</p>
            {props.commentPeriods.flatMap(period => commentSections(permissions).map(section => <CommentRules key={`${period.id}-${section}`} period={period} section={section} />))}
         </Card>}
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

         {can('reports.approve') && (
            <Card id="mark-moderation" className="scroll-mt-24 border-border/70 p-5">
               <div className="mb-3">
                  <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-primary" /> Mark moderation</h2>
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
                        <tr><th className="px-3 py-3 font-medium">Learner</th><th className="px-3 py-3 font-medium">Group / period</th><th className="px-3 py-3 font-medium">Approved learning areas</th><th className="px-3 py-3 text-right font-medium">Action</th></tr>
                     </thead>
                     <tbody>
                        {props.compileTargets.map((target) => {
                           const ready = target.required_marks > 0 && target.approved_marks === target.required_marks && !target.has_report;

                           return (
                              <tr key={`${target.academic_period_id}-${target.student_id}`} className="border-b last:border-0">
                                 <td className="px-3 py-3 font-medium">{target.student_name}</td>
                                 <td className="px-3 py-3">{target.group_name} · {target.period_name}</td>
                                 <td className="px-3 py-3">
                                    {target.has_report ? 'Report already exists' : target.required_marks === 0 ? 'No active assignments' : `${target.approved_marks} / ${target.required_marks}`}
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
