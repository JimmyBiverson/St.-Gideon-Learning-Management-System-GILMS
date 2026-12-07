export type ReportTemplate = {
   name: string; school_name: string; title: string; accent: string; footer: string | null;
   signer_name: string | null; signer_title: string | null; logo: string | null; signature: string | null;
   address?: string | null; telephone?: string | null; contact_email?: string | null; motto?: string | null;
   teacher_name?: string | null; teacher_label?: string | null;
   show_grade_key: boolean; show_teacher_comment: boolean; show_head_comment: boolean; show_online: boolean;
};

export type ReportPresentation = {
   template: ReportTemplate; learner: string; group: string | null; year: string | null;
   average: number | null; grade: string | null;
   scale: { maximum: number; bands: Array<{ minimum: number; maximum?: number; grade: string }> };
};

export type ReportResult = {
   item: string; score: string | number | null; grade: string | null; comment: string | null;
   assessments?: Array<{ title: string; score: number; maximum: number; grade: string | null }>;
};

type Props = {
   presentation: ReportPresentation;
   period: string;
   level: string;
   reference?: string;
   results: ReportResult[];
   online?: Array<{ exam: string; score: number; total_marks: number; percentage: number }>;
   comments?: { academics?: string; leadership?: string } | null;
   summary?: string | null;
   sample?: boolean;
};

export default function ReportCardDocument({ presentation, period, level, reference, results, online = [], comments, summary, sample }: Props) {
   const { template, learner, group, year, scale, average, grade } = presentation;
   const groupLabel = level === 'tertiary' ? 'Programme / cohort' : level === 'secondary' ? 'Form / stream' : 'Class';
   return <article className="mx-auto max-w-[210mm] overflow-hidden rounded-sm border border-slate-200 bg-white px-4 py-6 text-slate-950 shadow-sm sm:px-8 print:max-w-none print:border-0 print:p-0 print:shadow-none">
      <header className="flex items-center gap-4 border-b-4 pb-4" style={{ borderColor: template.accent }}>
         {template.logo && <img src={template.logo} alt="School badge" className="size-16 shrink-0 object-contain" />}
         <div className="flex-1 text-center">
            <p className="text-xl font-bold text-[#103B9C] sm:text-3xl">{template.school_name}</p>
            <p className="text-xs">{[template.address, template.telephone, template.contact_email].filter(Boolean).join(' · ')}</p>
            {template.motto && <p className="mt-1 border-x-4 border-[#EF233C] bg-[#111827] px-2 py-1 text-xs font-semibold text-white">{template.motto}</p>}
         </div>
         {sample && <span className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold">Sample</span>}
      </header>
      <h1 className="my-3 px-3 py-2 text-center text-xl font-bold text-white print:border-y" style={{ backgroundColor: template.accent }}>{template.title}</h1>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 border border-slate-300 p-3 text-sm">
         <div><dt className="font-semibold">Learner</dt><dd>{learner}</dd></div>
         <div><dt className="font-semibold">{groupLabel}</dt><dd>{group ?? '—'}</dd></div>
         <div><dt className="font-semibold">Period</dt><dd>{period}</dd></div>
         <div><dt className="font-semibold">Year</dt><dd>{year ?? '—'}</dd></div>
      </dl>
      <h2 className="mt-5 mb-2 border-l-4 bg-slate-100 px-2 py-1 font-semibold" style={{ borderColor: template.accent }}>Physical exam results</h2>
      <table className="w-full table-fixed border-collapse text-xs sm:text-sm">
         <thead className="bg-[#102339] text-left text-white print:bg-slate-100 print:text-slate-950">
            <tr><th className="w-[37%] p-2">{level === 'tertiary' ? 'Course unit' : 'Subject'}</th><th className="w-[21%] p-2 text-right">Mark / {scale.maximum}</th><th className="w-[13%] p-2">Grade</th><th className="p-2">Comment</th></tr>
         </thead>
         <tbody>{results.map((result, i) => <tr key={`${result.item}-${i}`} className="break-inside-avoid border-b border-slate-300">
            <td className="p-2 font-medium break-words">{result.item}{result.assessments?.map(paper => <span key={paper.title} className="block text-xs font-normal text-slate-600">{paper.title} · {paper.score}/{paper.maximum}{paper.grade ? ` · ${paper.grade}` : ''}</span>)}</td>
            <td className="p-2 text-right tabular-nums">{result.score ?? '—'}</td><td className="p-2">{result.grade ?? '—'}</td><td className="p-2 break-words">{result.comment ?? '—'}</td>
         </tr>)}</tbody>
      </table>
      {average !== null && <p className="my-4 rounded border p-2 text-center font-semibold" style={{ borderColor: template.accent }}>Overall average {average}%{grade && ` · Grade ${grade}`}</p>}
      {template.show_grade_key && scale.bands.length > 0 && <p className="mt-3 text-xs"><strong>Grade key</strong> · {scale.bands.map((band, i) => `${band.grade} ${band.minimum}${band.maximum != null ? `–${band.maximum}` : i === 0 ? '–100' : '+'}%`).join(' · ')}</p>}
      {template.show_online && online.length > 0 && <section className="mt-4 text-sm">
         <h2 className="mb-1 font-semibold">Online exam results</h2>
         <ul>{online.map((row, i) => <li className="border-b border-slate-200 py-1" key={`${row.exam}-${i}`}>{row.exam} · {row.score}/{row.total_marks} ({row.percentage}%)</li>)}</ul>
      </section>}
      {[[template.show_teacher_comment, 'Class teacher / academic office comment', comments?.academics], [template.show_head_comment, 'Headteacher / school leadership comment', comments?.leadership]].map(([visible, label, comment]) =>
         visible && comment && <section className="mt-4 break-inside-avoid text-sm" key={String(label)}><h2 className="bg-slate-100 px-2 py-1 font-semibold">{label}</h2><p className="border border-slate-200 p-2 whitespace-pre-wrap">{comment}</p></section>)}
      {summary && !summary.startsWith('Overall physical exam grade:') && <p className="mt-4 whitespace-pre-wrap text-sm">{summary}</p>}
      <div className="mt-7 ml-auto w-fit min-w-44 break-inside-avoid text-center text-sm">
         {template.signature && <img src={template.signature} alt="Authorized signature" className="mx-auto mb-1 h-12 max-w-48 object-contain" />}
         <p className="border-t border-slate-600 pt-1 font-medium">{template.signer_title || 'Headteacher'}’s signature</p>
         {template.signer_name && <p>{template.signer_name}</p>}
      </div>
      <footer className="mt-5 flex justify-between gap-3 border-t pt-2 text-xs" style={{ borderColor: template.accent }}>
         <span>{template.footer || template.school_name}</span>{reference && <span>Report ref. {reference}</span>}
      </footer>
   </article>;
}
