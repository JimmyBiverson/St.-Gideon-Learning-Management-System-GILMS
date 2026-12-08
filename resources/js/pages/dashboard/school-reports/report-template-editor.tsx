import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import axios from 'axios';
import InputError from '@/components/input-error';
import type { ReportTemplate } from '@/components/report-card-document';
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

const previewUrl = '/dashboard/school-academics/report-template/preview';

export default function ReportTemplateEditor({ template }: { template: ReportTemplate }) {
   const { logo: savedLogo, signature: savedSignature, ...settings } = template;
   const form = useForm({ ...settings, logo: null as File | null, signature: null as File | null, remove_logo: false, remove_signature: false });
   const [opened, setOpened] = useState(false);
   const [preview, setPreview] = useState<string>();
   const [version, setVersion] = useState(0);
   const [updating, setUpdating] = useState(false);
   const [previewError, setPreviewError] = useState('');
   const updatePreview = async () => {
      const data = new FormData();
      Object.entries(form.data).forEach(([key, value]) =>
         data.append(key, value instanceof File ? value : typeof value === 'boolean' ? (value ? '1' : '0') : String(value ?? '')));
      setUpdating(true);
      setPreviewError('');
      try {
         const response = await axios.post<string>(`${previewUrl}?embed=1`, data, { headers: { Accept: 'application/json' }, responseType: 'text' });
         setPreview(response.data);
      } catch {
         setPreviewError('Check the template fields and image sizes before previewing.');
      } finally {
         setUpdating(false);
      }
   };

   return <details className="rounded-xl border bg-card p-5" onToggle={event => { if (event.currentTarget.open) setOpened(true); }}>
      <summary className="cursor-pointer font-semibold">Report card design</summary>
      <a className="mt-2 inline-block text-sm text-primary underline" href={previewUrl} target="_blank" rel="noreferrer">View the saved print template</a>
      <div className="mt-5 grid items-start gap-6 xl:grid-cols-[minmax(18rem,1fr)_minmax(0,2fr)]">
         <form className="space-y-4" onSubmit={event => {
            event.preventDefault();
            form.post('/dashboard/school-academics/report-template', {
               forceFormData: true, preserveScroll: true,
               onSuccess: () => {
                  form.reset('logo', 'signature', 'remove_logo', 'remove_signature');
                  setPreview(undefined); setVersion(current => current + 1);
               },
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
               {!(kind === 'logo' ? form.data.remove_logo : form.data.remove_signature) &&
                  (kind === 'logo' ? form.data.logo || savedLogo : form.data.signature || savedSignature) && <Button variant="outline" size="sm" type="button"
                  onClick={() => form.setData({ ...form.data, [kind]: null, [`remove_${kind}`]: true })}>Remove image</Button>}
            </div>)}
            <fieldset className="space-y-2">
               <legend className="pb-2 text-sm font-semibold">Visible sections</legend>
               {sections.map(([key, label]) => <label key={key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.data[key]} onChange={event => form.setData(key, event.target.checked)} />{label}
               </label>)}
            </fieldset>
            {Object.entries(form.errors).map(([key, message]) => <InputError key={key} message={message} />)}
            <div className="flex flex-wrap gap-2">
               <Button type="submit" disabled={form.processing}>Save template</Button>
               <Button type="button" variant="outline" disabled={updating || form.processing} onClick={() => void updatePreview()}>Preview edits</Button>
            </div>
            {previewError && <InputError message={previewError} />}
         </form>
         {opened && <iframe key={version} title="Report card print preview" sandbox="" className="h-[1120px] w-full rounded border bg-white"
            src={preview ? undefined : `${previewUrl}?embed=1`} srcDoc={preview} />}
      </div>
   </details>;
}
