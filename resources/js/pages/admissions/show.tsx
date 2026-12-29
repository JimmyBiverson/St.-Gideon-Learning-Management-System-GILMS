import { Head, useForm, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import LandingLayout from '@/layouts/landing';

type AdmissionClass = {
   name: string;
   fee_ugx: number;
   uniform?: string | null;
};
type AdmissionsProfile = {
   address: string;
   telephone: string;
   opening_days: string;
   opening_hours: string;
   interview_fee_ugx: number;
   classes: AdmissionClass[];
   required_documents: string[];
   fee_installment_note: string;
   general_information: string;
   general_requirements: string[];
   sponsor_name: string;
   sponsored_information: string;
   sponsored_requirements: string[];
};

interface AdmissionsPageProps extends SharedData {
   institution: { name: string; slug: string };
   profile: AdmissionsProfile;
}

const money = (amount: number) =>
   `UGX ${new Intl.NumberFormat('en-UG', { maximumFractionDigits: 0 }).format(amount)}`;

function AdmissionsPage({ institution, profile }: AdmissionsPageProps) {
   const { flash } = usePage<SharedData>().props;
   const form = useForm({
      applicant_name: '',
      guardian_name: '',
      guardian_phone: '',
      guardian_email: '',
      guardian_consent: false,
      requested_class: '',
      previous_school: '',
   });

   return (
      <>
         <Head title={`Admissions · ${institution.name}`} />
         <div className="container min-w-0 space-y-6 py-6 sm:py-10">
            <section className="rounded-2xl bg-[#10283d] p-5 text-white sm:p-8">
               <p className="text-sm font-semibold text-emerald-200">
                  Admissions are open
               </p>
               <h1 className="mt-2 text-2xl font-bold break-words sm:text-3xl">
                  {institution.name}
               </h1>
               {profile.address && (
                  <p className="mt-2 text-sm break-words text-slate-200">
                     {profile.address}
                  </p>
               )}
               {(profile.opening_days || profile.opening_hours) && (
                  <p className="mt-4 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold">
                     {profile.opening_days}
                     {profile.opening_days && profile.opening_hours
                        ? ' · '
                        : ''}
                     {profile.opening_hours}
                  </p>
               )}
               {profile.telephone && (
                  <p className="mt-3 text-sm">
                     Call the school: {profile.telephone}
                  </p>
               )}
            </section>

            {flash?.success && (
               <p
                  role="status"
                  className="rounded-lg border border-emerald-600/30 bg-emerald-50 p-4 text-sm text-emerald-950"
               >
                  {flash.success}
               </p>
            )}

            {profile.general_information && (
               <Card className="p-5">
                  <h2 className="font-semibold">About admissions</h2>
                  <p className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">
                     {profile.general_information}
                  </p>
               </Card>
            )}

            <Card className="overflow-hidden p-0">
               <div className="p-5 sm:p-6">
                  <h2 className="text-lg font-semibold">
                     Classes and school fees
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                     Contact the school if you need help choosing a class.
                  </p>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full min-w-[32rem] text-left text-sm">
                     <thead className="bg-muted text-muted-foreground">
                        <tr>
                           <th className="px-5 py-3 font-medium">Class</th>
                           <th className="px-5 py-3 font-medium">
                              School fees
                           </th>
                           <th className="px-5 py-3 font-medium">Uniform</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y">
                        {profile.classes.map((item) => (
                           <tr key={item.name}>
                              <td className="px-5 py-3 font-medium">
                                 {item.name}
                              </td>
                              <td className="px-5 py-3 tabular-nums">
                                 {money(item.fee_ugx)}
                              </td>
                              <td className="px-5 py-3">
                                 {item.uniform || 'Contact the school'}
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
               {profile.fee_installment_note && (
                  <p className="border-t bg-amber-50 px-5 py-3 text-sm font-medium text-amber-950">
                     {profile.fee_installment_note}
                  </p>
               )}
               <p className="px-5 pb-4 text-xs text-muted-foreground">
                  Final term charges are managed by the school and recorded
                  through its normal learner enrollment and fee process.
               </p>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
               <Card className="space-y-3 p-5">
                  <h2 className="font-semibold">Bring these documents</h2>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                     {profile.required_documents.map((document) => (
                        <li key={document}>{document}</li>
                     ))}
                  </ul>
                  {profile.interview_fee_ugx > 0 && (
                     <p className="border-t pt-3 text-sm font-medium">
                        Interview fee: {money(profile.interview_fee_ugx)}
                     </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                     A parent or guardian must accompany the applicant.
                  </p>
               </Card>
               {profile.general_requirements.length > 0 && (
                  <Card className="space-y-3 p-5">
                     <h2 className="font-semibold">
                        General school requirements
                     </h2>
                     <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        {profile.general_requirements.map((requirement) => (
                           <li key={requirement}>{requirement}</li>
                        ))}
                     </ul>
                  </Card>
               )}
            </div>

            {(profile.sponsor_name ||
               profile.sponsored_information ||
               profile.sponsored_requirements.length > 0) && (
               <Card className="space-y-3 p-5">
                  <h2 className="font-semibold">
                     {profile.sponsor_name
                        ? `Requirements supported by ${profile.sponsor_name}`
                        : 'Sponsored requirements'}
                  </h2>
                  {profile.sponsored_information && (
                     <p className="text-sm text-muted-foreground">
                        {profile.sponsored_information}
                     </p>
                  )}
                  <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                     {profile.sponsored_requirements.map((requirement) => (
                        <li key={requirement}>{requirement}</li>
                     ))}
                  </ul>
               </Card>
            )}

            <Card className="space-y-4 p-5 sm:p-6">
               <div>
                  <h2 className="text-lg font-semibold">Apply for admission</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                     Share the applicant’s details and a parent or guardian’s
                     contact information. The school will follow up about the
                     interview.
                  </p>
               </div>
               <form
                  className="grid min-w-0 gap-4 sm:grid-cols-2"
                  onSubmit={(event) => {
                     event.preventDefault();
                     form.post(
                        `/admissions/${encodeURIComponent(institution.slug)}`,
                        {
                           preserveScroll: true,
                           onSuccess: () => form.reset(),
                        },
                     );
                  }}
               >
                  <div className="space-y-2">
                     <Label htmlFor="applicant-name">
                        Applicant’s full name
                     </Label>
                     <Input
                        id="applicant-name"
                        autoComplete="name"
                        maxLength={160}
                        value={form.data.applicant_name}
                        onChange={(event) =>
                           form.setData('applicant_name', event.target.value)
                        }
                        required
                     />
                     <InputError message={form.errors.applicant_name} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="requested-class">Class applying for</Label>
                     <select
                        id="requested-class"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={form.data.requested_class}
                        onChange={(event) =>
                           form.setData('requested_class', event.target.value)
                        }
                        required
                     >
                        <option value="">Choose a class</option>
                        {profile.classes.map((item) => (
                           <option key={item.name} value={item.name}>
                              {item.name}
                           </option>
                        ))}
                     </select>
                     <InputError message={form.errors.requested_class} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="guardian-name">
                        Parent or guardian’s name
                     </Label>
                     <Input
                        id="guardian-name"
                        autoComplete="name"
                        maxLength={160}
                        value={form.data.guardian_name}
                        onChange={(event) =>
                           form.setData('guardian_name', event.target.value)
                        }
                        required
                     />
                     <InputError message={form.errors.guardian_name} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="guardian-phone">
                        Parent or guardian’s phone
                     </Label>
                     <Input
                        id="guardian-phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={40}
                        value={form.data.guardian_phone}
                        onChange={(event) =>
                           form.setData('guardian_phone', event.target.value)
                        }
                        required
                     />
                     <InputError message={form.errors.guardian_phone} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="guardian-email">
                        Parent or guardian’s email (optional)
                     </Label>
                     <Input
                        id="guardian-email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        value={form.data.guardian_email}
                        onChange={(event) =>
                           form.setData('guardian_email', event.target.value)
                        }
                     />
                     <InputError message={form.errors.guardian_email} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="previous-school">
                        Previous school (optional)
                     </Label>
                     <Input
                        id="previous-school"
                        maxLength={160}
                        value={form.data.previous_school}
                        onChange={(event) =>
                           form.setData('previous_school', event.target.value)
                        }
                     />
                     <InputError message={form.errors.previous_school} />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                     <label className="flex items-start gap-3 text-sm">
                        <Checkbox
                           checked={form.data.guardian_consent}
                           onCheckedChange={(checked) =>
                              form.setData('guardian_consent', checked === true)
                           }
                        />
                        <span>
                           I am the applicant’s parent/guardian or authorized to
                           submit this application, and I agree the school may
                           contact me about admissions.
                        </span>
                     </label>
                     <InputError message={form.errors.guardian_consent} />
                  </div>
                  <div className="sm:col-span-2">
                     <Button type="submit" disabled={form.processing}>
                        {form.processing
                           ? 'Sending application…'
                           : 'Send application'}
                     </Button>
                  </div>
               </form>
            </Card>
         </div>
      </>
   );
}

AdmissionsPage.layout = (page: ReactNode) => (
   <LandingLayout>{page}</LandingLayout>
);

export default AdmissionsPage;
