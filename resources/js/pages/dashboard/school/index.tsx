import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ClipboardCheck, Coins, FileCheck2, Wallet } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import InputError from '@/components/input-error';
import { AcademicFeedback, AcademicTaskNav } from '@/components/academic-task-nav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/layouts/dashboard/layout';

type StudentOption = { id: number; name: string; email: string };
type PeriodOption = {
   id: number;
   name: string;
   level: string;
   marks_open_at: string | null;
   marks_close_at: string | null;
   starts_on: string;
   ends_on: string;
   academic_year?: string | null;
   report_balance_limit_ugx: number | null;
   fee_clearance_percentage: number;
   online_exam_allowance: number;
   physical_results_locked: boolean;
};

function ScheduledPeriod({ period }: { period: PeriodOption }) {
   const { academicZone } = usePage<SharedData & { academicZone: string }>().props;
   const localTime = (value: string | null) => {
      if (!value) return '';
      const parts = new Intl.DateTimeFormat('en-GB', {
         timeZone: academicZone, year: 'numeric', month: '2-digit', day: '2-digit',
         hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).formatToParts(new Date(value));
      const get = (type: string) => parts.find(part => part.type === type)?.value;
      return get('year') + '-' + get('month') + '-' + get('day') + 'T' + get('hour') + ':' + get('minute');
   };
   const windowForm = useForm({ opens: localTime(period.marks_open_at), closes: localTime(period.marks_close_at) });
   const [editing, setEditing] = useState(false);
   const form = useForm({
      name: period.name,
      academic_year: period.academic_year ?? '',
      starts_on: period.starts_on.slice(0, 10),
      ends_on: period.ends_on.slice(0, 10),
   });
   const path = `/dashboard/school-academics/periods/${period.id}`;

   return <li className="space-y-3 py-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
         <div>
            <p className="font-semibold">{period.name}{period.academic_year && <span className="ml-2 font-normal text-muted-foreground">{period.academic_year}</span>}</p>
            <p className="text-muted-foreground">{period.starts_on.slice(0, 10)} to {period.ends_on.slice(0, 10)}</p>
         </div>
         <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" aria-expanded={editing} onClick={() => {
               form.resetAndClearErrors();
               setEditing(!editing);
            }}>{editing ? 'Cancel' : 'Edit period'}</Button>
            <Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={() => {
               if (window.confirm(`Delete “${period.name}”? Any unused teaching assignments in this period will also be removed.`)) {
                  router.delete(path, { preserveScroll: true });
               }
            }}>Delete period</Button>
         </div>
      </div>
      <details className="rounded-lg border p-3">
         <summary className="cursor-pointer font-medium">Marks entry period · {period.marks_close_at ? 'Closes ' + localTime(period.marks_close_at).replace('T', ' ') : 'No deadline set'}</summary>
         <form className="mt-3 grid min-w-0 gap-3 sm:grid-cols-2" onSubmit={event => {
            event.preventDefault();
            windowForm.put(path + '/marks-window', { preserveScroll: true });
         }}>
            <label className="grid min-w-0 gap-1">Opens ({academicZone})
               <Input required className="min-w-0" type="datetime-local" value={windowForm.data.opens} onChange={e => windowForm.setData('opens', e.target.value)} />
            </label>
            <label className="grid min-w-0 gap-1">Closes ({academicZone})
               <Input required className="min-w-0" type="datetime-local" value={windowForm.data.closes} onChange={e => windowForm.setData('closes', e.target.value)} />
            </label>
            {Object.entries(windowForm.errors).map(([field, message]) => <InputError key={field} message={message} />)}
            <Button type="submit" disabled={windowForm.processing}>Save marks entry dates</Button>
         </form>
      </details>
      {editing && <form className="grid gap-3 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2" onSubmit={event => {
         event.preventDefault();
         form.put(path, { preserveScroll: true, onSuccess: () => { form.setDefaults(); setEditing(false); } });
      }}>
         <label className="grid gap-1">Period name<Input required maxLength={80} value={form.data.name} onChange={event => form.setData('name', event.target.value)} /></label>
         <label className="grid gap-1">Academic year (optional)<Input maxLength={24} value={form.data.academic_year} onChange={event => form.setData('academic_year', event.target.value)} /></label>
         <label className="grid gap-1">Starts on<Input required type="date" value={form.data.starts_on} onChange={event => form.setData('starts_on', event.target.value)} /></label>
         <label className="grid gap-1">Ends on<Input required type="date" value={form.data.ends_on} onChange={event => form.setData('ends_on', event.target.value)} /></label>
         {Object.entries(form.errors).map(([field, message]) => <InputError key={field} className="sm:col-span-2" message={message} />)}
         <Button type="submit" className="w-fit" disabled={form.processing}>Save period changes</Button>
      </form>}
   </li>;
}
type PublishedReportOption = {
   id: number;
   period_name_snapshot: string;
   student: StudentOption;
   academic_period: { id: number; name: string };
};

interface SchoolWorkspaceProps extends SharedData {
   tuitionGroups: { id: number; name: string; level_snapshot: string }[];
   tuitionPlans: { id: number; academic_period_id: number; academic_group_id: number; amount_ugx: number; due_on: string | null; charges_count: number; group: { name: string } }[];
   paymentTotals: Partial<Record<'pending' | 'confirmed' | 'reversed', string | number>>;
   individualPolicies: { student_id: number; academic_period_id: number; student_name: string; period_name: string; target: number; held: boolean }[];
   institutionLevel: string;
   permissions: string[];
   studentSearch: string;
   students: StudentOption[];
   periods: PeriodOption[];
   charges: Array<{
      id: number;
      description: string;
      amount_ugx: number;
      student: StudentOption;
      academic_period: { id: number; name: string };
   }>;
   payments: Array<{
      id: number;
      reference: string;
      method: string;
      status: string;
      amount_ugx: number;
      student: StudentOption;
      academic_period: { id: number; name: string };
   }>;
   accessRequests: Array<{
      id: number;
      reason: string;
      created_at: string;
      student: StudentOption;
      academic_period: { id: number; name: string };
   }>;
   publishedReports: PublishedReportOption[];
}

