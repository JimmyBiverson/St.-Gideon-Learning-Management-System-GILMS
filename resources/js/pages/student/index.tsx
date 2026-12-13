import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import Layout from './partials/layout';
import WorkspaceSummary from '@/components/workspace-summary';
import { Card } from '@/components/ui/card';
import BecomeInstructor from './tabs-content/become-instructor';
import FeeStatement from './tabs-content/fees';
import MyCourses from './tabs-content/my-courses';
import MyExams from './tabs-content/my-exams';
import MyProducts from './tabs-content/my-products';
import MyProfile from './tabs-content/my-profile';
import AcademicReports from './tabs-content/reports';
import Settings from './tabs-content/settings';
import Wishlist from './tabs-content/wishlist';

const Index = (props: StudentDashboardProps) => {
   const { translate } = props;
   const { frontend } = translate;
   const { institutionLevel } = usePage<SharedData & { institutionLevel?: string }>().props;
   const workspaceTitles: Record<string, string> = {
      primary: 'My primary learning space',
      secondary: 'My secondary learning space',
      tertiary: 'My programme workspace',
   };

   const renderContent = () => {
      switch (props.tab) {
         case 'courses':
            return <MyCourses />;
         case 'exams':
            return <MyExams />;
         case 'fees':
            return props.feeStatement ? (
               <FeeStatement statement={props.feeStatement} />
            ) : null;
         case 'reports':
            return <AcademicReports reports={props.academicReports ?? []} />;
         case 'products':
            return <MyProducts />;
         case 'wishlist':
            return <Wishlist />;
         case 'profile':
            return <MyProfile />;
         case 'settings':
            return <Settings />;
         case 'instructor':
            return <BecomeInstructor />;
         default:
            return <></>;
      }
   };

   return (
      <>
         <Head title={frontend.student_dashboard} />

         {props.tab === 'courses' && institutionLevel && workspaceTitles[institutionLevel] && (
            <header className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-5 text-emerald-950 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-100">
               <h1 className="text-2xl font-semibold">{workspaceTitles[institutionLevel]}</h1>
            </header>
         )}
         {props.tab === 'courses' && !props.primaryCatalog && <LearningOverview enrollments={props.courseEnrollments ?? []} />}
         {renderContent()}
         {props.tab === 'courses' && props.primaryCatalog && <div className="mt-6"><LearningOverview enrollments={props.courseEnrollments ?? []} /></div>}
      </>
   );
};

function LearningOverview({ enrollments }: { enrollments: CourseEnrollment[] }) {
   const completed = enrollments.filter(item => (item.completion?.completion ?? 0) >= 100).length;
   const started = enrollments.filter(item => {
      const progress = item.completion?.completion ?? 0;
      return progress > 0 && progress < 100;
   }).length;
   const waiting = enrollments.length - completed - started;
   const total = enrollments.length || 1;
   const completeStop = 100 * completed / total;
   const startedStop = 100 * (completed + started) / total;
   const entries = enrollments.slice(0, 5).map(({ course, completion }) => ({
      label: course.title,
      value: completion?.completion ?? 0,
   }));
   return <section className="mb-6 grid gap-4 lg:grid-cols-2" aria-label="Learning overview">
      <Card className="flex flex-row items-center gap-5 p-5">
         <div className="relative grid size-24 shrink-0 place-items-center rounded-full" aria-hidden="true"
            style={{ background: `conic-gradient(#0c936b ${completeStop}%, #3b82f6 0 ${startedStop}%, var(--muted) 0)` }}>
            <span className="grid size-[4.5rem] place-items-center rounded-full bg-card text-2xl font-semibold">{enrollments.length}</span>
         </div>
         <div className="space-y-1 text-sm">
            <h2 className="font-semibold">My subject progress</h2>
            <p><span className="text-emerald-600 dark:text-emerald-400">{completed}</span> complete</p>
            <p><span className="text-blue-600 dark:text-blue-400">{started}</span> in progress</p>
            <p>{waiting} to start</p>
         </div>
      </Card>
      {entries.length > 0 && <WorkspaceSummary title="Recent subject completion (%)" cards={false} entries={entries} />}
   </section>;
}

/**
 * Inertia v3 resolves a persistent layout by calling it twice: first with the
 * page props to probe the result, then with the page element, which is the
 * call that is actually rendered. A page prop therefore only ever exists
 * under `props` on the second call, and is at the top level on the first.
 * Reading `page.tab` alone returns undefined on the rendered call, which left
 * the Tabs uncontrolled and pinned to the first trigger on every route;
 * reading `page.props.tab` alone throws on the probe call. Read both.
 */
type StudentLayoutPage = ReactNode & {
   tab?: string;
   props?: StudentDashboardProps;
};

Index.layout = (page: StudentLayoutPage | undefined) => (
   <Layout children={page} tab={page?.props?.tab ?? page?.tab} />
);

export default Index;
