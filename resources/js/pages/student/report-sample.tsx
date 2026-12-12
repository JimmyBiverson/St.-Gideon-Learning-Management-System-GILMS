import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import Layout from './partials/layout';

function ReportSample() {
   const documentUrl = '/student/reports/sample/document';

   return <>
      <Head title="Sample primary report card" />
      <div className="mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
         <Link href="/student/reports" className="text-sm text-primary underline">Back to report cards</Link>
         <Button asChild><a href={documentUrl + '?pdf=1'}>Download sample PDF</a></Button>
      </div>
      <iframe title="Sample primary report card" src={documentUrl + '?embed=1'}
         className="mx-auto block h-[1120px] w-full max-w-[210mm] rounded border bg-white" />
   </>;
}

ReportSample.layout = (page: ReactNode) => <Layout>{page}</Layout>;
export default ReportSample;
