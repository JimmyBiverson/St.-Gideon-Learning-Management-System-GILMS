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
      results: Array<{
         assessment_type?: 'physical' | 'online_exam';
         item: string;
         assessment_name?: string | null;
         attempt_number?: number | null;
         score: string | number | null;
         total_marks?: string | number | null;
         grade: string | null;
         comment: string | null;
         status?: string;
         completed_at?: string | null;
      }> | null;
      published_at: string | null;
   };
   access: {
      balance_ugx: number;
      pending_ugx: number;
      accessible: boolean;
      exception_expires_at: string | null;
   };
   pendingRequest: { id: number; reason: string; requested_at: string | null } | null;
}

const formatUgx = (amount: number) =>
   `UGX ${new Intl.NumberFormat('en-UG').format(amount)}`;

const Report = ({ report, access, pendingRequest }: ReportPageProps) => {
   const requestForm = useForm({ reason: '' });
   const physicalResults = report.results?.filter((result) => (result.assessment_type ?? 'physical') === 'physical') ?? [];
   const onlineResults = report.results?.filter((result) => result.assessment_type === 'online_exam') ?? [];

   return (
      <>
         <Head title={`${report.period_name} report`} />
         <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
               <Link href="/student/reports" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  All reports
               </Link>
               {access.accessible && (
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
                     <p className="text-sm font-medium text-primary print:text-black">Academic report</p>
                     <h1 className="mt-1 text-2xl font-semibold">{report.period_name}</h1>
                     <p className="mt-1 text-sm text-muted-foreground print:text-black">
                        {report.level[0].toUpperCase() + report.level.slice(1)}
                        {report.published_at && ` · Published ${new Date(report.published_at).toLocaleDateString()}`}
                     </p>
                  </div>
               </div>

               {access.accessible && report.results ? (
                  <>
                     <section className="mt-5">
                           <h2 className="font-semibold">Physical examination marks</h2>
                           <p className="mt-1 text-sm text-muted-foreground print:text-black">Marks entered by your teacher or lecturer and approved for this report.</p>
                           {physicalResults.length > 0 ? (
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
                                    {physicalResults.map((result, index) => (
                                       <tr key={`${result.item}-${index}`} className="border-b">
                                          <td className="px-4 py-3 font-medium">{result.item}</td>
                                          <td className="px-4 py-3 text-right tabular-nums">{result.score ?? '—'}</td>
                                          <td className="px-4 py-3">{result.grade ?? '—'}</td>
                                          <td className="px-4 py-3">{result.comment ?? '—'}</td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                              </div>
                           ) : (
                              <p className="mt-3 text-sm text-muted-foreground print:text-black">No physical examination marks were recorded for this report.</p>
                           )}
                     </section>
                     <section className="mt-6">
                           <h2 className="font-semibold">Online examination results</h2>
                           <p className="mt-1 text-sm text-muted-foreground print:text-black">Completed attempts for online exams mapped to your group and academic period.</p>
                           {onlineResults.length > 0 ? (
                              <div className="overflow-x-auto">
                              <table className="mt-3 w-full min-w-[620px] text-sm">
                                 <thead className="border-b bg-muted/50 text-left print:bg-white print:text-black">
                                    <tr>
                                       <th className="px-4 py-3 font-semibold">Exam / learning area</th>
                                       <th className="px-4 py-3 text-right font-semibold">Score</th>
                                       <th className="px-4 py-3 font-semibold">Attempt</th>
                                       <th className="px-4 py-3 font-semibold">Status</th>
                                       <th className="px-4 py-3 font-semibold">Completed</th>
                                    </tr>
                                 </thead>
                                 <tbody>
                                    {onlineResults.map((result, index) => (
                                       <tr key={`${result.assessment_name}-${result.attempt_number}-${index}`} className="border-b">
                                          <td className="px-4 py-3">
                                             <p className="font-medium">{result.assessment_name}</p>
                                             <p className="text-xs text-muted-foreground print:text-black">{result.item}</p>
                                          </td>
                                          <td className="px-4 py-3 text-right tabular-nums">
                                             {result.score === null ? '—' : `${result.score} / ${result.total_marks ?? '—'}`}
                                          </td>
                                          <td className="px-4 py-3">{result.attempt_number ?? '—'}</td>
                                          <td className="px-4 py-3 capitalize">{(result.status ?? 'completed').replaceAll('_', ' ')}</td>
                                          <td className="px-4 py-3">{result.completed_at ? new Date(result.completed_at).toLocaleDateString() : '—'}</td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                              </div>
                           ) : (
                              <p className="mt-3 text-sm text-muted-foreground print:text-black">No online examination results were recorded for this report.</p>
                           )}
                     </section>
                     {report.summary && (
                        <div className="mt-6 rounded-xl bg-muted/40 p-4 print:border print:bg-white print:text-black">
                           <h2 className="font-semibold">Report comment</h2>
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
                              The report is published, but viewing it requires financial clearance for this period.
                              The statement remains unchanged if temporary access is granted.
                           </p>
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

                     {pendingRequest ? (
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
