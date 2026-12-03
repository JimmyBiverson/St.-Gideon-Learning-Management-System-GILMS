import { Card } from '@/components/ui/card';

export default function WorkspaceSummary({ title, entries, money = false, cards = true }: {
   title: string;
   entries: { label: string; value: number }[];
   money?: boolean;
   cards?: boolean;
}) {
   const maximum = Math.max(1, ...entries.map(entry => entry.value));
   const format = new Intl.NumberFormat(undefined, money ? { style: 'currency', currency: 'UGX', maximumFractionDigits: 0 } : {});
   return <section aria-label={title} className={cards ? 'grid gap-4 md:grid-cols-2' : ''}>
      {cards && <div className="grid grid-cols-2 gap-3">
         {entries.map(entry => <Card key={entry.label} className="gap-1 p-4">
            <p className="text-sm text-muted-foreground">{entry.label}</p>
            <p className="text-xl font-semibold tabular-nums">{format.format(entry.value)}</p>
         </Card>)}
      </div>}
      <Card className="justify-center gap-3 p-4">
         <h2 className="font-semibold">{title}</h2>
         {entries.map(entry => <div key={entry.label} className="flex items-center gap-3">
            <span className="w-24 text-xs text-muted-foreground">{entry.label}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
               <div className="h-full rounded-full bg-primary" style={{ width: `${entry.value / maximum * 100}%` }} />
            </div>
            {!cards && <span className="min-w-6 text-end text-xs tabular-nums">{format.format(entry.value)}</span>}
         </div>)}
      </Card>
   </section>;
}
