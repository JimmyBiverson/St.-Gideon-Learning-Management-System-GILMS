import { Link, useForm, usePage } from '@inertiajs/react';
import ProgressCard from '@/components/cards/course-card-4';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import InputError from '@/components/input-error';

function TermSubjects({ catalog, enrolled }: { catalog: NonNullable<StudentDashboardProps['primaryCatalog']>; enrolled: Set<number> }) {
   const form = useForm({ stage: catalog.stage ?? '' });
   return <Card className="gap-3 p-5">
      <h2 className="text-lg font-semibold">Subjects for this term</h2>
      <p className="text-sm text-muted-foreground">{catalog.class_name ? `Your school roster is set to ${catalog.class_name}.` : 'Choose your primary stage to find the subjects your school has linked for this term.'}</p>
      <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
         event.preventDefault();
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
      </form>
      <InputError message={form.errors.stage} />
      {catalog.subjects.length > 0 ? <ul className="divide-y">{catalog.subjects.map(subject => <li key={subject.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
         <span className="font-medium">{subject.title}</span>
         <Link className="text-primary underline" href={`/courses/details/${encodeURIComponent(subject.slug)}/${subject.id}`}>
            {enrolled.has(subject.id) ? 'Open subject' : 'View and enroll'}
         </Link>
      </li>)}</ul> : <p className="text-sm text-muted-foreground">{catalog.stage || catalog.class_name ? 'No subjects have been linked for your class or stage in a current term.' : 'Save your stage to see available subjects.'}</p>}
   </Card>;
}

const MyCourses = () => {
   const { courseEnrollments, primaryCatalog, translate } =
      usePage<StudentDashboardProps>().props;
   const { frontend } = translate;

   return <div className="space-y-5">
   {primaryCatalog && <TermSubjects catalog={primaryCatalog} enrolled={new Set(courseEnrollments?.map(row => Number(row.course_id)) ?? [])} />}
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
