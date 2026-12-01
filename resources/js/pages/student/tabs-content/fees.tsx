import { router, useForm } from '@inertiajs/react';
import { Printer, ReceiptText, Wallet } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const formatUgx = (amount: number) =>
   `UGX ${new Intl.NumberFormat('en-UG').format(amount)}`;

export default function FeeStatement({
   statement,
}: {
   statement: StudentFeeStatement;
}) {
   const selectedPeriodId = statement.selected_period?.id ?? null;
   const paymentForm = useForm({
      academic_period_id: selectedPeriodId ?? 0,
      amount_ugx: '',
      reference: '',
   });

   return (
      <div className="space-y-6 print:bg-white print:text-black">
         <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
               <p className="text-sm font-medium text-primary">Student finance</p>
               <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                  Fee statement
               </h1>
               <p className="mt-1 text-sm text-muted-foreground">
                  Confirmed payments are allocated to the selected academic period.
               </p>
               <p className="mt-2 text-sm font-medium print:text-black">
                  {statement.student_name}
                  {statement.selected_period && ` · ${statement.selected_period.name}`}
               </p>
            </div>
            <div className="flex items-center gap-3 print:hidden">
               <label className="sr-only" htmlFor="fee-period">Academic period</label>
               <select
                  id="fee-period"
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
                  value={selectedPeriodId ?? ''}
                  onChange={(event) => {
                     paymentForm.setData(
                        'academic_period_id',
                        Number(event.target.value) || 0,
                     );
                     router.get('/student/fees', {
                        period_id: event.target.value,
                     }, {
                        preserveScroll: true,
                        replace: true,
                     });
                  }}
                  disabled={statement.periods.length === 0}
               >
                  {statement.periods.length === 0 ? (
                     <option value="">No academic periods</option>
                  ) : (
                     statement.periods.map((period) => (
                        <option key={period.id} value={period.id}>
                           {period.name}
                        </option>
                     ))
                  )}
               </select>
               <Button type="button" variant="outline" onClick={() => window.print()}>
                  <Printer aria-hidden="true" />
                  Print
               </Button>
            </div>
         </header>

         {statement.selected_period ? (
            <>
               <section className="grid gap-4 sm:grid-cols-3">
                  {[
                     { label: 'Total charges', amount: statement.totals.charged_ugx },
                     { label: 'Paid and allocated', amount: statement.totals.paid_ugx },
                     { label: 'Balance due', amount: statement.totals.balance_ugx },
                  ].map(({ label, amount }) => (
                     <Card key={label} className="border border-border/70 p-5 print:border-gray-300 print:bg-white print:text-black print:shadow-none">
                        <p className="text-sm text-muted-foreground">{label}</p>
                        <p className="mt-2 text-2xl font-semibold tabular-nums">
                           {formatUgx(amount)}
                        </p>
                     </Card>
                  ))}
               </section>

               <Card className="overflow-hidden border border-border/70 print:border-gray-300 print:bg-white print:text-black print:shadow-none">
                  <div className="flex items-center gap-3 border-b px-5 py-4">
                     <ReceiptText className="h-5 w-5 text-primary" aria-hidden="true" />
                     <div>
                        <h2 className="font-semibold">{statement.selected_period.name}</h2>
                        <p className="text-sm text-muted-foreground">
                           Charges and confirmed allocations
                        </p>
                     </div>
                  </div>
                  <div className="overflow-x-auto">
                     <table className="w-full min-w-[600px] text-sm">
                        <thead className="bg-muted/50 text-left text-muted-foreground print:bg-white print:text-black">
                           <tr>
                              <th className="px-5 py-3 font-medium">Fee item</th>
                              <th className="px-5 py-3 text-right font-medium">Charged</th>
                              <th className="px-5 py-3 text-right font-medium">Paid</th>
                              <th className="px-5 py-3 text-right font-medium">Balance</th>
                              <th className="px-5 py-3 font-medium">Due date</th>
                           </tr>
                        </thead>
                        <tbody>
                           {statement.charges.map((charge) => (
                              <tr key={charge.id} className="border-t">
                                 <td className="px-5 py-3 font-medium">{charge.description}</td>
                                 <td className="px-5 py-3 text-right tabular-nums">{formatUgx(charge.amount_ugx)}</td>
                                 <td className="px-5 py-3 text-right tabular-nums">{formatUgx(charge.paid_ugx)}</td>
                                 <td className="px-5 py-3 text-right font-medium tabular-nums">{formatUgx(charge.balance_ugx)}</td>
                                 <td className="px-5 py-3">{charge.due_on ?? '—'}</td>
                              </tr>
                           ))}
                           {statement.charges.length === 0 && (
                              <tr>
                                 <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                                    No charges have been issued for this period.
                                 </td>
                              </tr>
                           )}
                        </tbody>
                        <tfoot className="border-t bg-muted/40 font-semibold">
                           <tr>
                              <td className="px-5 py-3">Total</td>
                              <td className="px-5 py-3 text-right tabular-nums">{formatUgx(statement.totals.charged_ugx)}</td>
                              <td className="px-5 py-3 text-right tabular-nums">{formatUgx(statement.totals.paid_ugx)}</td>
                              <td className="px-5 py-3 text-right tabular-nums">{formatUgx(statement.totals.balance_ugx)}</td>
                              <td />
                           </tr>
                        </tfoot>
                     </table>
                  </div>
               </Card>

               <Card className="border border-border/70 p-5 print:border-gray-300 print:bg-white print:text-black print:shadow-none">
                  <div className="flex items-center gap-3">
                     <Wallet className="h-5 w-5 text-primary" aria-hidden="true" />
                     <div>
                        <h2 className="font-semibold">Payment activity</h2>
                        <p className="text-sm text-muted-foreground">
                           Pending references do not reduce the balance until verified.
                        </p>
                     </div>
                  </div>
                  <div className="mt-4 divide-y">
                     {statement.payments.map((payment) => (
                        <div key={payment.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                           <div>
                              <p className="font-medium">{payment.reference}</p>
                              <p className="text-muted-foreground">
                                 {payment.method.replace('_', ' ')} · {payment.created_at ?? ''}
                              </p>
                           </div>
                           <div className="flex items-center gap-4">
                              <span className="font-medium tabular-nums">{formatUgx(payment.amount_ugx)}</span>
                              <span className={`rounded-full px-2.5 py-1 text-xs font-medium print:border print:border-black print:bg-white print:text-black ${
                                 payment.status === 'confirmed'
                                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                                    : payment.status === 'pending'
                                      ? 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                                      : 'bg-muted text-muted-foreground'
                              }`}>
                                 {payment.status === 'confirmed' ? 'Confirmed' : payment.status === 'pending' ? 'Pending verification' : 'Reversed'}
                              </span>
                           </div>
                        </div>
                     ))}
                     {statement.payments.length === 0 && (
                        <p className="py-5 text-sm text-muted-foreground">No payments recorded for this period.</p>
                     )}
                  </div>
               </Card>

               {statement.totals.balance_ugx > 0 && (
                  <Card className="border border-border/70 p-5 print:hidden">
                     <div>
                        <h2 className="font-semibold">Submit a mobile-money reference</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                           Your payment will remain pending until the school verifies and allocates it.
                           {statement.totals.pending_ugx > 0 && ` Pending references total ${formatUgx(statement.totals.pending_ugx)}.`}
                        </p>
                     </div>
                     <form
                        className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto]"
                        onSubmit={(event) => {
                           event.preventDefault();
                           paymentForm.post('/student/fees/payments', {
                              preserveScroll: true,
                              onSuccess: () => paymentForm.reset('amount_ugx', 'reference'),
                           });
                        }}
                     >
                        <div className="space-y-2">
                           <label htmlFor="payment-amount" className="text-sm font-medium">Amount (UGX)</label>
                           <Input
                              id="payment-amount"
                              type="number"
                              min="1"
                              step="1"
                              inputMode="numeric"
                              required
                              value={paymentForm.data.amount_ugx}
                              onChange={(event) => paymentForm.setData('amount_ugx', event.target.value)}
                           />
                           <InputError message={paymentForm.errors.amount_ugx} />
                        </div>
                        <div className="space-y-2">
                           <label htmlFor="payment-reference" className="text-sm font-medium">Mobile-money reference</label>
                           <Input
                              id="payment-reference"
                              required
                              maxLength={120}
                              value={paymentForm.data.reference}
                              onChange={(event) => paymentForm.setData('reference', event.target.value)}
                           />
                           <InputError message={paymentForm.errors.reference} />
                        </div>
                        <div className="flex items-end">
                           <Button type="submit" disabled={paymentForm.processing}>
                              {paymentForm.processing ? 'Submitting…' : 'Submit for verification'}
                           </Button>
                        </div>
                        <InputError message={paymentForm.errors.academic_period_id} />
                     </form>
                  </Card>
               )}
            </>
         ) : (
            <Card className="border border-dashed p-8 text-center">
               <h2 className="font-semibold">No academic period is available yet</h2>
               <p className="mt-2 text-sm text-muted-foreground">
                  The school will publish a fee statement when the next academic period is set up.
               </p>
            </Card>
         )}
      </div>
   );
}
