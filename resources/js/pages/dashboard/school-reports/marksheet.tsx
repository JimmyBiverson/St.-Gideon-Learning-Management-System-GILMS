import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Assignment, GradingScale } from './index';

const inputClass = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm';

function gradeFor(score: string, scale: GradingScale) {
   if (score === '' || Number(score) > scale.maximum || Number(score) < 0) return '—';
   const percentage = Number(score) * 100 / scale.maximum;
   return scale.bands.find(band => {
      const mark = band.maximum == null ? percentage : Math.floor(percentage + 1e-9);
      return mark >= Number(band.minimum) && mark <= Number(band.maximum ?? 100);
   })?.grade ?? '—';
}

export default function Marksheet({ assignments, selection, onSelect }: {
   assignments: Assignment[];
   selection: { assignment: string; exam: string };
   onSelect: (assignment: string, exam: string) => void;
}) {
   const assignment = assignments.find(row => String(row.id) === selection.assignment);
   const exam = assignment?.physical_exams.find(row => String(row.id) === selection.exam);
   return <Card id="physical-mark-entry" className="scroll-mt-24 space-y-4 p-5">
      <div><h2 className="font-semibold">Enter physical exam marks</h2>
         <p className="text-sm text-muted-foreground">Choose the subject and paper once. Enter each learner’s raw mark. Grades are calculated from the academic period’s scale.</p></div>
      <div className="grid gap-3 sm:grid-cols-2">
         <label className="space-y-1 text-sm">Subject and class
            <select className={inputClass} value={selection.assignment} onChange={event => {
               const choice = assignments.find(row => String(row.id) === event.target.value);
               onSelect(event.target.value, String(choice?.physical_exams[0]?.id ?? ''));
            }}>
               <option value="">Choose a subject</option>
               {assignments.map(row => <option key={row.id} value={row.id}>{row.subject_title ?? row.learning_area} · {row.group_name} · {row.period_name}</option>)}
            </select>
         </label>
         <label className="space-y-1 text-sm">Physical paper
            <select className={inputClass} value={selection.exam} onChange={event => onSelect(selection.assignment, event.target.value)} disabled={!assignment}>
               <option value="">Choose a paper</option>
               {assignment?.physical_exams.map(row => <option key={row.id} value={row.id}>{row.title} · {Number(row.maximum_score)} points</option>)}
            </select>
         </label>
      </div>
      {assignment && !exam && <p className="text-sm text-muted-foreground">Create or select a paper under Physical exams on this page.</p>}
      {assignment && exam && <MarkRows key={`${assignment.id}:${exam.id}`} assignment={assignment} exam={exam} />}
   </Card>;
}

function MarkRows({ assignment, exam }: { assignment: Assignment; exam: Assignment['physical_exams'][number] }) {
   const [scores, setScores] = useState<Record<number, string>>({});
   const form = useForm({ teaching_assignment_id: assignment.id, physical_exam_id: exam.id });
   const rows = assignment.learners.map(learner => {
      const previous = learner.submissions.find(mark => mark.physical_exam_id === exam.id);
      const scale = previous?.grading_scale ?? { ...assignment.grading_scale, maximum: Number(exam.maximum_score) };
      const score = scores[learner.id] ?? previous?.score ?? '';
      const editable = !['submitted', 'approved'].includes(previous?.status ?? '');
      return { learner, previous, scale, score, editable };
   });
   const editable = rows.filter(row => row.editable);
   const filled = editable.filter(row => row.score !== '');
   const valid = filled.every(row => Number(row.score) >= 0 && Number(row.score) <= row.scale.maximum);
   const save = (submit_sheet: boolean) => {
      const items = submit_sheet ? filled : filled.filter(row => Object.hasOwn(scores, row.learner.id));
      form.transform(data => ({ ...data, submit_sheet, rows: items.map(row => ({ student_id: row.learner.id, score: row.score })) }));
      form.post('/dashboard/school-academics/marksheets', { preserveScroll: true, onSuccess: () => setScores({}) });
   };
   return <>
      <p className="text-sm text-muted-foreground">{rows.length} learners · {Number(exam.maximum_score)} points · {rows.length - editable.length} submitted or approved</p>
      <div className="overflow-x-auto"><table className="w-full min-w-[420px] text-sm">
         <thead className="border-b bg-muted/60 text-left"><tr><th className="p-2">Learner</th><th className="w-28 p-2">Raw mark</th><th className="p-2">Grade</th><th className="p-2">Status</th></tr></thead>
         <tbody>{rows.map(({ learner, previous, scale, score, editable }) => <tr key={learner.id} className="border-b">
            <td className="p-2 font-medium">{learner.name}</td>
            <td className="p-2"><Input aria-label={`Mark for ${learner.name}`} type="number" min={0} max={scale.maximum} step=".01" value={score}
               readOnly={!editable} onChange={event => setScores({ ...scores, [learner.id]: event.target.value })} /></td>
            <td className="p-2">{gradeFor(score, scale)}</td>
            <td className="p-2 capitalize">{previous?.status ?? 'Not entered'}{previous?.review_note && <span className="block normal-case text-muted-foreground">{previous.review_note}</span>}</td>
         </tr>)}</tbody>
      </table></div>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No eligible learners are enrolled in this subject or class.</p>}
      <div className="flex flex-wrap gap-2">
         <Button type="button" variant="outline" disabled={form.processing || !valid || !filled.some(row => Object.hasOwn(scores, row.learner.id))} onClick={() => save(false)}>Save draft marks</Button>
         <Button type="button" disabled={form.processing || !valid || filled.length === 0 || filled.length !== editable.length} onClick={() => save(true)}>Submit marks for review</Button>
      </div>
      {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
   </>;
}
