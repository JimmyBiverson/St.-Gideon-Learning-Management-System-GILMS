import { useForm } from '@inertiajs/react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';
import type { Assignment } from './index';

type Cell = { state: 'pending' | 'completed' | 'absent' | 'exempted'; score: string };
const states = ['pending', 'completed', 'absent', 'exempted'] as const;
const key = (id: number, code: string) => `${id}:${code}`;

export default function WeightedMarks({ assignment, focusCode, focusRequest }: { assignment: Assignment; focusCode: string | null; focusRequest: number }) {
   const marksheet = useRef<HTMLElement>(null);
   useEffect(() => {
      const section = marksheet.current;
      if (!section || !focusCode || !focusRequest) return;
      section.scrollIntoView({ block: 'start' });
      const cells = section.querySelectorAll<HTMLElement>('[data-assessment]');
      const column = Array.from(cells).filter(cell => cell.dataset.assessment === focusCode);
      const input = column.find(cell => cell instanceof HTMLInputElement && !cell.readOnly);
      const target = input ?? column[0] ?? section;
      target.focus({ preventScroll: true });
      column[0]?.scrollIntoView({ block: 'nearest', inline: 'center' });
   }, [focusCode, focusRequest]);

   return <section ref={marksheet} tabIndex={-1} id="weighted-marks" className="scroll-mt-24 space-y-3 rounded-xl border bg-card p-5">
      <h2 className="font-semibold">Weighted assessment marksheet</h2>
      <p className="text-sm font-medium">{assignment.subject_title ?? assignment.learning_area} · {assignment.group_name} · {assignment.period_name}</p>
      <p className="text-sm text-muted-foreground">Enter marks after the exam. Learners appear here after enrolling in this subject for the selected term.</p>
      {focusCode && <p role="status" className="w-fit rounded-md bg-primary/10 px-2.5 py-1 text-sm font-medium text-primary">{focusCode} selected. All assessments are still shown below.</p>}
      <Sheet key={assignment.id} assignment={assignment} focusCode={focusCode} />
   </section>;
}