const formatUgx = (amount: number) =>
   `UGX ${new Intl.NumberFormat('en-UG').format(amount)}`;

type PaymentSummary = {
   charged_ugx: number;
   paid_ugx: number;
   balance_ugx: number;
   pending_ugx: number;
   available_ugx: number;
};

const SectionHeading = ({
   title,
   description,
}: {
   title: string;
   description: string;
}) => (
   <div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
   </div>
);

function ClassTuition({ periods, tuitionGroups, tuitionPlans }: Pick<SchoolWorkspaceProps, 'periods' | 'tuitionGroups' | 'tuitionPlans'>) {
   const form = useForm({ academic_period_id: '', academic_group_id: '', amount_ugx: '', due_on: '' });
   const period = periods.find(item => String(item.id) === form.data.academic_period_id);
   const plans = tuitionPlans.filter(item => item.academic_period_id === period?.id);
   const current = plans.find(item => String(item.academic_group_id) === form.data.academic_group_id);
   const locked = Boolean(current?.charges_count);
   const earlierRate = (groupId: string) => {
      const previous = periods.find(item => period && item.starts_on < period.starts_on && item.level === period.level
         && tuitionPlans.some(plan => plan.academic_period_id === item.id && String(plan.academic_group_id) === groupId));
      return previous ? { period: previous, plan: tuitionPlans.find(plan => plan.academic_period_id === previous.id
         && String(plan.academic_group_id) === groupId)! } : undefined;
   };
   const suggested = current ? undefined : earlierRate(form.data.academic_group_id);

   return <Card className="space-y-4 border border-border/70 p-5">
      <SectionHeading title="Set class tuition" description="Set the tuition once per period for each class, stream or programme roster. The system adds it for current and future learners in that roster if they have no fees recorded for the period." />
      <form className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4" onSubmit={event => {
         event.preventDefault();
         form.post('/dashboard/school-academics/class-tuition', { preserveScroll: true });
      }}>
         <PeriodPicker idPrefix="class-tuition" periods={periods} value={form.data.academic_period_id} error={form.errors.academic_period_id} onChange={value => {
            form.clearErrors();
            form.setData({ academic_period_id: value, academic_group_id: '', amount_ugx: '', due_on: '' });
         }} />
         <div className="space-y-2">
            <Label htmlFor="class-tuition-group">Class or programme roster</Label>
            <select id="class-tuition-group" className="h-9 w-full rounded-md border bg-background px-3 text-sm" required disabled={!period} value={form.data.academic_group_id} onChange={event => {
               const existing = plans.find(item => String(item.academic_group_id) === event.target.value);
               const amount = existing?.amount_ugx ?? earlierRate(event.target.value)?.plan.amount_ugx;
               form.clearErrors();
               form.setData({ ...form.data, academic_group_id: event.target.value, amount_ugx: amount === undefined ? '' : String(amount), due_on: existing?.due_on?.slice(0, 10) ?? '' });
            }}>
               <option value="">Choose a roster</option>
               {tuitionGroups.filter(group => group.level_snapshot === period?.level).map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
            </select>
            <InputError message={form.errors.academic_group_id} />
         </div>
         <div className="space-y-2">
            <Label htmlFor="class-tuition-amount">Tuition per learner (UGX)</Label>
            <Input id="class-tuition-amount" type="number" min="1" max="1000000000" step="1" required readOnly={locked} value={form.data.amount_ugx} onChange={event => form.setData('amount_ugx', event.target.value)} />
            <InputError message={form.errors.amount_ugx} />
            {suggested && <p className="text-xs text-muted-foreground">Suggested from {suggested.period.name}. Confirm or edit before saving.</p>}
         </div>
         <div className="space-y-2">
            <Label htmlFor="class-tuition-due">Due date (optional)</Label>
            <Input id="class-tuition-due" type="date" readOnly={locked} value={form.data.due_on} onChange={event => form.setData('due_on', event.target.value)} />
            <InputError message={form.errors.due_on} />
         </div>
         <Button type="submit" className="w-fit" disabled={form.processing || !form.data.academic_group_id || locked}>Save class tuition</Button>
         {locked && <p className="text-sm text-muted-foreground sm:col-span-2 xl:col-span-3">Tuition is locked after the first learner charge is issued.</p>}
      </form>
      {plans.length > 0 && <ul className="divide-y rounded-lg border px-3 text-sm">
         {plans.map(plan => <li key={plan.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="font-medium">{plan.group.name}</span>
            <span>{formatUgx(plan.amount_ugx)} · {plan.charges_count ?? 0} learners charged</span>
         </li>)}
      </ul>}
   </Card>;
}

function StudentPicker({
   idPrefix,
   students,
   value,
   onChange,
   error,
}: {
   idPrefix: string;
   students: StudentOption[];
   value: string;
   onChange: (value: string) => void;
   error?: string;
}) {
   return (
      <div className="space-y-2">
         <Label htmlFor={`${idPrefix}-student-id`}>Student</Label>
         <select
            id={`${idPrefix}-student-id`}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required
         >
            <option value="">Choose a student</option>
            {students.map((student) => (
               <option key={student.id} value={student.id}>
                  {student.name} · {student.email}
               </option>
            ))}
         </select>
         <InputError message={error} />
         {students.length === 0 && (
            <p className="text-xs text-muted-foreground">
               Search for an active student by name or email above.
            </p>
         )}
      </div>
   );
}

function PeriodPicker({
   idPrefix,
   periods,
   value,
   onChange,
   error,
}: {
   idPrefix: string;
   periods: PeriodOption[];
   value: string;
   onChange: (value: string) => void;
   error?: string;
}) {
   return (
      <div className="space-y-2">
         <Label htmlFor={`${idPrefix}-academic-period-id`}>Academic period</Label>
         <select
            id={`${idPrefix}-academic-period-id`}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required
         >
            <option value="">Choose an academic period</option>
            {periods.map((period) => (
               <option key={period.id} value={period.id}>
                  {period.name} · {period.starts_on.slice(0, 10)} to {period.ends_on.slice(0, 10)}
               </option>
            ))}
         </select>
         <InputError message={error} />
      </div>
   );
}

function PaymentEntry({
   payment,
   canVerify,
   canReverse,
}: {
   payment: SchoolWorkspaceProps['payments'][number];
   canVerify: boolean;
   canReverse: boolean;
}) {
   const reverseForm = useForm({ reason: '' });

   return (
      <div className="flex flex-col gap-3 border-t py-4 sm:flex-row sm:items-center sm:justify-between">
         <div className="min-w-0">
            <p className="font-medium">{payment.student.name}</p>
            <p className="mt-1 break-all text-sm text-muted-foreground">
               {payment.reference} · {payment.academic_period.name} · {payment.method.replace('_', ' ')}
            </p>
         </div>
         <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold tabular-nums">{formatUgx(payment.amount_ugx)}</span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
               payment.status === 'confirmed'
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  : payment.status === 'pending'
                    ? 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                    : 'bg-muted text-muted-foreground'
            }`}>
               {payment.status === 'confirmed' ? 'Confirmed' : payment.status === 'pending' ? 'Pending verification' : 'Reversed'}
            </span>
            {payment.status === 'pending' && canVerify && (
               <Button
                  type="button"
                  size="sm"
                  onClick={() => router.post(`/dashboard/school-academics/payments/${payment.id}/confirm`, {}, { preserveScroll: true })}
               >
                  Confirm and allocate
               </Button>
            )}
            {payment.status === 'confirmed' && canReverse && (
               <details className="text-sm">
                  <summary className="cursor-pointer font-medium text-destructive">Reverse</summary>
                  <form
                     className="mt-2 flex min-w-64 gap-2"
                     onSubmit={(event) => {
                        event.preventDefault();
                        reverseForm.post(`/dashboard/school-academics/payments/${payment.id}/reverse`, { preserveScroll: true });
                     }}
                  >
                     <Input
                        aria-label="Reason for payment reversal"
                        required
                        minLength={5}
                        maxLength={1000}
                        placeholder="Reason"
                        value={reverseForm.data.reason}
                        onChange={(event) => reverseForm.setData('reason', event.target.value)}
                     />
                     <Button type="submit" size="sm" variant="destructive" disabled={reverseForm.processing}>
                        Reverse
                     </Button>
                  </form>
                  <InputError message={reverseForm.errors.reason} />
               </details>
            )}
         </div>
      </div>
   );
}

function AccessRequestDecision({
   accessRequest,
}: {
   accessRequest: SchoolWorkspaceProps['accessRequests'][number];
}) {
   const form = useForm({ decision: 'approve', decision_reason: '', expires_at: '' });

   return (
      <div className="border-t py-4">
         <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
               <p className="font-medium">{accessRequest.student.name} · {accessRequest.academic_period.name}</p>
               <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{accessRequest.reason}</p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950 dark:bg-amber-950 dark:text-amber-200">
               Pending review
            </span>
         </div>
         <form
            className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]"
            onSubmit={(event) => {
               event.preventDefault();
               form.transform((data) => ({
                  ...data,
                  expires_at: data.decision === 'approve' ? data.expires_at : undefined,
               }));
               form.post(`/dashboard/school-academics/access-requests/${accessRequest.id}/decision`, {
                  preserveScroll: true,
               });
            }}
         >
            <div className="space-y-2">
               <Label htmlFor={`expiry-${accessRequest.id}`}>Temporary access expiry</Label>
               <Input
                  id={`expiry-${accessRequest.id}`}
                  type="datetime-local"
                  required
                  value={form.data.expires_at}
                  onChange={(event) => form.setData('expires_at', event.target.value)}
               />
               <InputError message={form.errors.expires_at} />
            </div>
            <div className="space-y-2">
               <Label htmlFor={`decision-reason-${accessRequest.id}`}>Decision note (optional)</Label>
               <Input
                  id={`decision-reason-${accessRequest.id}`}
                  maxLength={1000}
                  value={form.data.decision_reason}
                  onChange={(event) => form.setData('decision_reason', event.target.value)}
               />
            </div>
            <div className="flex items-end">
               <Button type="submit" disabled={form.processing}>
                  Grant temporary access
               </Button>
            </div>
            <div className="flex items-end">
               <Button
                  type="button"
                  variant="outline"
                  disabled={form.processing}
                  onClick={() => {
                     form.transform((data) => ({
                        ...data,
                        decision: 'deny',
                        expires_at: undefined,
                     }));
                     form.post(`/dashboard/school-academics/access-requests/${accessRequest.id}/decision`, {
                        preserveScroll: true,
                     });
                  }}
               >
                  Decline
               </Button>
            </div>
            <InputError message={form.errors.decision} />
            <InputError message={form.errors.decision_reason} />
         </form>
      </div>
   );
}

function PeriodAccessPolicy({ period }: { period: PeriodOption }) {
   const form = useForm({
      report_balance_limit_ugx: String(period.report_balance_limit_ugx ?? ''),
      fee_clearance_percentage: String(period.fee_clearance_percentage),
      online_exam_allowance: String(period.online_exam_allowance),
      physical_results_locked: period.physical_results_locked,
      reuse_for_new_periods: false,
   });

   return (
      <form
         className="grid gap-4 border-t py-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end"
         onSubmit={(event) => {
            event.preventDefault();
            form.put(`/dashboard/school-academics/periods/${period.id}/access-policy`, {
               preserveScroll: true,
            });
         }}
      >
         <div className="space-y-2">
            <Label>Maximum unpaid fees (UGX)
               <Input type="number" min="0" step="1" placeholder="Use percentage below"
                  value={form.data.report_balance_limit_ugx}
                  onChange={event => form.setData('report_balance_limit_ugx', event.target.value)} />
            </Label>
            <InputError message={form.errors.report_balance_limit_ugx} />
            <Label htmlFor={`clearance-${period.id}`}>Verified fees required</Label>
            <div className="flex items-center gap-2">
               <Input
                  disabled={form.data.report_balance_limit_ugx !== ''}
                  id={`clearance-${period.id}`}
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  required
                  value={form.data.fee_clearance_percentage}
                  onChange={(event) => form.setData('fee_clearance_percentage', event.target.value)}
               />
               <span className="text-sm text-muted-foreground">%</span>
            </div>
            <InputError message={form.errors.fee_clearance_percentage} />
         </div>
         <div className="space-y-2">
            <Label htmlFor={`online-allowance-${period.id}`}>Online exams allowed below target</Label>
            <Input
               id={`online-allowance-${period.id}`}
               type="number"
               min="0"
               max="1000"
               step="1"
               required
               value={form.data.online_exam_allowance}
               onChange={(event) => form.setData('online_exam_allowance', event.target.value)}
            />
            <InputError message={form.errors.online_exam_allowance} />
         </div>
         <label className="flex min-h-10 items-center gap-3 text-sm">
            <input
               type="checkbox"
               className="size-4 accent-primary"
               checked={form.data.physical_results_locked}
               onChange={(event) => form.setData('physical_results_locked', event.target.checked)}
            />
            Keep physical exam results hidden from students and guardians
         </label>
         <Button type="submit" variant="outline" disabled={form.processing}>
            {form.processing ? 'Saving…' : 'Save policy'}
         </Button>
         <label className="flex items-center gap-2 text-sm sm:col-span-2 xl:col-span-4">
            <input type="checkbox" checked={form.data.reuse_for_new_periods} onChange={event => form.setData('reuse_for_new_periods', event.target.checked)} />
            Use this policy by default when creating new periods at this school level
         </label>
      </form>
   );
}

function DirectAccessGrant({ reports }: { reports: PublishedReportOption[] }) {
   const form = useForm({ report_id: '', reason: '', expires_at: '', balance_ceiling_ugx: '' });

   return (
      <form
         className="mt-4 grid gap-4 border-t pt-4 lg:grid-cols-2"
         onSubmit={(event) => {
            event.preventDefault();
            form.post('/dashboard/school-academics/access-grants', { preserveScroll: true });
         }}
      >
         <div className="space-y-2">
            <Label htmlFor="grant-report">Published report</Label>
            <select
               id="grant-report"
               className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
               required
               value={form.data.report_id}
               onChange={(event) => form.setData('report_id', event.target.value)}
            >
               <option value="">Choose a student and period</option>
               {reports.map((report) => (
                  <option key={report.id} value={report.id}>
                     {report.student.name} · {report.period_name_snapshot}
                  </option>
               ))}
            </select>
            <InputError message={form.errors.report_id} />
         </div>
         <div className="space-y-2">
            <Label htmlFor="grant-balance">Individual release balance (UGX)</Label>
            <Input id="grant-balance" type="number" min="0" step="1" value={form.data.balance_ceiling_ugx}
               onChange={(event) => form.setData('balance_ceiling_ugx', event.target.value)} />
            <InputError message={form.errors.balance_ceiling_ugx} />
            <p className="text-sm text-muted-foreground">Enter the highest outstanding balance allowed to release this student's published physical and online results during this grant. Leave blank for a digital-access exception.</p>
            <Label htmlFor="grant-expiry">Access expires</Label>
            <Input
               id="grant-expiry"
               type="datetime-local"
               required
               value={form.data.expires_at}
               onChange={(event) => form.setData('expires_at', event.target.value)}
            />
            <InputError message={form.errors.expires_at} />
         </div>
         <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="grant-reason">Reason for emergency access</Label>
            <Textarea
               id="grant-reason"
               required
               minLength={10}
               maxLength={1000}
               rows={2}
               value={form.data.reason}
               onChange={(event) => form.setData('reason', event.target.value)}
            />
            <InputError message={form.errors.reason} />
         </div>
         <div className="lg:col-span-2">
            <Button type="submit" disabled={form.processing || reports.length === 0}>
               {form.processing ? 'Saving…' : 'Save report access grant'}
            </Button>
            {reports.length === 0 && (
               <p className="mt-2 text-sm text-muted-foreground">A published report is required before access can be granted.</p>
            )}
         </div>
      </form>
   );
}

function IndividualResultPolicies({ students, periods, individualPolicies }: Pick<SchoolWorkspaceProps, 'students' | 'periods' | 'individualPolicies'>) {
   const form = useForm({ student_id: '', period_id: '', target: '100', held: false, reset: false, reason: '' });
   return (
      <Card id="learner-report-access" className="scroll-mt-24 p-5">
         <SectionHeading title="Individual result access" description="Choose the learner and term, enter the minimum percentage of verified fees they need to open the report, and save the reason. This leaves their fee balance intact." />
         <form className="mt-4 grid gap-3 md:grid-cols-3" onSubmit={event => {
            event.preventDefault();
            form.put(`/dashboard/school-academics/periods/${form.data.period_id}/individual-policy`, { preserveScroll: true, onSuccess: () => form.reset('reason') });
         }}>
            <label className="space-y-1">Learner
               <select required className="block w-full rounded-md border bg-background p-2" value={form.data.student_id} onChange={e => form.setData('student_id', e.target.value)}>
                  <option value="">Select learner</option>
                  {students.map(student => <option key={student.id} value={student.id}>{student.name}</option>)}
               </select>
            </label>
            <label className="space-y-1">Period
               <select required className="block w-full rounded-md border bg-background p-2" value={form.data.period_id} onChange={e => form.setData('period_id', e.target.value)}>
                  <option value="">Select period</option>
                  {periods.map(period => <option key={period.id} value={period.id}>{period.name}</option>)}
               </select>
            </label>
            <label className="space-y-1">Verified fee target (%)
               <Input type="number" min={0} max={100} required={!form.data.reset} disabled={form.data.reset} value={form.data.target} onChange={e => form.setData('target', e.target.value)} />
               <InputError message={form.errors.target} />
            </label>
            <label className="space-y-1">Reason
               <Input required maxLength={500} value={form.data.reason} onChange={e => form.setData('reason', e.target.value)} />
               <InputError message={form.errors.reason} />
            </label>
            <div className="grid gap-2">
               <label><input type="checkbox" className="me-2" disabled={form.data.reset} checked={form.data.held && !form.data.reset} onChange={e => form.setData('held', e.target.checked)} />Hold this learner’s results</label>
               <label><input type="checkbox" className="me-2" checked={form.data.reset} onChange={e => form.setData('reset', e.target.checked)} />Remove the exception and restore the term rule</label>
            </div>
            <Button type="submit" disabled={form.processing || !form.data.period_id || !form.data.student_id}>Save learner policy</Button>
         </form>
         {individualPolicies.length > 0 && <ul className="mt-4 divide-y rounded-lg border">
            {individualPolicies.map(policy => <li key={`${policy.academic_period_id}-${policy.student_id}`} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
               <span>{policy.student_name} · {policy.period_name}</span>
               <Button type="button" variant="outline" size="sm" onClick={() => form.setData({ student_id: String(policy.student_id), period_id: String(policy.academic_period_id), target: String(policy.target), held: Boolean(policy.held), reset: false, reason: '' })}>
                  {policy.held ? 'On hold' : `${policy.target}% target`} · Edit
               </Button>
            </li>)}
         </ul>}
      </Card>
   );
}

const SchoolWorkspace = (props: SchoolWorkspaceProps) => {
   const { institutionLevel, students, periods, studentSearch, permissions } = props;
   const can = (permission: string) => permissions.includes(permission);
   const tasks = [
      ...(can('institution.academics.manage') ? [{ id: 'terms', label: 'Academic periods' } as const] : []),
      ...(can('finance.dashboard.view') || can('finance.statements.view') || can('finance.charges.manage') ? [{ id: 'payments', label: 'Charges & payments' } as const] : []),
      ...(can('finance.access-policy.manage') || can('reports.access.override') ? [{ id: 'access', label: 'Report access' } as const] : []),
   ];
   const [task, setTask] = useState<'terms' | 'payments' | 'access'>(tasks[0]?.id ?? 'access');
   const [policyPeriodId, setPolicyPeriodId] = useState(String(props.institutionContext?.activePeriod?.id ?? periods[0]?.id ?? ''));
   const policyPeriod = periods.find(period => String(period.id) === policyPeriodId);
   const periodForm = useForm({
      name: '',
      academic_year: '',
      use_primary_weights: institutionLevel === 'primary',
      copy_subjects: periods.length > 0,
      starts_on: '',
      ends_on: '',
   });
   const chargeForm = useForm({
      student_id: '',
      academic_period_id: '',
      description: '',
      amount_ugx: '',
      due_on: '',
   });
   const paymentForm = useForm({
      student_id: '',
      academic_period_id: '',
      amount_ugx: '',
      method: 'cash',
      reference: '',
   });
   const { student_id: paymentStudent, academic_period_id: paymentPeriod } = paymentForm.data;
   const [paymentLookup, setPaymentLookup] = useState<{ key: string; summary?: PaymentSummary }>();
   const [paymentRefresh, refreshPayment] = useState(0);
   const lookupKey = `${paymentStudent}:${paymentPeriod}:${paymentRefresh}`;
   const lookup = paymentLookup?.key === lookupKey ? paymentLookup : undefined;
   const paymentSummary = lookup?.summary;
   const setPaymentData = paymentForm.setData;
   useEffect(() => {
      if (!paymentStudent || !paymentPeriod) return;
      const request = new AbortController();
      const query = new URLSearchParams({ student_id: paymentStudent, academic_period_id: paymentPeriod });
      fetch(`/dashboard/school-academics/payments/summary?${query}`, {
         signal: request.signal, headers: { Accept: 'application/json' },
      }).then(async response => {
         if (!response.ok) throw new Error('Fee statement could not be loaded.');
         return (await response.json()) as PaymentSummary;
      }).then(summary => {
         if (request.signal.aborted) return;
         setPaymentData('amount_ugx', summary.available_ugx > 0 ? String(summary.available_ugx) : '');
         setPaymentLookup({ key: lookupKey, summary });
      }).catch(() => {
         if (!request.signal.aborted) setPaymentLookup({ key: lookupKey });
      });
      return () => request.abort();
   }, [lookupKey, paymentStudent, paymentPeriod, setPaymentData]);
   const reportForm = useForm({
      student_id: '',
      academic_period_id: '',
      summary: '',
      results: [{ item: '', score: '', grade: '', comment: '' }],
   });
   const levelName = institutionLevel
      ? institutionLevel[0].toUpperCase() + institutionLevel.slice(1)
      : 'Not configured';

   return (
      <div className="space-y-6">
         <Head title="Academic finance and reports" />
         <section className="flex flex-col gap-4 rounded-2xl border border-primary/15 bg-linear-to-br from-primary/10 to-background p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
               <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                  School operations · {levelName}
               </p>
               <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {can('institution.settings.manage') ? 'Academic finance & reports' : can('finance.payments.verify') ? 'Fee collections & reconciliation' : can('finance.dashboard.view') ? 'Fee payments' : can('institution.academics.manage') ? 'Academic periods & reports' : 'Temporary report clearance'}
               </h1>
               <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  {can('finance.payments.verify') ? 'Review payment references, reconcile tuition and manage access to published results.' : can('finance.dashboard.view') ? 'Find a learner and check payment status.' : can('institution.academics.manage') ? 'Set up academic periods and prepare reports for approval.' : 'Review requests for temporary access to published reports.'}
               </p>
            </div>
            {!institutionLevel && can('institution.settings.manage') && (
               <Button asChild variant="outline">
                  <Link href="/dashboard/settings/system">Choose institution level</Link>
               </Button>
            )}
         </section>
         <AcademicTaskNav tasks={tasks} active={task} onSelect={setTask} />
         <AcademicFeedback />
         {(task !== 'terms' && (can('finance.statements.view') || can('finance.access-policy.manage'))) && <Card className="border border-border/70 p-5">
            <form
               className="flex flex-col gap-3 sm:flex-row"
               onSubmit={event => {
                  event.preventDefault();
                  const query = new FormData(event.currentTarget).get('student_search');
                  router.get('/dashboard/school-academics', { student_search: String(query ?? '') }, { preserveState: true });
               }}
            >
               <div className="flex-1 space-y-2">
                  <Label htmlFor="student-search">Find a student</Label>
                  <Input
                     id="student-search"
                     name="student_search"
                     defaultValue={studentSearch}
                     placeholder="Search by name or email"
                  />
               </div>
               <div className="flex items-end">
                  <Button type="submit" variant="outline">Search</Button>
               </div>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">
               Student pickers show up to 50 active matches. Search first if the learner is not listed.
            </p>
         </Card>}

         <div className="space-y-4" hidden={task !== 'access'}>
         {can('finance.access-policy.manage') && <Card className="border border-border/70 p-5">
            <SectionHeading
               title="Term fee rule"
               description="Set a maximum balance or a verified payment percentage. Use 100% for full payment or 0% for unrestricted fee access. Individual policies take priority."
            />
            <div className="mt-3">
               {periods.length > 0 && <label className="grid max-w-md gap-1 text-sm">Academic period
                  <select className="h-10 rounded-md border bg-background px-3" value={policyPeriodId} onChange={event => setPolicyPeriodId(event.target.value)}>
                     <option value="">Choose a term or semester</option>
                     {periods.map(period => <option key={period.id} value={period.id}>{period.name}</option>)}
                  </select>
               </label>}
               {policyPeriod && <PeriodAccessPolicy key={policyPeriod.id} period={policyPeriod} />}
               {periods.length === 0 && <p className="border-t py-5 text-sm text-muted-foreground">Create an academic period before configuring result access.</p>}
            </div>
         </Card>}
         {can('finance.access-policy.manage') && <IndividualResultPolicies {...props} />}
         </div>

         <div className="space-y-5" hidden={task !== 'terms'}>
            {can('institution.academics.manage') && <Card className="gap-0 border border-border/70 p-5">
               <div className="mb-5 flex items-center gap-3">
                  <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><ClipboardCheck className="h-5 w-5" aria-hidden="true" /></span>
                  <SectionHeading title="Create a term or semester" description="Enter the dates learners may enroll. Reuse the previous term’s teaching assignments or set up new ones in Academic rosters." />
               </div>
               <form
                  className="space-y-4"
                  onSubmit={(event) => {
                     event.preventDefault();
                     periodForm.post('/dashboard/school-academics/periods', { preserveScroll: true });
                  }}
               >
                  <div className="space-y-2">
                     <Label htmlFor="period-name">Period name</Label>
                     <Input id="period-name" required maxLength={80} value={periodForm.data.name} onChange={(event) => periodForm.setData('name', event.target.value)} placeholder="Term 1, 2026" />
                     <InputError message={periodForm.errors.name} />
                     <label className="block space-y-1 text-sm">Academic year (optional)
                        <Input maxLength={24} value={periodForm.data.academic_year} onChange={event => periodForm.setData('academic_year', event.target.value)} placeholder="2027" />
                     </label>
                     {institutionLevel === 'primary' && <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={periodForm.data.use_primary_weights} onChange={event => periodForm.setData('use_primary_weights', event.target.checked)} /> Start with the primary MOT 40% / EOT 60% policy
                     </label>}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                     <div className="space-y-2">
                        <Label htmlFor="period-start">Starts</Label>
                        <Input id="period-start" type="date" required value={periodForm.data.starts_on} onChange={(event) => periodForm.setData('starts_on', event.target.value)} />
                        <InputError message={periodForm.errors.starts_on} />
                     </div>
                     <div className="space-y-2">
                        <Label htmlFor="period-end">Ends</Label>
                        <Input id="period-end" type="date" required value={periodForm.data.ends_on} onChange={(event) => periodForm.setData('ends_on', event.target.value)} />
                        <InputError message={periodForm.errors.ends_on} />
                     </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                     <input type="checkbox" checked={periodForm.data.copy_subjects} onChange={event => periodForm.setData('copy_subjects', event.target.checked)} /> Reuse subjects and teachers from the latest earlier period
                  </label>
                  <p className="text-sm text-muted-foreground">New periods use the school grading scale. Set it once under <Link className="underline underline-offset-2" href="/dashboard/school-academics/reports?task=settings">Academic reports → Report settings</Link>.</p>
                  <Button type="submit" disabled={periodForm.processing || !institutionLevel}>
                     {periodForm.processing ? 'Saving…' : 'Create period'}
                  </Button>
                  {!institutionLevel && <p className="text-sm text-amber-700 dark:text-amber-300">Set the institution level before creating periods.</p>}
               </form>
            </Card>}
            {periods.length > 0 && <Card className="p-5">
               <SectionHeading title="Scheduled periods" description="Edit a term’s name or year here. You can change dates or delete a period before it has learner, exam, finance or report records." />
               <ul className="mt-3 divide-y">{periods.map(period => <ScheduledPeriod key={period.id} period={period} />)}</ul>
            </Card>}
         </div>
         <div className="space-y-5" hidden={task !== 'payments'}>
         {can('finance.charges.manage') && <ClassTuition periods={periods} tuitionGroups={props.tuitionGroups} tuitionPlans={props.tuitionPlans} />}
         {can('finance.statements.view') && <p className="text-sm text-muted-foreground">Confirmed collections across periods <strong className="ml-2 text-foreground">{formatUgx(Number(props.paymentTotals.confirmed ?? 0))}</strong></p>}
         <div className="grid gap-5 xl:grid-cols-2">

               {can('finance.charges.manage') && <details open={Object.keys(chargeForm.errors).length > 0} className="rounded-xl border border-border/70 bg-card p-5">
               <summary className="cursor-pointer font-semibold">Add a one-off charge</summary>
               <div className="mb-5 flex items-center gap-3">
                  <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Coins className="h-5 w-5" aria-hidden="true" /></span>
                  <SectionHeading title="Issue a student charge" description="Add a fee one learner owes, such as an individual transport charge." />
               </div>
               <form
                  className="space-y-4"
                  onSubmit={(event) => {
                     event.preventDefault();
                     chargeForm.post('/dashboard/school-academics/charges', { preserveScroll: true });
                  }}
               >
                  <StudentPicker idPrefix="charge" students={students} value={chargeForm.data.student_id} onChange={(value) => chargeForm.setData('student_id', value)} error={chargeForm.errors.student_id} />
                  <PeriodPicker idPrefix="charge" periods={periods} value={chargeForm.data.academic_period_id} onChange={(value) => chargeForm.setData('academic_period_id', value)} error={chargeForm.errors.academic_period_id} />
                  <div className="grid gap-4 sm:grid-cols-2">
                     <div className="space-y-2">
                        <Label htmlFor="charge-description">Fee item</Label>
                        <Input id="charge-description" required maxLength={120} value={chargeForm.data.description} onChange={(event) => chargeForm.setData('description', event.target.value)} placeholder="Tuition — Term 1" />
                        <InputError message={chargeForm.errors.description} />
                     </div>
                     <div className="space-y-2">
                        <Label htmlFor="charge-amount">Amount (UGX)</Label>
                        <Input id="charge-amount" type="number" min="1" step="1" required value={chargeForm.data.amount_ugx} onChange={(event) => chargeForm.setData('amount_ugx', event.target.value)} />
                        <InputError message={chargeForm.errors.amount_ugx} />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="charge-due">Due date (optional)</Label>
                     <Input id="charge-due" type="date" value={chargeForm.data.due_on} onChange={(event) => chargeForm.setData('due_on', event.target.value)} />
                     <InputError message={chargeForm.errors.due_on} />
                  </div>
                  <Button type="submit" disabled={chargeForm.processing || periods.length === 0}>
                     {chargeForm.processing ? 'Issuing…' : 'Issue charge'}
                  </Button>
                  {periods.length === 0 && <p className="text-sm text-muted-foreground">Create an academic period first.</p>}
               </form>
            </details>}

            {can('finance.payments.record') && <Card className="gap-0 border border-border/70 p-5">
               <div className="mb-5 flex items-center gap-3">
                  <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Wallet className="h-5 w-5" aria-hidden="true" /></span>
                  <SectionHeading title="Record a payment" description="Use this after receiving money. Enter the receipt or transaction reference and choose the term it pays for." />
               </div>
               <form
                  className="space-y-4"
                  onSubmit={(event) => {
                     event.preventDefault();
                     paymentForm.post('/dashboard/school-academics/payments', {
                        preserveScroll: true,
                        onSuccess: () => {
                           paymentForm.setData({ ...paymentForm.data, amount_ugx: '', reference: '' });
                           refreshPayment(value => value + 1);
                        },
                     });
                  }}
               >
                  <StudentPicker idPrefix="payment" students={students} value={paymentStudent} onChange={value => paymentForm.setData({ ...paymentForm.data, student_id: value, amount_ugx: '', reference: '' })} error={paymentForm.errors.student_id} />
                  <PeriodPicker idPrefix="payment" periods={periods} value={paymentPeriod} onChange={value => paymentForm.setData({ ...paymentForm.data, academic_period_id: value, amount_ugx: '', reference: '' })} error={paymentForm.errors.academic_period_id} />
                  {paymentStudent && paymentPeriod && <div aria-live="polite" className="space-y-1 rounded-lg border bg-muted/30 p-3 text-sm">
                     {!lookup && <p>Loading fee balance…</p>}
                     {lookup && !paymentSummary && <p>Could not load the fee balance. <button type="button" className="underline" onClick={() => refreshPayment(value => value + 1)}>Retry</button></p>}
                     {paymentSummary && <>
                        <p>Term fees <strong>{formatUgx(paymentSummary.charged_ugx)}</strong> · Verified paid <strong>{formatUgx(paymentSummary.paid_ugx)}</strong></p>
                        <p>Balance due <strong>{formatUgx(paymentSummary.balance_ugx)}</strong></p>
                        {paymentSummary.pending_ugx > 0 && <p>{formatUgx(paymentSummary.pending_ugx)} awaiting verification. Confirm those receipts in Payment reconciliation.</p>}
                        {paymentSummary.charged_ugx === 0 ? <p>No fees are billed for this learner and period.</p>
                           : paymentSummary.available_ugx === 0 && paymentSummary.balance_ugx === 0 ? <p>This learner’s fees are fully paid.</p>
                           : paymentSummary.available_ugx > 0 && <p>The amount below is prefilled. Enter a lower amount for a partial payment.</p>}
                     </>}
                  </div>}
                  <div className="grid gap-4 sm:grid-cols-2">
                     <div className="space-y-2">
                        <Label htmlFor="payment-amount">Amount (UGX)</Label>
                        <Input id="payment-amount" type="number" min="1" max={paymentSummary?.available_ugx} step="1" required disabled={!paymentSummary?.available_ugx} value={paymentForm.data.amount_ugx} onChange={(event) => paymentForm.setData('amount_ugx', event.target.value)} />
                        <InputError message={paymentForm.errors.amount_ugx} />
                     </div>
                     <div className="space-y-2">
                        <Label htmlFor="payment-method">Payment method</Label>
                        <select id="payment-method" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={paymentForm.data.method} onChange={(event) => paymentForm.setData('method', event.target.value)}>
                           <option value="cash">Cash</option>
                           <option value="mobile_money">Mobile money</option>
                           <option value="bank">Bank</option>
                        </select>
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="payment-reference">Receipt or transaction reference</Label>
                     <Input id="payment-reference" required maxLength={120} value={paymentForm.data.reference} onChange={(event) => paymentForm.setData('reference', event.target.value)} />
                     <InputError message={paymentForm.errors.reference} />
                  </div>
                  <Button type="submit" disabled={paymentForm.processing || !paymentSummary?.available_ugx}>
                   {paymentForm.processing ? 'Saving…' : 'Save payment'}
                  </Button>
               </form>
            </Card>}

         </div>
         </div>
         <div className="space-y-5" hidden={task !== 'terms'}>
            {can('institution.academics.manage') && <details className="rounded-xl border bg-card p-5"><summary className="mb-4 cursor-pointer font-semibold">Historical report entry</summary>
               <div className="mb-5 flex items-center gap-3">
                  <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><FileCheck2 className="h-5 w-5" aria-hidden="true" /></span>
                  <SectionHeading title="Import or correct a historical report" description="For entering older records manually. Review and publish from Results, moderation &amp; reports." />
               </div>
               <form
                  className="space-y-4"
                  onSubmit={(event) => {
                     event.preventDefault();
                     reportForm.post('/dashboard/school-academics/reports', { preserveScroll: true });
                  }}
               >
                  <StudentPicker idPrefix="report" students={students} value={reportForm.data.student_id} onChange={(value) => reportForm.setData('student_id', value)} error={reportForm.errors.student_id} />
                  <PeriodPicker idPrefix="report" periods={periods} value={reportForm.data.academic_period_id} onChange={(value) => reportForm.setData('academic_period_id', value)} error={reportForm.errors.academic_period_id} />
                  <div className="space-y-2">
                     <Label htmlFor="report-summary">Report comment (optional)</Label>
                     <Textarea id="report-summary" rows={2} maxLength={2000} value={reportForm.data.summary} onChange={(event) => reportForm.setData('summary', event.target.value)} />
                     <InputError message={reportForm.errors.summary} />
                  </div>
                  <fieldset className="space-y-3">
                     <legend className="text-sm font-medium">Learning areas and results</legend>
                     {reportForm.data.results.map((result, index) => (
                        <div key={index} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
                           <div className="space-y-2">
                              <Label htmlFor={`result-item-${index}`}>Learning area</Label>
                              <Input id={`result-item-${index}`} required maxLength={80} value={result.item} onChange={(event) => reportForm.setData('results', reportForm.data.results.map((row, rowIndex) => rowIndex === index ? { ...row, item: event.target.value } : row))} />
                              <InputError message={reportForm.errors[`results.${index}.item` as keyof typeof reportForm.errors]} />
                           </div>
                           <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-2">
                                 <Label htmlFor={`result-score-${index}`}>Score</Label>
                                 <Input id={`result-score-${index}`} type="number" min="0" step="any" value={result.score} onChange={(event) => reportForm.setData('results', reportForm.data.results.map((row, rowIndex) => rowIndex === index ? { ...row, score: event.target.value } : row))} />
                              </div>
                              <div className="space-y-2">
                                 <Label htmlFor={`result-grade-${index}`}>Grade</Label>
                                 <Input id={`result-grade-${index}`} maxLength={12} value={result.grade} onChange={(event) => reportForm.setData('results', reportForm.data.results.map((row, rowIndex) => rowIndex === index ? { ...row, grade: event.target.value } : row))} />
                              </div>
                           </div>
                           <div className="space-y-2 sm:col-span-2">
                              <Label htmlFor={`result-comment-${index}`}>Teacher comment (optional)</Label>
                              <Input id={`result-comment-${index}`} maxLength={500} value={result.comment} onChange={(event) => reportForm.setData('results', reportForm.data.results.map((row, rowIndex) => rowIndex === index ? { ...row, comment: event.target.value } : row))} />
                           </div>
                           {reportForm.data.results.length > 1 && (
                              <Button type="button" variant="outline" size="sm" className="w-fit sm:col-span-2" onClick={() => reportForm.setData('results', reportForm.data.results.filter((_, rowIndex) => rowIndex !== index))}>
                                 Remove learning area
                              </Button>
                           )}
                        </div>
                     ))}
                     <InputError message={reportForm.errors.results} />
                     <Button type="button" variant="outline" size="sm" disabled={reportForm.data.results.length >= 30} onClick={() => reportForm.setData('results', [...reportForm.data.results, { item: '', score: '', grade: '', comment: '' }])}>
                        Add learning area
                     </Button>
                  </fieldset>
                  <Button type="submit" disabled={reportForm.processing || periods.length === 0}>
                     {reportForm.processing ? 'Saving…' : 'Save as draft'}
                  </Button>
               </form>
            </details>}
         </div>

         <div className="space-y-5" hidden={task !== 'payments'}>
         {can('finance.dashboard.view') && <Card className="border border-border/70 p-5">
            <SectionHeading title="Payment reconciliation" description="Match a pending entry to a cash receipt, bank statement or mobile-money transaction. Confirmed payments reduce the balance once." />
            <div className="mt-4 divide-y">
               {props.payments.map((payment) => (
                  <PaymentEntry
                     key={payment.id}
                     payment={payment}
                     canVerify={can('finance.payments.verify')}
                     canReverse={can('finance.payments.reverse')}
                  />
               ))}
               {props.payments.length === 0 && <p className="border-t py-5 text-sm text-muted-foreground">No pending or confirmed payments yet.</p>}
            </div>
         </Card>}

         {can('finance.statements.view') && <Card className="border border-border/70 p-5">
            <SectionHeading title="Recent student charges" description="These rows show what each learner was billed for a period. Check the learner’s fee statement for what is still owed." />
            <div className="mt-4 overflow-x-auto">
               <table className="w-full min-w-[560px] text-sm">
                  <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                     <tr>
                        <th className="px-3 py-3 font-medium">Student</th>
                        <th className="px-3 py-3 font-medium">Academic period</th>
                        <th className="px-3 py-3 font-medium">Fee item</th>
                        <th className="px-3 py-3 text-right font-medium">Amount (UGX)</th>
                     </tr>
                  </thead>
                  <tbody>
                     {props.charges.map((charge) => (
                        <tr key={charge.id} className="border-b last:border-0">
                           <td className="px-3 py-3">{charge.student.name}</td>
                           <td className="px-3 py-3">{charge.academic_period.name}</td>
                           <td className="px-3 py-3">{charge.description}</td>
                           <td className="px-3 py-3 text-right font-medium tabular-nums">{formatUgx(charge.amount_ugx)}</td>
                        </tr>
                     ))}
                     {props.charges.length === 0 && (
                        <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">No student charges have been issued.</td></tr>
                     )}
                  </tbody>
               </table>
            </div>
         </Card>}

         </div>
         <div hidden={task !== 'access'}>
         {can('reports.access.override') && <Card className="border border-border/70 p-5">
            <SectionHeading title="Temporary clearance requests" description="Grants apply to one student and one period, require a reason, and always expire." />
            <DirectAccessGrant reports={props.publishedReports} />
            <div className="mt-4 divide-y">
               {props.accessRequests.map((accessRequest) => (
                  <AccessRequestDecision key={accessRequest.id} accessRequest={accessRequest} />
               ))}
               {props.accessRequests.length === 0 && <p className="border-t py-5 text-sm text-muted-foreground">No temporary-access requests are waiting for review.</p>}
            </div>
         </Card>}
         </div>
      </div>
   );
};

SchoolWorkspace.layout = (page: ReactNode & SchoolWorkspaceProps) => (
   <DashboardLayout children={page} />
);

export default SchoolWorkspace;
