import { Link } from '@inertiajs/react';
import { ArrowUpRight, Download, LockKeyhole, ScrollText } from 'lucide-react';
import { Card } from '@/components/ui/card';

const formatUgx = (amount: number) =>
   `UGX ${new Intl.NumberFormat('en-UG').format(amount)}`;

export default function AcademicReports({
   reports,
}: {
   reports: StudentAcademicReportOverview[];
}) {
   return (
      <div className="space-y-6">
         <header>
            <p className="text-sm font-medium text-primary">Academic progress</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Report Cards</h1>
            <p className="mt-1 text-sm text-muted-foreground">
               Choose a term below to view your report or check what is holding it up.
            </p>
            <a href="/student/reports/sample/document" className="mt-3 inline-block text-sm font-semibold text-primary underline">Preview or download a sample report</a>
            <a href="/student/guardian-reports" className="mt-3 ml-4 inline-block text-sm text-primary underline">Linked learner reports</a>
         </header>

         {reports.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
               {reports.map((report) => (
                  <Card key={report.id} className="gap-0 border border-border/70 p-5">
                     <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                           <span className="rounded-xl bg-primary/10 p-2.5 text-primary">
                              <ScrollText className="h-5 w-5" aria-hidden="true" />
                           </span>
                           <div>
                              <h2 className="font-semibold">{report.period_name}</h2>
                              <p className="mt-1 text-sm text-muted-foreground">
                                 {report.level[0].toUpperCase() + report.level.slice(1)} · Published {report.published_at ? new Date(report.published_at).toLocaleDateString() : ''}
                              </p>
                           </div>
                        </div>
                        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                           report.access.accessible
                              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                              : 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                        }`}>
                           {!report.access.accessible && <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />}
                           {report.access.accessible ? 'Available' : 'Result on hold'}
                        </span>
                     </div>
                     {report.summary && report.access.accessible && (
                        <p className="mt-4 text-sm text-muted-foreground">{report.summary}</p>
                     )}
                     {!report.access.accessible && (
                        <p className="mt-4 text-sm text-muted-foreground">
                           <span className="mb-1 block">{report.access.individual_hold || report.access.physical_results_locked
                              ? 'Your school has placed a hold on these results. Contact the school office.'
                              : report.access.report_balance_limit_ugx != null
                                ? 'Your balance must be ' + formatUgx(report.access.report_balance_limit_ugx) + ' or less. Contact the bursar for help.'
                                : 'Your verified payments have not reached the school fee requirement. Contact the bursar for help.'}</span>
                           Outstanding balance: <span className="font-semibold text-foreground">{formatUgx(report.access.balance_ugx)}</span>
                           {report.access.pending_ugx > 0 && ` · ${formatUgx(report.access.pending_ugx)} pending verification`}
                        </p>
                     )}
                     {report.access.exception_expires_at && (
                        <p className="mt-3 text-xs text-muted-foreground">
                           Temporary access expires {new Date(report.access.exception_expires_at).toLocaleString()}.
                        </p>
                     )}
                     <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                     <Link
                        href={`/student/reports/${report.id}`}
                        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline"
                     >
                        {report.access.accessible ? 'View report card' : 'View access details'}
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                     </Link>
                     {report.access.accessible && <a href={`/student/reports/${report.id}/document?pdf=1`}
                        className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                        <Download className="size-4" aria-hidden="true" /> Download PDF
                     </a>}
                     </div>
                  </Card>
               ))}
            </div>
         ) : (
            <Card className="border border-dashed p-8 text-center">
               <ScrollText className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
               <h2 className="mt-3 font-semibold">No reports have been published</h2>
               <p className="mt-2 text-sm text-muted-foreground">
                  Approved academic reports will appear here after the school publishes them.
               </p>
            </Card>
         )}
      </div>
   );
}
