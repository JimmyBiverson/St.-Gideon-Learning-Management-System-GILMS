import type { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, Edit, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from '@/components/ui/dialog';
import ResumePdf from './resume-pdf';
import DocumentViewer from '@/course/pages/course-player/partials/document-viewer';
import ApplicationApproval from './application-approval';

const ApplicationsTableColumn = (
   translate: LanguageTranslations,
): ColumnDef<Instructor>[] => {
   const { table } = translate;

   return [
      {
         accessorKey: 'name',
         header: ({ column }) => {
            return (
               <div className="flex items-center">
                  <Button
                     variant="ghost"
                     className="!px-0 hover:bg-transparent"
                     onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                     }
                  >
                     {table.name}
                     <ArrowUpDown />
                  </Button>
               </div>
            );
         },
         cell: ({ row }) => (
            <div className="capitalize">
               <p>{row.original.user.name}</p>
               <p className="max-w-52 break-all text-xs text-muted-foreground normal-case">{row.original.user.email}</p>
            </div>
         ),
      },
      {
         accessorKey: 'resume',
         header: table.resume,
         cell: ({ row }) => (
            <div className="capitalize">
               <Dialog>
                  <DialogTrigger asChild>
                     <Button size="sm" variant="outline">
                        <Eye /> {table.view_resume}
                     </Button>
                  </DialogTrigger>

                  <DialogContent className="flex h-[90dvh] w-[96vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
                        <DialogHeader className="p-6">
                           <DialogTitle>{table.resume}</DialogTitle>
                        </DialogHeader>

                        {row.original.resume?.split(/[?#]/)[0].toLowerCase().endsWith('.pdf') ? (
                           <ResumePdf src={row.original.resume} />
                        ) : <div className="min-h-0 flex-1 overflow-auto"><DocumentViewer
                           src={row.original.resume || ''}
                           className="min-h-[80vh]"
                        /></div>}
                  </DialogContent>
               </Dialog>
            </div>
         ),
      },
      {
         accessorKey: 'status',
         header: table.status,
         cell: ({ row }) => (
            <div className="capitalize">
               <span>{row.original.status}</span>
            </div>
         ),
      },
      {
         id: 'actions',
         header: () => <div className="text-end">{table.action}</div>,
         cell: ({ row }) => (
            <div className="flex items-center justify-end">
               <ApplicationApproval
                  instructor={row.original}
                  actionComponent={
                     <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-full"
                     >
                        <Edit />
                     </Button>
                  }
               />
            </div>
         ),
      },
   ];
};

export default ApplicationsTableColumn;
