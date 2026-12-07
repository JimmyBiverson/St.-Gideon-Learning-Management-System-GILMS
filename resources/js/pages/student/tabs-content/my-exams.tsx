import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ExamCard2 from '@/components/cards/exam-card-2';
import { Card } from '@/components/ui/card';

const MyExams = () => {
   const { examEnrollments, physicalExams = [] } =
      usePage<StudentDashboardProps>().props;
   const [filter, setFilter] = useState<'all' | 'physical' | 'online'>('all');
   const showOnline = filter !== 'physical';
   const showPhysical = filter !== 'online';

   return <div className="space-y-5">
      <label className="grid w-fit gap-1 text-sm font-medium">Exam type
         <select value={filter} onChange={event => setFilter(event.target.value as typeof filter)} className="h-9 rounded border bg-background px-2">
            <option value="all">All exams</option><option value="physical">Physical exams</option><option value="online">Online exams</option>
         </select>
      </label>
      {showPhysical && physicalExams.length > 0 && <section className="space-y-3">
         <h2 className="text-lg font-semibold">Physical exams</h2>
         <div className="grid gap-4 md:grid-cols-2">{physicalExams.map(exam => <Card key={exam.id} className="gap-2 p-5">
            <h3 className="font-semibold">{exam.title}</h3>
            <p className="text-sm text-muted-foreground">{exam.subject} · {exam.period} · {Number(exam.maximum_score)} points</p>
            <p className="text-sm">{exam.date ? `Exam date ${exam.date}` : 'The teacher will announce the exam date.'}</p>
            {exam.instructions && <p className="text-sm whitespace-pre-wrap">{exam.instructions}</p>}
            {exam.report_id ? <Link href={`/student/reports/${exam.report_id}`} className="text-sm font-medium text-primary underline">Open period report card</Link>
               : <p className="text-sm text-muted-foreground">Results will appear on your report card after publication.</p>}
         </Card>)}</div>
      </section>}
      {showOnline && Boolean(examEnrollments?.length) && <>
      <h2 className="text-lg font-semibold">Online exams</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
         {examEnrollments?.map((enrollment) => (
            <ExamCard2 key={enrollment.id} enrollment={enrollment} />
         ))}
      </div>
      </>}
      {!(showPhysical && physicalExams.length) && !(showOnline && examEnrollments?.length) && (
      <Card className="flex items-center justify-center p-6">
         <p>No {filter === 'all' ? '' : `${filter} `}exams are available for your enrollments yet.</p>
      </Card>
      )}
   </div>;
};

export default MyExams;
