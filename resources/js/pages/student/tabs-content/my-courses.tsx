import { Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { BookOpen, CalendarDays, FolderOpen, History } from 'lucide-react';
import ProgressCard from '@/components/cards/course-card-4';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import InputError from '@/components/input-error';
import studentCourse from '@/routes/student/course';

type TermCatalog = NonNullable<StudentDashboardProps['primaryCatalog']>;

function EnrollInSubject({ subject, periodId }: { subject: TermCatalog['subjects'][number]; periodId: number }) {
   const { auth } = usePage<StudentDashboardProps>().props;
   const form = useForm({ user_id: auth.user?.id, course_id: subject.id, academic_period_id: periodId, enrollment_type: 'free' });
   const subjectUrl = `/courses/details/${encodeURIComponent(subject.slug)}/${subject.id}`;
   if (subject.registered) {
      return <Button asChild variant="outline" size="sm">
         <Link href={studentCourse.show({ id: subject.id, tab: 'modules' })}>Open subject</Link>
      </Button>;
   }
   if (subject.needs_purchase) {
      return <Link href={subjectUrl} className="text-primary underline">View subject payment</Link>;
   }

   return <form onSubmit={event => { event.preventDefault(); form.post('/courses/course/enrollments', { preserveScroll: true }); }}>
      <Button size="sm" disabled={form.processing}>Enroll for this term</Button>
      <InputError message={form.errors.course_id} />
   </form>;
}

function TermSubjects({ catalog }: { catalog: TermCatalog }) {
   const form = useForm({ stage: catalog.stage ?? '' });
   const [selectedGroup, setSelectedGroup] = useState('');
   const groups = new Map(catalog.subjects.map(subject => [String(subject.group_id), subject.group]));
   const groupId = groups.size === 1 ? groups.keys().next().value : selectedGroup;
   const period = catalog.period;
   if (!period) return <Card className="gap-2 rounded-2xl border-primary/20 bg-primary/5 p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><CalendarDays className="size-5 text-primary" aria-hidden="true" />School enrollment is closed</h2>
      <p className="text-sm text-muted-foreground">{catalog.next_period
         ? `Enrollment for ${catalog.next_period.name} opens on ${catalog.next_period.starts_on}.`
         : 'There is no open term or semester. Check back when your school announces the next period.'}</p>
      {catalog.revision_terms.length > 0 && <a className="mt-1 w-fit text-sm font-medium text-primary underline" href="#revision-library">Revise past subjects</a>}
   </Card>;

   return <Card className="gap-3 rounded-2xl border-primary/20 bg-primary/5 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
         <div>
            <p className="flex items-center gap-2 text-sm font-medium text-primary"><CalendarDays className="size-4" aria-hidden="true" />Current academic period</p>
            <h2 className="mt-1 text-xl font-semibold">{period.name} subjects</h2>
            <p className="text-sm text-muted-foreground">Enrollment open through {period.ends_on}</p>
         </div>
         {catalog.revision_terms.length > 0 && <a className="text-sm font-medium text-primary underline" href="#revision-library">Previous terms</a>}
      </div>
      {catalog.class_name && <p className="text-sm">Your group is {catalog.class_name}.</p>}
      {!catalog.class_name && Object.keys(catalog.stages).length > 0 && <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
         event.preventDefault();
         setSelectedGroup('');
         form.patch('/student/primary-stage', { preserveScroll: true });
      }}>
         <label className="grid gap-1 text-sm">Primary stage
            <select className="h-9 rounded border bg-background px-2" required value={form.data.stage}
               onChange={event => form.setData('stage', event.target.value)}>
               <option value="">Choose your stage</option>
               {Object.entries(catalog.stages).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
            </select>
         </label>
         <Button disabled={form.processing}>Save stage</Button>
      </form>}
      <InputError message={form.errors.stage} />
      {groups.size > 1 && <label className="grid max-w-sm gap-1 text-sm">Your class or group
         <select value={selectedGroup} onChange={event => setSelectedGroup(event.target.value)} className="h-9 rounded border bg-background px-2">
            <option value="">Choose your group</option>
            {Array.from(groups, ([id, group]) => <option key={id} value={id}>{group}</option>)}
         </select>
      </label>}
      {!catalog.class_name && groups.size === 1 && <p className="text-sm">Group: {groups.values().next().value}</p>}
      {!catalog.class_name && groups.size > 0 && <p className="text-sm text-muted-foreground">Your first subject enrollment adds you to that group for this period.</p>}
      {catalog.subjects.length > 0 ? <ul className="divide-y">{catalog.subjects.filter(subject => String(subject.group_id) === groupId).map(subject => <li key={subject.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
         <span className="font-medium">{subject.title}</span>
         <EnrollInSubject subject={subject} periodId={period.id} />
      </li>)}</ul> : <p className="text-sm text-muted-foreground">{Object.keys(catalog.stages).length > 0 && !catalog.stage && !catalog.class_name ? 'Save your primary stage to see available subjects.' : 'Your school has not opened any subjects for your group this period.'}</p>}
   </Card>;
}

function RevisionLibrary({ terms }: { terms: TermCatalog['revision_terms'] }) {
   const [selection, select] = useState('');
   const termKey = (term: TermCatalog['revision_terms'][number]) => `${term.id}:${term.group}`;
   const current = terms.find(term => termKey(term) === selection) ?? terms[0];

   return <Card id="revision-library" className="scroll-mt-24 gap-4 rounded-2xl p-5 sm:p-6">
      <div>
         <h2 className="flex items-center gap-2 text-xl font-semibold"><History className="size-5 text-primary" aria-hidden="true" />Revision library</h2>
         <p className="mt-1 text-sm text-muted-foreground">Find lessons and resources from subjects you previously took. You can revise during holidays.</p>
      </div>
      {current ? <>
         <label className="grid min-w-0 max-w-lg gap-1.5 text-sm font-medium">
            Previous class and term
            <select className="h-10 w-full min-w-0 truncate rounded-md border bg-background px-3" value={termKey(current)} onChange={event => select(event.target.value)}>
               {terms.map(term => <option value={termKey(term)} key={termKey(term)}>{term.group} · {term.name} · {term.year}</option>)}
            </select>
         </label>
         <ul className="divide-y">
            {current.subjects.map(subject => <li key={subject.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
               <h3 className="font-medium">{subject.title}</h3>
               <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                     <Link aria-label={`Open ${subject.title} lessons`} href={studentCourse.show({ id: subject.id, tab: 'modules' })}><BookOpen className="size-4" /> Lessons</Link>
                  </Button>
                  <Button asChild variant="ghost" size="sm">
                     <Link aria-label={`Open ${subject.title} resources`} href={studentCourse.show({ id: subject.id, tab: 'resources' })}><FolderOpen className="size-4" /> Resources</Link>
                  </Button>
               </div>
            </li>)}
         </ul>
      </> : <p className="text-sm text-muted-foreground">Subjects you take will appear here after their academic period ends.</p>}
   </Card>;
}

const MyCourses = () => {
   const { courseEnrollments, primaryCatalog, translate } =
      usePage<StudentDashboardProps>().props;
   const { frontend } = translate;
   const termCourses = new Set([
      ...(primaryCatalog?.subjects.filter(subject => subject.registered).map(subject => subject.id) ?? []),
      ...(primaryCatalog?.revision_terms.flatMap(term => term.subjects.map(subject => subject.id)) ?? []),
   ]);
   const otherCourses = courseEnrollments?.filter(enrollment => !termCourses.has(enrollment.course_id)) ?? [];

   return <div className="space-y-5">
      {primaryCatalog && <TermSubjects key={`${primaryCatalog.period?.id}:${primaryCatalog.stage}`} catalog={primaryCatalog} />}
      {primaryCatalog && <RevisionLibrary terms={primaryCatalog.revision_terms} />}
      {otherCourses.length > 0 ? (
         <section aria-label={primaryCatalog ? 'Other enrolled courses' : undefined}>
            {primaryCatalog && <h2 className="mb-3 text-lg font-semibold">Other enrolled courses</h2>}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
               {otherCourses.map(enrollment => <ProgressCard key={enrollment.id} enrollment={enrollment} />)}
            </div>
         </section>
      ) : !primaryCatalog && (
         <Card className="flex items-center justify-center p-6">
            <p>{frontend.no_courses_found}</p>
         </Card>
      )}
   </div>;
};

export default MyCourses;
