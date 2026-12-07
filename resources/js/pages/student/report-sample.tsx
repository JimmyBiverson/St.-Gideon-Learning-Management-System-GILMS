import { Head, Link } from '@inertiajs/react';
import { useRef, useState, type ReactNode } from 'react';
import ReportCardDocument from '@/components/report-card-document';
import { Button } from '@/components/ui/button';
import Layout from './partials/layout';

const subjects = [
   { item: 'English', score: 72, grade: 'C4', comment: 'Reads fluently and explains ideas clearly.' },
   { item: 'Mathematics', score: 60, grade: 'C5', comment: 'Practise fractions and show your working.' },
   { item: 'Science', score: 78, grade: 'C4', comment: 'Strong practical work and good observations.' },
   { item: 'Social Studies', score: 70, grade: 'C4', comment: 'Connects topics to everyday life.' },
];

function ReportSample() {
   const paper = useRef<HTMLDivElement>(null);
   const [status, setStatus] = useState<'idle' | 'saving' | 'failed'>('idle');
   const download = async () => {
      if (!paper.current) return;
      setStatus('saving');
      try {
         const { jsPDF } = await import('jspdf');
         const pdf = new jsPDF({ format: 'a4' });
         pdf.setTextColor('#102339').setFont('times', 'bold').setFontSize(22).text('St. Gideon Junior School', 15, 23);
         pdf.setFont('helvetica', 'bold').setFontSize(9).text('SAMPLE', 182, 23);
         pdf.setFillColor('#17663b').rect(15, 30, 180, 13, 'F').setTextColor('#ffffff')
            .setFontSize(15).text('Academic Report Card', 105, 38.5, { align: 'center' });
         pdf.setTextColor('#102339').setFont('helvetica', 'normal').setFontSize(11);
         pdf.text('Learner  Sample Learner', 15, 53).text('Class  Primary 5', 112, 53);
         pdf.text('Period  Term 1', 15, 61).text('Year  2026', 112, 61);
         pdf.setFont('helvetica', 'bold').text('Physical exam results', 15, 74);
         pdf.setFillColor('#102339').rect(15, 79, 180, 10, 'F').setTextColor('#ffffff').setFontSize(9);
         pdf.text('Subject', 18, 85.5).text('Mark / 100', 60, 85.5).text('Grade', 83, 85.5).text('Teacher comment', 102, 85.5);
         pdf.setTextColor('#102339').setFont('helvetica', 'normal');
         subjects.forEach((result, index) => {
            const y = 96 + index * 11;
            pdf.text(result.item, 18, y).text(String(result.score), 64, y).text(result.grade, 83, y);
            pdf.text(result.comment, 102, y, { maxWidth: 90 });
            pdf.setDrawColor('#cbd5e1').line(15, y + 4, 195, y + 4);
         });
         pdf.setFont('helvetica', 'bold').setFontSize(12).text('Overall average 70%  |  Grade C4', 105, 146, { align: 'center' });
         pdf.setFontSize(9).setFont('helvetica', 'normal').text('Grade key  C4 61-100%  |  C5 50-60%  |  F9 0-49%', 15, 155);
         pdf.setFont('helvetica', 'bold').text('Class teacher comment', 15, 169).setFont('helvetica', 'normal')
            .text('Steady progress this term. Keep reading and practising every week.', 15, 176);
         pdf.setFont('helvetica', 'bold').text('Headteacher comment', 15, 190).setFont('helvetica', 'normal')
            .text('Good effort. Keep building confidence in Mathematics.', 15, 197);
         pdf.setDrawColor('#102339').line(130, 231, 195, 231).text('Headteacher signature', 162.5, 238, { align: 'center' });
         pdf.setDrawColor('#17663b').line(15, 258, 195, 258).text('Demonstration data | sample report', 15, 265).text('DEMO-001', 195, 265, { align: 'right' });
         pdf.save('gilms-sample-primary-report.pdf');
         setStatus('idle');
      } catch {
         setStatus('failed');
      }
   };

   return <>
      <Head title="Sample primary report card" />
      <div className="mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
         <Link href="/student/reports" className="text-sm text-primary underline">Back to report cards</Link>
         <Button type="button" onClick={download} disabled={status === 'saving'}>{status === 'saving' ? 'Preparing PDF…' : 'Download sample PDF'}</Button>
         {status === 'failed' && <p role="alert" className="w-full text-sm text-destructive">The PDF could not be generated. Try again or use your browser’s Print command.</p>}
      </div>
      <div ref={paper} className="mx-auto max-w-[210mm]">
         <ReportCardDocument sample reference="DEMO-001" period="Term 1" level="primary" results={subjects}
            presentation={{
               learner: 'Sample Learner', group: 'Primary 5', year: '2026', average: 70, grade: 'C4',
               scale: { maximum: 100, bands: [{ minimum: 61, maximum: 100, grade: 'C4' }, { minimum: 50, maximum: 60, grade: 'C5' }, { minimum: 0, maximum: 49, grade: 'F9' }] },
               template: {
                  name: 'Sample only', school_name: 'St. Gideon Junior School', title: 'Academic Report Card',
                  accent: '#17663b', footer: 'Demonstration data · sample report', signer_name: null,
                  signer_title: 'Headteacher', logo: null, signature: null,
                  show_grade_key: true, show_teacher_comment: true, show_head_comment: true, show_online: false,
               },
            }}
            comments={{ academics: 'Steady progress this term. Keep reading and practising every week.', leadership: 'Good effort. Keep building confidence in Mathematics.' }} />
      </div>
   </>;
}

ReportSample.layout = (page: ReactNode) => <Layout>{page}</Layout>;
export default ReportSample;
