import { Link } from '@inertiajs/react';
import { ArrowRight, BookOpen, Download, LockKeyhole } from 'lucide-react';
import studentCourse from '@/routes/student/course';

const panel = 'min-w-0 rounded-2xl border bg-card p-4 sm:p-6';
const shortcut = 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline';
const colors = ['bg-primary', 'bg-blue-400', 'bg-purple-400', 'bg-orange-400', 'bg-cyan-400'];

export default function LearnerOverview(props: StudentDashboardProps) {
   const { primaryCatalog: catalog, courseEnrollments = [], physicalExams = [], learnerToday, learnerBalance, latestReport } = props;
   const subjects = new Map(courseEnrollments.map(({ course, completion }) => [
      course.id, { title: course.title, progress: Math.min(100, Math.max(0, Math.round(completion?.completion ?? 0))) },
   ]));
   const registered = catalog?.subjects.filter(subject => subject.registered) ?? [];
   const ids = [...new Set([...registered.map(subject => subject.id), ...subjects.keys()])];
   const upcoming = physicalExams.filter(exam => exam.date && exam.date >= (learnerToday ?? ''))
      .sort((a, b) => a.date!.localeCompare(b.date!)).slice(0, 3);
   const unscheduled = physicalExams.filter(exam => !exam.date).length;
   const name = props.auth.user?.name?.trim().split(/\s+/)[0];
   const context = [catalog?.class_name, catalog?.period?.name].filter(Boolean).join(' · ');

   return (
      <section className="mb-6 min-w-0 space-y-5 [overflow-wrap:anywhere]" aria-label="Learning overview">
         <header>
            <h1 className="text-2xl font-semibold sm:text-3xl">Welcome back{name && ', ' + name}</h1>
            {context && <p className="mt-1 text-muted-foreground">{context}</p>}
         </header>
         <div className="grid min-w-0 gap-4 xl:grid-cols-[1.45fr_1fr]">
            <section className={panel + ' order-last xl:order-first xl:row-span-2'}>
               <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-semibold">My subjects</h2>
                  <a className={shortcut} href="#subject-list">All subjects <ArrowRight size={16} /></a>
               </div>
               {!ids.length && <p className="mt-4 text-muted-foreground">Choose your subjects below to start learning.</p>}
               {ids.slice(0, 5).map((id, i) => {
                  const entry = subjects.get(id);
                  const title = entry?.title ?? registered.find(subject => subject.id === id)?.title;
                  const color = colors[i % colors.length];
                  return (
                     <div key={id} className="grid items-center gap-3 border-b py-5 last:border-0 md:grid-cols-[1.4fr_1fr_auto]">
                        <div className="flex min-w-0 items-center gap-3">
                           <span className={'grid size-10 shrink-0 place-items-center rounded-xl ' + 'bg-muted'}>
                              <BookOpen className="size-5" />
                           </span>
                           <h3 className="font-semibold">{title}</h3>
                        </div>
                        {entry ? <div className="flex items-center gap-3 text-sm">
                           <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                              <div className={'h-full rounded-full ' + color} style={{ width: entry.progress + '%' }} />
                           </div>
                           {entry.progress}%
                        </div> : <span className="text-sm text-muted-foreground">Enrolled</span>}
                        <Link aria-label={'Open ' + title + ' lessons'} href={studentCourse.show({ id, tab: 'modules' })}
                           className={shortcut + ' justify-center rounded-lg bg-primary/10 px-4'}>
                           {entry?.progress === 100 ? 'Revise' : entry?.progress ? 'Continue' : 'Open subject'} <ArrowRight size={16} />
                        </Link>
                     </div>
                  );
               })}
            </section>
            <section className={panel}>
               <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-semibold">Upcoming exams</h2>
                  <Link href="/student/exams" className={shortcut}>All exams <ArrowRight size={16} /></Link>
               </div>
               {upcoming.map(exam => {
                  const date = new Date(exam.date + 'T12:00:00');
                  return <div key={exam.id} className="flex items-center gap-4 py-3">
                     <time dateTime={exam.date!} className="grid size-14 shrink-0 place-content-center rounded-xl bg-primary/10 text-center font-semibold">
                        <span className="text-xs uppercase text-primary">{date.toLocaleString('en-GB', { month: 'short' })}</span>
                        <span className="text-xl">{date.getDate()}</span>
                     </time>
                     <div><h3 className="font-semibold">{exam.subject}</h3><p className="text-sm text-muted-foreground">{exam.title} · {exam.period}</p></div>
                  </div>;
               })}
               {!upcoming.length && !unscheduled && <p className="mt-3 text-muted-foreground">No upcoming exams scheduled.</p>}
               {unscheduled > 0 && <p className="mt-3 text-sm text-muted-foreground">{unscheduled} {unscheduled === 1 ? 'exam awaits a date' : 'exams await dates'}. Check All exams for details.</p>}
            </section>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
               <section className={panel + ' order-last sm:order-first'}>
                  <h2 className="text-lg font-semibold">Fee balance</h2>
                  <p className={'mt-4 text-xl font-semibold ' + (learnerBalance?.balance ? 'text-amber-700 dark:text-amber-300' : 'text-primary')}>
                     {learnerBalance?.charged ? 'UGX ' + learnerBalance.balance.toLocaleString('en-UG') : 'No charges yet'}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{learnerBalance?.period ?? 'No current period'}</p>
                  <Link className={shortcut + ' mt-3'} href={'/student/fees' + (learnerBalance ? '?period_id=' + learnerBalance.id : '')}>View statement <ArrowRight size={16} /></Link>
               </section>
               <section className={panel}>
                  <h2 className="text-lg font-semibold">Report cards</h2>
                  <p className="mt-4 text-lg font-semibold">{latestReport?.name ?? 'No published reports'}</p>
                  {latestReport && <p className="mt-1 text-sm text-muted-foreground">{latestReport.available ? 'Latest published report' : 'Report on hold'}</p>}
                  {latestReport?.available ? <a className={shortcut + ' mt-3 w-full justify-center rounded-lg bg-primary text-primary-foreground'} href={`/student/reports/${latestReport.id}/document?pdf=1`}>Download PDF <Download size={16} /></a>
                     : latestReport && <Link className={shortcut} href={`/student/reports/${latestReport.id}`}><LockKeyhole size={16} /> View access details</Link>}
                  <Link className={shortcut} href="/student/reports">All report cards <ArrowRight size={16} /></Link>
               </section>
            </div>
         </div>
      </section>
   );
}
