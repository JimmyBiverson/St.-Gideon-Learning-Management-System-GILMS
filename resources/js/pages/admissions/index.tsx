import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import LandingLayout from '@/layouts/landing';

type School = {
   name: string;
   slug: string;
   address: string;
   opening_days: string;
   opening_hours: string;
};

function AdmissionsDirectory({ schools }: { schools: School[] }) {
   return (
      <>
         <Head title="School admissions" />
         <div className="container min-w-0 space-y-6 py-6 sm:py-10">
            <header>
               <p className="text-sm font-semibold text-primary">Admissions</p>
               <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Schools accepting applications
               </h1>
               <p className="mt-2 text-sm text-muted-foreground">
                  Choose a school to see its current classes, fees,
                  requirements, and application form.
               </p>
            </header>
            {schools.length ? (
               <div className="grid min-w-0 gap-4 md:grid-cols-2">
                  {schools.map((school) => (
                     <Card key={school.slug} className="min-w-0 space-y-3 p-5">
                        <div>
                           <h2 className="text-lg font-semibold break-words">
                              {school.name}
                           </h2>
                           {school.address && (
                              <p className="mt-1 text-sm text-muted-foreground">
                                 {school.address}
                              </p>
                           )}
                           {(school.opening_days || school.opening_hours) && (
                              <p className="mt-2 text-sm">
                                 {school.opening_days}
                                 {school.opening_days && school.opening_hours
                                    ? ' · '
                                    : ''}
                                 {school.opening_hours}
                              </p>
                           )}
                        </div>
                        <Link
                           className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2"
                           href={`/admissions/${encodeURIComponent(school.slug)}`}
                        >
                           View admissions and apply
                        </Link>
                     </Card>
                  ))}
               </div>
            ) : (
               <Card className="p-6 text-sm text-muted-foreground">
                  No schools are accepting applications online at this time.
                  Contact your school directly for information.
               </Card>
            )}
         </div>
      </>
   );
}

AdmissionsDirectory.layout = (page: ReactNode) => (
   <LandingLayout>{page}</LandingLayout>
);

export default AdmissionsDirectory;
