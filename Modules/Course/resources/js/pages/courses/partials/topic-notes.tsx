import { Renderer } from '@/components/rich-editor';
import { Download, ExternalLink, NotebookText } from 'lucide-react';

export default function TopicNotes({ sections }: { sections: CourseDetailsProps['topicNotes'] }) {
   if (sections === null) return <p className="text-sm text-muted-foreground">Enroll and sign in to read and download the topic notes here.</p>;
   if (!sections.length) return <p className="text-sm text-muted-foreground">The instructor hasn’t added topic notes yet.</p>;

   return <div className="space-y-6">
      {sections.map(section => <section key={section.id} className="space-y-3">
         <h2 className="flex items-center gap-2 font-semibold"><NotebookText aria-hidden="true" className="size-4 text-primary" />{section.title}</h2>
         {section.topics.map(topic => <details key={topic.id} className="rounded-xl border bg-background p-4">
            <summary className="cursor-pointer font-medium">{topic.title}</summary>
            <div className="mt-3 space-y-3">
               {topic.text && <Renderer value={topic.text} />}
               {topic.download && <a className="inline-flex items-center gap-2 text-sm font-medium text-primary underline" href={topic.download}>
                  <Download aria-hidden="true" className="size-4" /> Download text notes
               </a>}
               {topic.files.length > 0 && <ul className="space-y-2">
                  {topic.files.map((file, index) => <li key={`${file.url}:${index}`} className="space-y-2">
                     {file.view && <details className="rounded-lg border p-3">
                        <summary className="cursor-pointer text-sm font-medium">Read {file.title}</summary>
                        <iframe src={file.view} title={file.title} loading="lazy" className="mt-2 h-[30rem] w-full rounded border" />
                     </details>}
                     <a className="inline-flex items-center gap-2 text-sm font-medium text-primary underline" href={file.url}
                        target={file.download ? undefined : '_blank'} rel={file.download ? undefined : 'noopener noreferrer'}>
                        {file.download ? <Download aria-hidden="true" className="size-4" /> : <ExternalLink aria-hidden="true" className="size-4" />}
                        {file.download ? 'Download' : 'Open'} {file.title}
                     </a>
                  </li>)}
               </ul>}
            </div>
         </details>)}
      </section>)}
   </div>;
}
