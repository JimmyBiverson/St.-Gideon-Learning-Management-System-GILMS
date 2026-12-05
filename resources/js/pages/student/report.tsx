import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, LockKeyhole, Printer, ScrollText } from 'lucide-react';
import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Layout from './partials/layout';

interface ReportPageProps extends SharedData {
   report: {
      id: number;
      period_id: number;
      period_name: string;
      level: string;
      summary: string | null;
      staff_comments: { leadership?: string; academics?: string } | null;
      results: Array<{
         item: string;
         score: string | number | null;
         grade: string | null;
         comment: string | null;
         assessments?: Array<{ title: string; score: number; maximum: number; grade: string | null }>;
      }> | null;
      online_results: Array<{
         exam: string;
         score: number;
         total_marks: number;
         percentage: number;
         attempted_at: string | null;
      }>;
      published_at: string | null;
   };
   access: {
      balance_ugx: number;
      pending_ugx: number;
      accessible: boolean;
      paid_percentage: number;
      clearance_percentage: number;
      financially_cleared: boolean;
      physical_results_locked: boolean;
      individual_hold: boolean;
      exception_expires_at: string | null;
   };
   pendingRequest: { id: number; reason: string; requested_at: string | null } | null;
}

const formatUgx = (amount: number) =>
   `UGX ${new Intl.NumberFormat('en-UG').format(amount)}`;

