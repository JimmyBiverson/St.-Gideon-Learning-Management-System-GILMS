import Breadcrumbs from '@/components/breadcrumbs';
import { AcademicFeedback } from '@/components/academic-task-nav';
import DeleteModal from '@/components/inertia/delete-modal';
import TableFilter from '@/components/table/table-filter';
import TableFooter from '@/components/table/table-footer';
import TableHeader from '@/components/table/table-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import DashboardLayout from '@/layouts/dashboard/layout';
import { create } from '@/routes/exams';
import { Link } from '@inertiajs/react';
import type { SortingState } from '@tanstack/react-table';
import {
   flexRender,
   getCoreRowModel,
   getFilteredRowModel,
   getSortedRowModel,
   useReactTable,
} from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import * as React from 'react';
import type { ReactNode } from 'react';
import ExamTableColumn from './partials/exam-table-columns';

interface Props extends SharedData {
   exams: Pagination<Exam>;
   examType: 'online' | 'physical';
   canOpenPhysicalExams: boolean;
   canSchedulePhysical: boolean;
   managesAcademics: boolean;
   physicalExams: {
      data: Array<{ id: number; title: string; assignment: number; subject: string; class_name: string; period: string; date: string | null; has_marks: boolean }>;
      prev_page_url: string | null;
      next_page_url: string | null;
   } | null;
}

const Index = (props: Props) => {
   const { examType, physicalExams, canOpenPhysicalExams } = props;
   const physicalWorkspace = '/dashboard/school-academics/reports?task=marks';
   const [sorting, setSorting] = React.useState<SortingState>([]);

   const table = useReactTable({
      data: props.exams.data,
      columns: ExamTableColumn(),
      onSortingChange: setSorting,
      getCoreRowModel: getCoreRowModel(),
      getSortedRowModel: getSortedRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      state: { sorting },
   });

   return (
      <>
         <Breadcrumbs
            title="Manage Exams"
            breadcrumbs={[
               { title: 'Dashboard', href: '/dashboard' },
               { title: 'Exams' },
            ]}
            action={examType === 'physical' && !props.canSchedulePhysical ? undefined : (
               <Button asChild className="h-9 px-4">
                  <Link href={examType === 'physical' ? `${physicalWorkspace}#physical-exams` : create()}>
                     <Plus />
                     {examType === 'physical' ? 'Schedule physical exam' : 'Create online exam'}
                  </Link>
               </Button>
            )}
            className="mb-4"
         />

         {canOpenPhysicalExams && <nav aria-label="Exam type" className="mb-4 flex flex-wrap gap-2">
            <Button asChild size="sm" variant={examType === 'online' ? 'default' : 'outline'}>
               <Link href="/dashboard/exams" aria-current={examType === 'online' ? 'page' : undefined}>Online exams</Link>
            </Button>
            <Button asChild size="sm" variant={examType === 'physical' ? 'default' : 'outline'}>
               <Link href="/dashboard/exams?exam_type=physical" aria-current={examType === 'physical' ? 'page' : undefined}>Physical exams</Link>
            </Button>
         </nav>}
         {physicalExams ? <Card className="space-y-3 p-5">
            <h2 className="font-semibold">Physical exams</h2>
            <AcademicFeedback />
            {physicalExams.data.length ? <ul className="divide-y">
               {physicalExams.data.map(paper => <li key={paper.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                     <p className="font-medium">{paper.title} <span className="ml-1 rounded bg-muted px-2 py-0.5 text-xs">Physical</span></p>
                     <p className="text-sm text-muted-foreground">{paper.subject} · {paper.class_name} · {paper.period}{paper.date ? ` · ${paper.date}` : ''}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                     <Button asChild size="sm" variant="outline"><Link href={`${physicalWorkspace}&sheet_assignment=${paper.assignment}&sheet_exam=${paper.id}`}>Open physical exam</Link></Button>
                     {props.managesAcademics && (paper.has_marks ? <span className="text-xs text-muted-foreground">Saved marks</span> : (
                        <DeleteModal
                           routePath={`/dashboard/school-academics/physical-exams/${paper.id}`}
                           message={`Delete “${paper.title}” for ${paper.subject} · ${paper.class_name} · ${paper.period}?`}
                           actionComponent={<Button type="button" size="sm" variant="outline" className="text-destructive">Delete exam</Button>}
                        />
                     ))}
                  </div>
               </li>)}
            </ul> : <p className="text-sm text-muted-foreground">No physical exams have been scheduled for these assignments.</p>}
            <div className="flex gap-3">
               {physicalExams.prev_page_url && <Button asChild size="sm" variant="outline"><Link href={physicalExams.prev_page_url}>Previous</Link></Button>}
               {physicalExams.next_page_url && <Button asChild size="sm" variant="outline"><Link href={physicalExams.next_page_url}>Next</Link></Button>}
            </div>
         </Card> : <Card>
            <TableFilter
               data={props.exams}
               title="Online exams"
               globalSearch={true}
               tablePageSizes={[10, 15, 20, 25]}
               routeName="exams.index"
               filterKey="exams"
            />

            <Table className="border-y border-border">
               <TableHeader table={table} />

               <TableBody>
                  {table.getRowModel().rows?.length ? (
                     table.getRowModel().rows.map((row) => (
                        <TableRow
                           key={row.id}
                           data-state={row.getIsSelected() && 'selected'}
                        >
                           {row.getVisibleCells().map((cell) => (
                              <TableCell key={cell.id} className="py-3">
                                 {flexRender(
                                    cell.column.columnDef.cell,
                                    cell.getContext(),
                                 )}
                              </TableCell>
                           ))}
                        </TableRow>
                     ))
                  ) : (
                     <TableRow>
                        <TableCell
                           colSpan={table.getAllColumns().length}
                           className="h-24 text-center"
                        >
                           No exams found.
                        </TableCell>
                     </TableRow>
                  )}
               </TableBody>
            </Table>

            <TableFooter
               className="p-4 sm:p-6"
               routeName="exams.index"
               paginationInfo={props.exams}
               paginationKey="exams"
            />
         </Card>}
      </>
   );
};

Index.layout = (page: ReactNode) => <DashboardLayout children={page} />;

export default Index;
