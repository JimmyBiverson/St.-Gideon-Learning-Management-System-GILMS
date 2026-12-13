import { Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ProgressCard from '@/components/cards/course-card-4';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import InputError from '@/components/input-error';

type TermCatalog = NonNullable<StudentDashboardProps['primaryCatalog']>;

function EnrollInSubject({ subject, periodId }: { subject: TermCatalog['subjects'][number]; periodId: number }) {
   const { auth } = usePage<StudentDashboardProps>().props;
   const form = useForm({ user_id: auth.user?.id, course_id: subject.id, academic_period_id: periodId, enrollment_type: 'free' });
   const subjectUrl = `/courses/details/${encodeURIComponent(subject.slug)}/${subject.id}`;
   if (subject.registered || subject.needs_purchase) {
      return <Link href={subjectUrl} className="text-primary underline">{subject.registered ? 'Open subject' : 'View subject payment'}</Link>;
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
   if (!period) return <Card className="gap-2 p-5">
      <h2 className="text-lg font-semibold">School enrollment is closed</h2>
      <p className="text-sm text-muted-foreground">{catalog.next_period
         ? `Enrollment for ${catalog.next_period.name} opens on ${catalog.next_period.starts_on}.`
         : 'There is no open term or semester. Check back when your school announces the next period.'}</p>
   </Card>;

   return <Card className="gap-3 p-5">
      <h2 className="text-lg font-semibold">Enroll in subjects</h2>
      <p className="text-sm text-muted-foreground">{period.name} · Enrollment open through {period.ends_on}</p>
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

const MyCourses = () => {
   const { courseEnrollments, primaryCatalog, translate } =
      usePage<StudentDashboardProps>().props;
   const { frontend } = translate;

   return <div className="space-y-5">
   {primaryCatalog && <TermSubjects key={`${primaryCatalog.period?.id}:${primaryCatalog.stage}`} catalog={primaryCatalog} />}
   {courseEnrollments && courseEnrollments.length > 0 ? (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
         {courseEnrollments.map((enrollment: CourseEnrollment) => (
            <ProgressCard key={enrollment.id} enrollment={enrollment} />
         ))}
      </div>
   ) : (
      <Card className="flex items-center justify-center p-6">
         <p>{frontend.no_courses_found}</p>
      </Card>
   )}
   </div>;
};

export default MyCourses;
