import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

type Sheet = {
   assignment: number;
   group: string;
   subject: string;
   period: string;
   assessment: string;
   total: number;
   entered: number;
   drafts: number;
   returned: number;
   note: string | null;
   pending: number;
   submitted: string | null;
   url: string;
};

export type TeacherMarksData = { periods: string[]; sheets: Sheet[] };

const keyFor = (sheet: Sheet) => sheet.url;
const label = (sheet: Sheet) => sheet.group + ' · ' + sheet.subject;
const action = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold';
const panel = 'min-w-0 rounded-2xl border bg-card p-4 sm:p-6';

export default function TeacherMarks({ data }: { data: TeacherMarksData }) {
   const needed = data.sheets.filter(row => row.entered < row.total || row.drafts);
   const returned = data.sheets.filter(row => row.returned);
   const pending = data.sheets.filter(row => row.pending);
   const multiple = data.periods.length > 1;
   const paper = (row: Sheet) => multiple ? row.assessment + ' · ' + row.period : row.assessment;
   const cards = [
      ['Marks needed', new Set(needed.map(row => row.group)).size, 'Classes with unfinished marks', 'text-primary'],
      ['Awaiting approval', pending.length, 'Submitted marksheets', 'text-blue-600 dark:text-blue-300'],
      ['Returned for correction', returned.length, 'Marksheets to check', 'text-amber-700 dark:text-amber-300'],
   ] as const;

   return (
      <section className="min-w-0 space-y-4 [overflow-wrap:anywhere]" aria-label="Marks overview">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
               <h1 className="text-2xl font-semibold">Marks overview</h1>
               <p className="mt-1 text-sm text-muted-foreground">{data.periods.join(' · ') || 'No active teaching assignments'}</p>
            </div>
            <Link href="/dashboard/school-academics/reports?task=marks" className={action + ' bg-primary text-primary-foreground'}>
               Open marksheet <ArrowRight size={17} />
            </Link>
         </div>
         <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {cards.map(([title, count, hint, color]) => (
               <div key={title} className="min-w-0 rounded-xl border bg-card p-2 sm:p-5">
                  <div className="flex flex-col-reverse gap-1 sm:flex-col sm:gap-3">
                     <h2 className="text-xs font-semibold sm:text-base">{title}</h2>
                     <div className="flex flex-wrap items-center gap-3">
                        <strong className={'text-3xl ' + color}>{count}</strong>
                        <span className="hidden text-sm text-muted-foreground sm:inline">{hint}</span>
                     </div>
                  </div>
               </div>
            ))}
         </div>
         <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
            <div className={panel + ' xl:col-start-1 xl:row-span-2 xl:row-start-1'}>
               <h2 className="text-lg font-semibold">Classes needing marks</h2>
               <div className="mt-5 hidden grid-cols-[2fr_1fr_1.4fr_9rem] gap-3 pb-3 text-sm text-muted-foreground md:grid">
                  <span>Class and subject</span><span>Assessment</span><span>Marks entered</span>
               </div>
               {!needed.length && <p className="mt-4 text-sm text-muted-foreground">No unfinished marksheets for active classes.</p>}
               {needed.map(row => (
                  <div key={keyFor(row)} className="grid items-center gap-3 border-t py-5 md:grid-cols-[2fr_1fr_1.4fr_9rem]">
                     <h3 className="font-semibold">{label(row)}</h3>
                     <span className="text-sm text-muted-foreground">{paper(row)}</span>
                     <div className="space-y-2 text-sm">
                        <p>{row.entered} of {row.total}{row.drafts > 0 && ' · ' + row.drafts + ' draft'}</p>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                           <div className="h-full rounded-full bg-primary" style={{ width: row.entered / row.total * 100 + '%' }} />
                        </div>
                     </div>
                     <Link href={row.url} className={action + ' bg-primary/10 text-primary hover:bg-primary/20'}>
                        {row.entered === row.total ? 'Review draft' : row.entered ? 'Continue' : 'Enter marks'} <ArrowRight size={16} />
                     </Link>
                  </div>
               ))}
            </div>
            <div className={panel + ' order-first xl:order-none xl:col-start-2 xl:row-span-2 xl:row-start-1'}>
               <h2 className="text-lg font-semibold">Returned for correction</h2>
               {!returned.length && <p className="mt-3 text-sm text-muted-foreground">No marks returned for correction.</p>}
               {returned.map(row => (
                  <div className="mt-4 space-y-2" key={keyFor(row)}>
                     <h3 className="font-semibold text-amber-700 dark:text-amber-300">{label(row)} · {paper(row)}</h3>
                     <p className="text-sm">{row.returned} returned {row.returned === 1 ? 'mark' : 'marks'}</p>
                     {row.note && <blockquote className="text-sm">“{row.note}”</blockquote>}
                     <Link href={row.url} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary">Review and correct <ArrowRight size={16} /></Link>
                  </div>
               ))}
               <h2 className="mt-5 border-t pt-5 text-lg font-semibold">Awaiting approval</h2>
               {!pending.length && <p className="mt-3 text-sm text-muted-foreground">No marks awaiting approval.</p>}
               {pending.map(row => (
                  <Link key={keyFor(row)} href={row.url} className="mt-4 block border-l-2 border-blue-400 pl-3">
                     <span className="font-semibold">{label(row)} · {paper(row)}</span>
                     <span className="block text-sm text-muted-foreground">{row.pending} pending{row.submitted && ' · Submitted ' + row.submitted}</span>
                  </Link>
               ))}
            </div>
         </div>
      </section>
   );
}