function Sheet({ assignment, focusCode }: { assignment: Assignment; focusCode: string | null }) {
   const policy = assignment.weighted!;
   const form = useForm({ submit_sheet: false });
   const reminder = useForm<{ review_reminder?: string }>({});
   const [updates, setUpdates] = useState<Record<string, Cell>>({});
   const [query, search] = useState('');
   const [pendingOnly, setPendingOnly] = useState(false);
   const [fileMessage, setFileMessage] = useState('');
   const get = (learner: Assignment['learners'][number], code: string) => {
      const exam = assignment.physical_exams.find(item => item.assessment_code === code);
      const mark = exam && learner.submissions.find(item => item.physical_exam_id === exam.id);
      const original: Cell = { state: mark?.assessment_state ?? 'pending', score: mark?.score ?? '' };
      return { value: updates[key(learner.id, code)] ?? original, status: mark?.status, locked: ['submitted', 'approved'].includes(mark?.status ?? '') };
   };
   const cells = assignment.learners.flatMap(learner => policy.assessments.map(paper => get(learner, paper.code)));
   const awaitingReview = cells.filter(cell => cell.status === 'submitted').length;
   const approved = cells.filter(cell => cell.status === 'approved').length;
   const readyToSubmit = cells.some(cell => !cell.locked && cell.value.state !== 'pending');
   const preview = (learner: Assignment['learners'][number]) => {
      const cells = policy.assessments.map(paper => {
         const entry = get(learner, paper.code).value;
         return entry.state === 'completed' && entry.score !== '' && Number(entry.score) >= 0 && Number(entry.score) <= paper.maximum
            ? Number(entry.score) * paper.weight / paper.maximum : null;
      });
      if (cells.some(score => score === null)) return null;
      const factor = 10 ** policy.precision;
      const score = Math.round(cells.reduce<number>((sum, mark) => sum + (mark ?? 0), 0) * factor + 1e-9) / factor;
      const grade = policy.grades.find(row => Math.floor(score) >= row.minimum && Math.floor(score) <= row.maximum);
      return { score, grade };
   };
   const learners = assignment.learners.filter(learner =>
      (!query || `${learner.name} ${learner.admission ?? ''}`.toLowerCase().includes(query.toLowerCase()))
      && (!pendingOnly || policy.assessments.some(item => get(learner, item.code).value.state === 'pending')));
   const save = (submit_sheet: boolean) => {
      const rows = assignment.learners.flatMap(learner => policy.assessments.flatMap(paper => {
         const { locked, value } = get(learner, paper.code);
         if (locked || (!updates[key(learner.id, paper.code)] && (!submit_sheet || value.state === 'pending'))) return [];
         if (submit_sheet && value.state === 'pending') return [];
         return [{ student_id: learner.id, code: paper.code, state: value.state, score: value.state === 'completed' && value.score !== '' ? value.score : null }];
      }));
      if (!rows.length) return;
      setFileMessage('');
      form.transform(() => ({ submit_sheet, rows }));
      form.post(`/dashboard/school-academics/weighted-marks/${assignment.id}`, { preserveScroll: true, onSuccess: () => setUpdates({}) });
   };
   const navigate = (event: KeyboardEvent<HTMLInputElement>, row: number, column: number) => {
      const offsets: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], Enter: [1, 0] };
      const offset = offsets[event.key];
      if (!offset) return;
      const input = document.getElementById(`weighted-${row + offset[0]}-${column + offset[1]}`) as HTMLInputElement | null;
      if (input && !input.readOnly) { event.preventDefault(); input.focus(); input.select(); }
   };
   const importFile = async (file: File) => {
      try {
         if (file.size > 2_000_000) throw Error('Choose an Excel file smaller than 2 MB.');
         const { readSheet } = await import('read-excel-file/browser');
         const [headers, ...rows] = await readSheet(file, 1);
         if (!headers || String(headers[0]).trim().toUpperCase() !== 'LIN') throw Error('The first column header must be LIN.');
         const columns = headers.slice(1).map(value => String(value ?? '').trim().toUpperCase());
         if (!columns.length || columns.some(code => !policy.assessments.some(paper => paper.code === code))
            || new Set(columns).size !== columns.length) throw Error('Use distinct configured assessment codes as the remaining column headers.');
         const imported: Record<string, Cell> = {};
         const seen = new Set<number>();
         for (const [i, row] of rows.entries()) {
            if (row.every(value => value == null)) continue;
            const matched = assignment.learners.filter(learner => learner.admission && learner.admission === String(row[0] ?? '').trim());
            if (matched.length !== 1 || seen.has(matched[0].id)) throw Error(`Row ${i + 2}: unknown, duplicate or ambiguous LIN.`);
            const learner = matched[0];
            seen.add(learner.id);
            columns.forEach((code, index) => {
               const cell = row[index + 1];
               if (cell == null || cell === '') return;
               const paper = policy.assessments.find(item => item.code === code)!;
               if (get(learner, code).locked) throw Error(`Row ${i + 2}: ${code} is already submitted or approved.`);
               const raw = String(cell).trim().toLowerCase();
               const status = states.find(state => state === raw && state !== 'completed');
               if (!status && (!/^\d+(?:\.\d{1,2})?$/.test(raw) || Number(raw) > paper.maximum)) throw Error(`Row ${i + 2}: invalid mark for ${code}.`);
               imported[key(learner.id, code)] = status ? { state: status, score: '' } : { state: 'completed', score: raw };
            });
         }
         setUpdates(current => ({ ...current, ...imported }));
         setFileMessage(`${Object.keys(imported).length} cells loaded. Review and save the draft.`);
      } catch (error) { setFileMessage(error instanceof Error ? error.message : 'The spreadsheet could not be read.'); }
   };
   return <>
      {assignment.learners.length > 0 && <>
      <div className="flex flex-wrap items-end gap-3">
         <label className="grid gap-1 text-sm">Find learner or LIN<Input value={query} onChange={event => search(event.target.value)} /></label>
         <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pendingOnly} onChange={event => setPendingOnly(event.target.checked)} /> Missing marks</label>
         <label className="grid gap-1 text-sm">Import Excel (.xlsx)<Input type="file" accept=".xlsx" onChange={event => {
            const file = event.target.files?.[0]; if (file) void importFile(file); event.target.value = '';
         }} /></label>
      </div>
      <p className="text-xs text-muted-foreground">Excel headers: LIN, {policy.assessments.map(paper => paper.code).join(', ')}. Use Tab, Enter or the up/down arrows to move between marks.</p>
      {fileMessage && <p role="status" className="text-sm">{fileMessage}</p>}
      </>}
      <div className="overflow-x-auto scroll-ps-28 sm:scroll-ps-0"><table className="w-full min-w-[750px] border-collapse text-sm">
         <thead className="bg-muted text-left"><tr><th className="p-2 max-sm:sticky max-sm:left-0 max-sm:bg-muted">Learner</th><th className="p-2">LIN</th>{policy.assessments.map(paper => <th
            tabIndex={-1} data-assessment={paper.code} className={paper.code === focusCode ? 'bg-primary/15 p-2 text-primary' : 'p-2'}
            key={paper.code}>{paper.code} / {paper.maximum}</th>)}<th className="p-2">Final</th><th>Grade</th><th>Points</th><th>Remark</th></tr></thead>
         <tbody>{learners.map((learner, row) => { const final = preview(learner); return <tr key={learner.id} className="border-b">
            <th className="p-2 text-left max-sm:sticky max-sm:left-0 max-sm:w-28 max-sm:max-w-28 max-sm:break-words max-sm:bg-card">{learner.name}</th><td className="p-2">{learner.admission ?? '—'}</td>
            {policy.assessments.map((paper, column) => {
               const { locked, status, value } = get(learner, paper.code);
               return <td key={paper.code} className={`min-w-28 space-y-1 p-1 ${paper.code === focusCode ? 'bg-primary/5' : ''}`}>
                  <Input id={`weighted-${row}-${column}`} data-assessment={paper.code} aria-label={`${learner.name} ${paper.code} mark`} type="number" min="0" max={paper.maximum} step=".01" value={value.score} readOnly={locked}
                     onKeyDown={event => navigate(event, row, column)} onChange={event => setUpdates({ ...updates, [key(learner.id, paper.code)]: { state: event.target.value === '' ? 'pending' : 'completed', score: event.target.value } })} />
                  {locked ? <p className="text-xs font-medium text-muted-foreground">{status === 'approved' ? 'Approved' : 'Awaiting review'}</p> :
                  <select aria-label={`${learner.name} ${paper.code} status`} className="w-full rounded border bg-background text-xs" value={value.state}
                     onChange={event => setUpdates({ ...updates, [key(learner.id, paper.code)]: { state: event.target.value as Cell['state'], score: event.target.value === 'completed' ? value.score : '' } })}>
                     {states.map(state => <option key={state} value={state}>{state}</option>)}
                  </select>}
               </td>;
            })}
            <td className="p-2 font-semibold">{final?.score ?? '—'}</td><td>{final?.grade?.grade ?? '—'}</td><td>{final?.grade?.points ?? '—'}</td><td>{final?.grade?.remark ?? '—'}</td>
         </tr>; })}
         {!learners.length && <tr><td className="px-3 py-4 text-muted-foreground" colSpan={policy.assessments.length + 6}>
            {assignment.learners.length ? 'No learners match the filter.' : 'No learners have registered for this subject and term yet. You can still schedule the exams above.'}
         </td></tr>}
         </tbody>
      </table></div>
      {assignment.learners.length > 0 && <>
         {(awaitingReview > 0 || approved > 0) && <p className="text-sm font-medium" role="status">
            {awaitingReview} marks awaiting review · {approved} approved
         </p>}
         <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={form.processing || Object.keys(updates).length === 0} onClick={() => save(false)}>Save draft marks</Button>
            <Button disabled={form.processing || !readyToSubmit} onClick={() => save(true)}>Submit for review</Button>
            {awaitingReview > 0 && <Button variant="outline" disabled={reminder.processing} onClick={() => reminder.post(
               `/dashboard/school-academics/weighted-marks/${assignment.id}/remind-reviewers`, { preserveScroll: true },
            )}>Remind reviewers</Button>}
         </div>
         <InputError message={reminder.errors.review_reminder} />
      </>}
      {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
   </>;
}
