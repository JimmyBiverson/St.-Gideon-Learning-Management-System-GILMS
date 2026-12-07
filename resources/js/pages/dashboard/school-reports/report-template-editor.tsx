import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import InputError from '@/components/input-error';
import ReportCardDocument, { type ReportTemplate } from '@/components/report-card-document';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const fields = [
   ['name', 'Template name'], ['school_name', 'School name'], ['title', 'Report title'],
   ['signer_name', 'Signatory name'], ['signer_title', 'Signatory title'], ['footer', 'Footer text'],
   ['address', 'School address'], ['telephone', 'Telephone'], ['contact_email', 'School email'], ['motto', 'School motto'],
   ['teacher_name', 'Class teacher name'], ['teacher_label', 'Class teacher label'],
] as const;
const sections = [
   ['show_grade_key', 'Grade key'], ['show_teacher_comment', 'Class teacher / academic office comment'],
   ['show_head_comment', 'Headteacher / school leadership comment'], ['show_online', 'Online results'],
] as const;

function useImagePreview(file: File | null, saved: string | null, removed: boolean) {
   const [local, setLocal] = useState<string | null>(null);
   useEffect(() => {
      if (!file) { setLocal(null); return; }
      const url = URL.createObjectURL(file);
      setLocal(url);
      return () => URL.revokeObjectURL(url);
   }, [file]);
   return removed ? null : local ?? saved;
}

export default function ReportTemplateEditor({ template, level }: { template: ReportTemplate; level: string | null }) {
   const { logo: savedLogo, signature: savedSignature, ...settings } = template;
   const form = useForm({ ...settings, logo: null as File | null, signature: null as File | null, remove_logo: false, remove_signature: false });
   const logo = useImagePreview(form.data.logo, savedLogo, form.data.remove_logo);
   const signature = useImagePreview(form.data.signature, savedSignature, form.data.remove_signature);
   const tertiary = level === 'tertiary';

   return <details className="rounded-xl border bg-card p-5">
      <summary className="cursor-pointer font-semibold">Report card design</summary>
      <a className="mt-2 inline-block text-sm text-primary underline" href="/student/reports/sample/document" target="_blank" rel="noreferrer">View the saved print template</a>
      <div className="mt-5 grid items-start gap-6 xl:grid-cols-[minmax(18rem,1fr)_minmax(0,2fr)]">
         <form className="space-y-4" onSubmit={event => {
            event.preventDefault();
            form.post('/dashboard/school-academics/report-template', {
               forceFormData: true, preserveScroll: true,
               onSuccess: () => form.reset('logo', 'signature', 'remove_logo', 'remove_signature'),
            });
         }}>
            {fields.map(([key, label], i) => <label key={key} className="block space-y-1 text-sm font-medium">{label}
               <Input required={i < 3} value={form.data[key] ?? ''} onChange={event => form.setData(key, event.target.value)} />
            </label>)}
            <label className="block space-y-1 text-sm font-medium">Accent colour
               <Input type="color" value={form.data.accent} onChange={event => form.setData('accent', event.target.value)} />
            </label>
            {(['logo', 'signature'] as const).map(kind => <div key={kind} className="space-y-2 rounded-lg border p-3">
               <label className="block space-y-1 text-sm font-medium">{kind === 'logo' ? 'School badge' : 'Signature image'}
                  <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
                     form.setData({ ...form.data, [kind]: event.target.files?.[0] ?? null, [`remove_${kind}`]: false });
                  }} />
               </label>
               {(kind === 'logo' ? logo : signature) && <Button variant="outline" size="sm" type="button"
                  onClick={() => form.setData({ ...form.data, [kind]: null, [`remove_${kind}`]: true })}>Remove image</Button>}
            </div>)}
            <fieldset className="space-y-2">
               <legend className="pb-2 text-sm font-semibold">Visible sections</legend>
               {sections.map(([key, label]) => <label key={key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.data[key]} onChange={event => form.setData(key, event.target.checked)} />{label}
               </label>)}
            </fieldset>
            {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
            <Button type="submit" disabled={form.processing}>Save template</Button>
         </form>
         <ReportCardDocument sample period={tertiary ? 'Semester 1' : 'Term 1'} level={level ?? 'primary'} reference="SAMPLE"
            presentation={{ template: { ...form.data, logo, signature }, learner: 'Sample Learner', group: tertiary ? 'Year 1' : level === 'secondary' ? 'Senior 2' : 'Primary 5',
               year: String(new Date().getFullYear()), average: 70, grade: 'C4', scale: { maximum: 100, bands: [
                  { minimum: 61, maximum: 100, grade: 'C4' }, { minimum: 50, maximum: 60, grade: 'C5' }, { minimum: 0, maximum: 49, grade: 'F9' },
               ] } }}
            results={[
               { item: 'English', score: 72, grade: 'C4', comment: 'Good progress' },
               { item: 'Mathematics', score: 60, grade: 'C5', comment: 'Keep practising' },
               { item: 'Science', score: 78, grade: 'C4', comment: 'Strong practical work' },
            ]}
            online={[{ exam: 'Sample online quiz', score: 8, total_marks: 10, percentage: 80 }]}
            comments={{ academics: 'Steady progress across the subjects.', leadership: 'Keep up the good work next term.' }} />
      </div>
   </details>;
}
