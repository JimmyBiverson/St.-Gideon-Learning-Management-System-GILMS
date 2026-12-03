import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import type { ReactNode } from 'react';
import DashboardLayout from '@/layouts/dashboard/layout';
import { Card } from '@/components/ui/card';

interface Props extends SharedData {
   periods: { id: number; name: string; starts_on: string; ends_on: string }[];
   shortcuts: { label: string; href: string }[];
}

function InstitutionWorkspace({ institutionContext, periods, shortcuts }: Props) {
   return <div className="space-y-5">
      <Head title="School workspace" />
      <h1 className="text-2xl font-semibold">{institutionContext?.roles?.join(' · ') || 'School workspace'}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
         <Card className="p-5"><p className="text-sm text-muted-foreground">Current academic period</p><p className="text-lg font-semibold">{institutionContext?.activePeriod?.name ?? 'No active period'}</p></Card>
         <Card className="p-5"><p className="text-sm text-muted-foreground">Institution level</p><p className="text-lg font-semibold capitalize">{institutionContext?.level ?? 'Awaiting setup'}</p></Card>
      </div>
      {shortcuts.length > 0 && <nav aria-label="School operations" className="flex flex-wrap gap-3">{shortcuts.map(shortcut =>
         <Link key={shortcut.href} href={shortcut.href} className="inline-flex items-center gap-2 rounded-lg border bg-card px-4 py-3 hover:border-primary">{shortcut.label}<ArrowUpRight className="size-4" aria-hidden="true" /></Link>
      )}</nav>}
      <Card className="space-y-3 p-5">
         <h2 className="flex items-center gap-2 font-semibold"><CalendarDays className="size-5 text-primary" /> Academic calendar</h2>
         {periods.length ? <ul className="divide-y">{periods.map(period => <li key={period.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
            <span className="font-medium">{period.name}</span><span className="text-muted-foreground">{period.starts_on.slice(0, 10)} to {period.ends_on.slice(0, 10)}</span>
         </li>)}</ul> : <p className="text-sm text-muted-foreground">No current or upcoming periods.</p>}
      </Card>
   </div>;
}

InstitutionWorkspace.layout = (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>;
export default InstitutionWorkspace;
