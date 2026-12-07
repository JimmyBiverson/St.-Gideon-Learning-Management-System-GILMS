import { useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type AssessmentPolicy = {
   precision: number; aggregate_method: 'best' | 'compulsory'; aggregate_count: number; compulsory_codes: string[];
   ranking: 'aggregate' | 'average'; division_subject_count: number;
   ranking_scope?: 'stream' | 'class';
   assessments: { code: string; maximum: number; weight: number }[];
   grades: { minimum: number; maximum: number; grade: string; points: number; remark: string }[];
   divisions: { minimum: number; maximum: number; label: string; max_compulsory_points?: number | null }[];
};

export default function WeightedPolicy({ period }: {
   period: { id: number; name: string; level: string; weighted: AssessmentPolicy | null; defaultWeighted: AssessmentPolicy };
}) {
   const policy = period.weighted ?? period.defaultWeighted;
   const form = useForm({ ...policy, ranking_scope: policy.ranking_scope ?? 'stream', codes: policy.compulsory_codes.join(', ') });
   const weight = form.data.assessments.reduce((total, item) => total + Math.round(Number(item.weight) * 100), 0) / 100;
   const field = 'h-9 rounded-md border border-input bg-background px-2 text-sm';
   return <details className="rounded-lg border p-4">
      <summary className="cursor-pointer font-semibold">{period.name} · {period.weighted ? 'Weighted policy active' : 'Configure weighted policy'}</summary>
      <form className="mt-4 space-y-5" onSubmit={event => {
         event.preventDefault();
         form.transform(({ codes, ...values }) => ({ ...values, compulsory_codes: codes.split(',').map(code => code.trim()).filter(Boolean) }));
         form.put(`/dashboard/school-academics/periods/${period.id}/weighted-policy`, { preserveScroll: true });
      }}>
         <fieldset className="space-y-2">
            <legend className="font-medium">Assessments · {weight}% of 100%</legend>
            {form.data.assessments.map((paper, index) => <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
               <label className="text-sm">Code<Input required value={paper.code} maxLength={20} onChange={e => form.setData('assessments', form.data.assessments.map((row, i) => i === index ? {...row, code: e.target.value.toUpperCase()} : row))} /></label>
               <label className="text-sm">Maximum<Input required type="number" min="1" step=".01" value={paper.maximum} onChange={e => form.setData('assessments', form.data.assessments.map((row, i) => i === index ? {...row, maximum: Number(e.target.value)} : row))} /></label>
               <label className="text-sm">Weight (%)<Input required type="number" min=".01" max="100" step=".01" value={paper.weight} onChange={e => form.setData('assessments', form.data.assessments.map((row, i) => i === index ? {...row, weight: Number(e.target.value)} : row))} /></label>
               <Button variant="outline" type="button" onClick={() => form.setData('assessments', form.data.assessments.filter((_, i) => i !== index))}>Remove</Button>
            </div>)}
            <Button variant="outline" type="button" disabled={form.data.assessments.length >= 12} onClick={() => form.setData('assessments', [...form.data.assessments, { code: '', maximum: 100, weight: 0 }])}>Add assessment</Button>
         </fieldset>
         <fieldset className="space-y-2">
            <legend className="font-medium">Grade bands and remarks</legend>
            {form.data.grades.map((band, index) => <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_1fr_1fr_2fr_auto]">
               {(['minimum', 'maximum', 'grade', 'points', 'remark'] as const).map(key => <label key={key} className="text-sm capitalize">{key}
                  <Input required type={key === 'grade' || key === 'remark' ? 'text' : 'number'} value={band[key]} onChange={e => form.setData('grades', form.data.grades.map((row, i) => i === index ? {...row, [key]: e.target.value} : row))} />
               </label>)}
               <Button type="button" variant="outline" onClick={() => form.setData('grades', form.data.grades.filter((_, i) => i !== index))}>Remove</Button>
            </div>)}
            <Button type="button" variant="outline" onClick={() => form.setData('grades', [...form.data.grades, { minimum: 0, maximum: 0, grade: '', points: 1, remark: '' }])}>Add grade</Button>
         </fieldset>
         <div className="grid gap-3 md:grid-cols-3">
            <label className="grid text-sm">Final mark decimal places<Input type="number" required min="0" max="2" value={form.data.precision} onChange={e => form.setData('precision', Number(e.target.value))} /></label>
            <label className="grid text-sm">Aggregate method<select className={field} value={form.data.aggregate_method} onChange={e => form.setData('aggregate_method', e.target.value as AssessmentPolicy['aggregate_method'])}><option value="best">Best eligible subjects</option><option value="compulsory">Compulsory subjects only</option></select></label>
            <label className="grid text-sm">Subjects per aggregate<Input type="number" required min="1" max="12" value={form.data.aggregate_count} onChange={e => form.setData('aggregate_count', Number(e.target.value))} /></label>
            <label className="grid text-sm">Required subject codes<Input value={form.data.codes} onChange={e => form.setData('codes', e.target.value)} placeholder="ENG, MATH, SCI, SST" /></label>
            <label className="grid text-sm">Ranking method<select className={field} value={form.data.ranking} onChange={e => form.setData('ranking', e.target.value as AssessmentPolicy['ranking'])}><option value="aggregate">Aggregate, then marks</option><option value="average">Average</option></select></label>
            <label className="grid text-sm">Ranking cohort<select className={field} value={form.data.ranking_scope} onChange={e => form.setData('ranking_scope', e.target.value as 'stream' | 'class')}><option value="stream">Assigned stream</option><option value="class">All streams in the class</option></select></label>
            <label className="grid text-sm">Subject count for division bands<Input type="number" required min="1" max="12" value={form.data.division_subject_count} onChange={e => form.setData('division_subject_count', Number(e.target.value))} /></label>
         </div>
         <fieldset className="space-y-2">
            <legend className="font-medium">Division bands</legend>
            {form.data.divisions.map((band, index) => <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_1fr_2fr_auto]">
               {(['minimum', 'maximum', 'label', 'max_compulsory_points'] as const).map(key => <label key={key} className="text-sm capitalize">{key === 'max_compulsory_points' ? 'Max. required-subject points (optional)' : key}
                  <Input required={key !== 'max_compulsory_points'} type={key === 'label' ? 'text' : 'number'} value={band[key] ?? ''} onChange={e => form.setData('divisions', form.data.divisions.map((row, i) => i === index ? {...row, [key]: e.target.value || null} : row))} />
               </label>)}
               <Button type="button" variant="outline" onClick={() => form.setData('divisions', form.data.divisions.filter((_, i) => i !== index))}>Remove</Button>
            </div>)}
            <Button type="button" variant="outline" onClick={() => form.setData('divisions', [...form.data.divisions, { minimum: 4, maximum: 12, label: '' }])}>Add division</Button>
         </fieldset>
         {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
         <Button type="submit" disabled={form.processing || weight !== 100}>Save weighted policy</Button>
      </form>
   </details>;
}
