import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export type TuitionData = {
   days: { date: string; amount: number }[];
   term: string | null;
   counts: { full: number; partial: number; unpaid: number };
};

const money = (amount: number) => 'UGX ' + amount.toLocaleString('en-UG');
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 });
const day = (date: string, weekly: boolean) =>
   new Date(date + 'T12:00:00').toLocaleDateString('en-GB', weekly ? { weekday: 'short' } : { day: 'numeric', month: 'short' });

export default function TuitionOverview({ data }: { data: TuitionData }) {
   const [range, setRange] = useState(7);
   const points = data.days.slice(-range);
   const total = points.reduce((sum, item) => sum + item.amount, 0);
   const groups = [
      { name: 'Paid in full', value: data.counts.full, color: 'var(--primary)' },
      { name: 'Partly paid', value: data.counts.partial, color: '#78aaff' },
      { name: 'Unpaid', value: data.counts.unpaid, color: '#ffbf68' },
   ];
   const count = groups.reduce((sum, item) => sum + item.value, 0);

   return (
      <div className="grid min-w-0 gap-4 xl:grid-cols-[1.7fr_1fr]">
         <section className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
               <h2 className="text-lg font-semibold">Tuition collected</h2>
               <select aria-label="Tuition collection period" className="h-10 rounded-lg border bg-background px-2 text-sm"
                  value={range} onChange={event => setRange(Number(event.target.value))}>
                  <option value={7}>Last 7 days</option>
                  <option value={30}>Last 30 days</option>
               </select>
            </div>
            <p className="mt-2 break-words text-2xl font-semibold tabular-nums sm:text-3xl">{money(total)}</p>
            <div className="relative mt-5 h-52 min-w-0 text-xs text-muted-foreground">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={points} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                     <defs>
                        <linearGradient id="tuition-fill" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.48} />
                           <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.015} />
                        </linearGradient>
                     </defs>
                     <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 5" />
                     <XAxis dataKey="date" tickFormatter={value => day(value, range === 7)} axisLine={false} tickLine={false}
                        tick={{ fill: 'currentColor' }} minTickGap={6} tickMargin={9} />
                     <YAxis width={48} tickFormatter={value => compact.format(value)} axisLine={false} tickLine={false}
                        tick={{ fill: 'currentColor' }} allowDecimals={false} domain={[0, total ? 'auto' : 1]} hide={!total} />
                     <Tooltip labelFormatter={value => day(String(value), false)} formatter={value => [money(Number(value)), 'Tuition']}
                        contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: 10 }} />
                     <Area type="monotone" dataKey="amount" stroke="var(--primary)" strokeWidth={3} fill="url(#tuition-fill)"
                        dot={range === 7 ? { r: 3, fill: 'var(--primary)' } : false} activeDot={{ r: 5 }} isAnimationActive={false} />
                  </AreaChart>
               </ResponsiveContainer>
               {!total && <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm">No confirmed tuition payments in this period.</p>}
            </div>
         </section>
         <section className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6">
            <h2 className="text-lg font-semibold">Tuition status</h2>
            <p className="mt-1 text-sm text-muted-foreground">{data.term ? 'Current term · ' + data.term : 'No active term'}</p>
            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
               <div className="relative size-44 shrink-0">
                  {count ? <PieChart width={176} height={176} style={{ width: '100%', height: '100%' }} aria-hidden>
                     <Pie data={groups.filter(group => group.value)} dataKey="value" innerRadius="75%" outerRadius="100%"
                        startAngle={90} endAngle={-270} paddingAngle={3} stroke="none" isAnimationActive={false}>
                        {groups.filter(group => group.value).map(group => <Cell key={group.name} fill={group.color} />)}
                     </Pie>
                  </PieChart> : <div className="size-full rounded-full border-[18px] border-muted" />}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                     <strong className="text-3xl">{count}</strong>
                     <span className="text-sm text-muted-foreground">Learners</span>
                  </div>
               </div>
               <ul className="w-full min-w-0 divide-y text-sm">
                  {groups.map(group => (
                     <li key={group.name} className="flex items-start gap-2 py-3">
                        <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: group.color }} />
                        <span className="font-medium">{group.name}</span>
                        <span className="ml-auto text-right font-semibold tabular-nums">{group.value}
                           <span className="block text-xs font-normal text-muted-foreground">{count ? Math.round(group.value * 100 / count) + '%' : '—'}</span>
                        </span>
                     </li>
                  ))}
               </ul>
            </div>
         </section>
      </div>
   );
}
