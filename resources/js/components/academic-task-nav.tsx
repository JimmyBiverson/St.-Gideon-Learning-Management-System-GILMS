import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';

export function AcademicTaskNav<T extends string>({ tasks, active, onSelect }: {
   tasks: ReadonlyArray<{ id: T; label: string }>;
   active: T;
   onSelect: (task: T) => void;
}) {
   return <nav aria-label="Academic tasks" className="flex flex-wrap gap-2">
      {tasks.map(task => <Button key={task.id} type="button" size="sm"
         aria-pressed={active === task.id} variant={active === task.id ? 'default' : 'outline'}
         onClick={() => onSelect(task.id)}>{task.label}</Button>)}
   </nav>;
}

export function AcademicFeedback() {
   const { errors, flash } = usePage<SharedData>().props;
   const errorBox = useRef<HTMLDivElement>(null);
   const messages = [...new Set([flash?.error, ...Object.values(errors ?? {})].flat().filter(Boolean))];

   useEffect(() => {
      if (errorBox.current) {
         errorBox.current.focus({ preventScroll: true });
         errorBox.current.scrollIntoView({ block: 'nearest' });
      }
   }, [errors, flash?.error]);

   if (messages.length) {
      return <div ref={errorBox} role="alert" tabIndex={-1} className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
         <h2 className="font-semibold text-destructive">Changes could not be saved</h2>
         <ul className="mt-1 list-disc space-y-1 pl-5">{messages.map((message, index) => <li key={index}>{String(message)}</li>)}</ul>
      </div>;
   }

   return flash?.success ? <p role="status" className="rounded-lg border border-primary/25 bg-primary/5 p-3 text-sm">{flash.success}</p> : null;
}