const Report = ({ report, access, pendingRequest }: ReportPageProps) => {
   const requestForm = useForm({ reason: '' });

   return (
      <>
         <Head title={`${report.period_name} report`} />
         <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
               <Link href="/student/reports" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  All report cards
               </Link>
               {(access.accessible || report.online_results.length > 0) && (
                  <div className="flex gap-2">
                     <Button type="button" variant="outline" onClick={() => window.print()}>
                        <Printer aria-hidden="true" /> Print
                     </Button>
                     <Button asChild>
                        <a href={`/student/reports/${report.id}/download`}>
                           <Download aria-hidden="true" /> Download report
                        </a>
                     </Button>
                  </div>
               )}
            </div>

            <Card className="gap-0 border border-border/70 p-6 print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none">
               <div className="flex items-start gap-4 border-b pb-5 print:border-black">
                  <span className="rounded-xl bg-primary/10 p-3 text-primary print:hidden">
                     <ScrollText className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                  <p className="text-sm font-medium text-primary print:text-black">Academic report card</p>
                     <h1 className="mt-1 text-2xl font-semibold">{report.period_name}</h1>
                     <p className="mt-1 text-sm text-muted-foreground print:text-black">
                        {report.level[0].toUpperCase() + report.level.slice(1)}
                        {report.published_at && ` · Published ${new Date(report.published_at).toLocaleDateString()}`}
                     </p>
                  </div>
               </div>

               {report.online_results.length > 0 && (
                  <section className="mt-5">
                     <h2 className="font-semibold">Online exam results</h2>
                     <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[520px] text-sm">
                           <thead className="border-b bg-muted/50 text-left print:bg-white print:text-black">
                              <tr>
                                 <th className="px-4 py-3 font-semibold">Online exam</th>
                                 <th className="px-4 py-3 text-right font-semibold">Score</th>
                                 <th className="px-4 py-3 text-right font-semibold">Percentage</th>
                                 <th className="px-4 py-3 font-semibold">Completed</th>
                              </tr>
                           </thead>
                           <tbody>
                              {report.online_results.map((result, index) => (
                                 <tr key={`${result.exam}-${index}`} className="border-b">
                                    <td className="px-4 py-3 font-medium">{result.exam}</td>
                                    <td className="px-4 py-3 text-right tabular-nums">
                                       {result.score} / {result.total_marks}
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums">{result.percentage}%</td>
                                    <td className="px-4 py-3">
                                       {result.attempted_at ? new Date(result.attempted_at).toLocaleDateString() : '—'}
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </section>
               )}

               {access.accessible && report.results ? (
                  <>
                     <h2 className="mt-5 font-semibold">Physical exam results</h2>
                     <div className="overflow-x-auto">
                        <table className="mt-3 w-full min-w-[520px] text-sm">
                           <thead className="border-b bg-muted/50 text-left print:bg-white print:text-black">
                              <tr>
                                 <th className="px-4 py-3 font-semibold">Learning area</th>
                                 <th className="px-4 py-3 text-right font-semibold">Score</th>
                                 <th className="px-4 py-3 font-semibold">Grade</th>
                                 <th className="px-4 py-3 font-semibold">Teacher comment</th>
                              </tr>
                           </thead>
                           <tbody>
                              {report.results.map((result, index) => (
                                 <tr key={`${result.item}-${index}`} className="border-b">
                                    <td className="px-4 py-3 font-medium">
                                       {result.item}
                                       {Boolean(result.assessments?.length) && <ul className="mt-1 space-y-1 text-xs font-normal text-muted-foreground print:text-black">
                                          {result.assessments?.map(assessment => <li key={assessment.title}>
                                             {assessment.title} · {assessment.score} / {assessment.maximum}{assessment.grade ? ` · ${assessment.grade}` : ''}
                                          </li>)}
                                       </ul>}
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums">{result.score ?? '—'}</td>
                                    <td className="px-4 py-3">{result.grade ?? '—'}</td>
                                    <td className="px-4 py-3">{result.comment ?? '—'}</td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                     {Object.entries(report.staff_comments ?? {}).map(([section, comment]) => (
                        <div key={section} className="mt-4 break-inside-avoid rounded-lg border p-4">
                           <h3 className="font-semibold">{section === 'leadership' ? 'School leadership' : 'Academic office'}</h3>
                           <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{comment}</p>
                        </div>
                     ))}
                     {report.summary && (
                        <div className="mt-6 rounded-xl bg-muted/40 p-4 print:border print:bg-white print:text-black">
                           <h2 className="font-semibold">Report summary</h2>
                           <p className="mt-2 text-sm leading-6">{report.summary}</p>
                        </div>
                     )}
                     {access.exception_expires_at && (
                        <p className="mt-4 text-sm text-muted-foreground print:hidden">
                           Temporary access is active until {new Date(access.exception_expires_at).toLocaleString()}.
                        </p>
                     )}
                  </>
               ) : (
                  <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100 print:border-black print:bg-white print:text-black">
                     <div className="flex items-start gap-3">
                        <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                        <div>
                           <h2 className="font-semibold">Published result on hold</h2>
                           <p className="mt-1 text-sm">
                              {access.individual_hold ? 'The finance office has placed your results on hold for this period.' : access.physical_results_locked
                                 ? 'Physical exam results are currently hidden by the bursar. This control is separate from your fee balance.'
                                 : `The report is published, but viewing it requires at least ${access.clearance_percentage}% of period fees to be verified as paid.`}
                           </p>
                           {!access.financially_cleared && (
                              <p className="mt-3 text-sm">
                                 Verified fees paid: {access.paid_percentage}% of the required {access.clearance_percentage}%.
                                 The statement remains unchanged if temporary digital access is granted.
                              </p>
                           )}
                           <p className="mt-3 text-sm font-semibold">
                              Outstanding balance: {formatUgx(access.balance_ugx)}
                           </p>
                           {access.pending_ugx > 0 && (
                              <p className="mt-1 text-sm">
                                 Pending payments: {formatUgx(access.pending_ugx)}. They do not clear the balance until verified.
                              </p>
                           )}
                           <div className="mt-4 flex flex-wrap gap-3 print:hidden">
                              <Button asChild variant="outline">
                                 <Link href="/student/fees">Open fee statement</Link>
                              </Button>
                           </div>
                        </div>
                     </div>

                     {!access.individual_hold && !access.physical_results_locked && !access.financially_cleared && (
                        pendingRequest ? (
                           <p className="mt-5 rounded-lg border border-amber-300 p-3 text-sm font-medium dark:border-amber-800 print:hidden">
                              Temporary access request is awaiting review.
                           </p>
                        ) : (
                           <form
                              className="mt-5 space-y-3 print:hidden"
                              onSubmit={(event) => {
                                 event.preventDefault();
                                 requestForm.post(`/student/reports/${report.period_id}/clearance-requests`, {
                                    preserveScroll: true,
                                 });
                              }}
                           >
                              <Label htmlFor="clearance-reason">Request temporary access</Label>
                              <Input
                                 id="clearance-reason"
                                 required
                                 minLength={10}
                                 maxLength={1000}
                                 value={requestForm.data.reason}
                                 onChange={(event) => requestForm.setData('reason', event.target.value)}
                                 placeholder="Briefly explain why you need temporary access."
                              />
                              <InputError message={requestForm.errors.reason} />
                              <Button type="submit" disabled={requestForm.processing}>
                                 {requestForm.processing ? 'Submitting…' : 'Send access request'}
                              </Button>
                           </form>
                        )
                     )}
                  </div>
               )}
            </Card>
         </div>
      </>
   );
};

Report.layout = (page: ReactNode & ReportPageProps) => (
   <Layout children={page} tab="reports" />
);

export default Report;
