import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AcademicFeedback } from '@/components/academic-task-nav';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/layouts/dashboard/layout';

type AdmissionClass = {
   name: string;
   fee_ugx: number;
   uniform?: string | null;
};
type AdmissionsProfile = {
   is_open: boolean;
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
type StudentOption = { id: number; name: string; email: string };
type Application = {
   id: number;
   applicant_name: string;
   guardian_name: string;
   guardian_phone: string;
   guardian_email: string | null;
   requested_class: string;
   previous_school: string | null;
   interview_fee_ugx: number;
   interview_fee_paid: boolean;
   guardian_present: boolean;
   required_documents_snapshot: string[];
   document_statuses: Record<string, string>;
   status: string;
   decision_note: string | null;
   linked_student: StudentOption | null;
   reviewer: { name: string } | null;
   created_at: string | null;
};

interface AdmissionsAdminProps extends SharedData {
   institution: { id: number; name: string; slug: string };
   profile: AdmissionsProfile;
   studentSearch: string;
   canLinkLearners: boolean;
   applications: {
      data: Application[];
      links: { url: string | null; label: string; active: boolean }[];
   };
   students: StudentOption[];
   periods: { id: number; name: string; level: string }[];
   groups: {
      id: number;
      name: string;
      group_type: string;
      level_snapshot: string;
   }[];
}

const admissionsUrl = '/dashboard/school-admissions';
const money = (amount: number) =>
   `UGX ${new Intl.NumberFormat('en-UG', { maximumFractionDigits: 0 }).format(amount)}`;
const listLines = (value: string) =>
   value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

function ApplicantCard({
   application,
   students,
   canLinkLearners,
}: {
   application: Application;
   students: StudentOption[];
   canLinkLearners: boolean;
}) {
   const form = useForm({
      status: application.status,
      interview_fee_paid: application.interview_fee_paid,
      guardian_present: application.guardian_present,
      document_statuses: Object.fromEntries(
         application.required_documents_snapshot.map((document) => [
            document,
            application.document_statuses[document] ?? 'pending',
         ]),
      ),
      decision_note: application.decision_note ?? '',
      linked_student_id: application.linked_student
         ? String(application.linked_student.id)
         : '',
   });

   return (
      <Card className="min-w-0 space-y-4 p-4 sm:p-5">
         <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
               <h3 className="font-semibold break-words">
                  {application.applicant_name}
               </h3>
               <p className="mt-1 text-sm text-muted-foreground">
                  Applying for {application.requested_class}
                  {application.previous_school
                     ? ` · Previously at ${application.previous_school}`
                     : ''}
               </p>
               <p className="mt-1 text-sm">
                  Parent/guardian: {application.guardian_name} ·{' '}
                  {application.guardian_phone}
                  {application.guardian_email
                     ? ` · ${application.guardian_email}`
                     : ''}
               </p>
               <p className="mt-1 text-xs text-muted-foreground">
                  Application #{application.id}
                  {application.created_at ? ` · ${application.created_at}` : ''}
                  {application.reviewer
                     ? ` · Last updated by ${application.reviewer.name}`
                     : ''}
               </p>
            </div>
            <span className="w-fit shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold capitalize">
               {application.status}
            </span>
         </div>

         <form
            className="grid min-w-0 gap-4 lg:grid-cols-2"
            onSubmit={(event) => {
               event.preventDefault();
               form.put(`${admissionsUrl}/applications/${application.id}`, {
                  preserveScroll: true,
               });
            }}
         >
            <div className="space-y-3 rounded-lg border p-3">
               <h4 className="text-sm font-semibold">Interview requirements</h4>
               <label className="flex items-start gap-2 text-sm">
                  <Checkbox
                     checked={form.data.interview_fee_paid}
                     onCheckedChange={(checked) =>
                        form.setData('interview_fee_paid', checked === true)
                     }
                  />
                  <span>
                     Interview fee received (
                     {money(application.interview_fee_ugx)})
                  </span>
               </label>
               <InputError message={form.errors.interview_fee_paid} />
               <label className="flex items-start gap-2 text-sm">
                  <Checkbox
                     checked={form.data.guardian_present}
                     onCheckedChange={(checked) =>
                        form.setData('guardian_present', checked === true)
                     }
                  />
                  <span>Parent or guardian attended the interview</span>
               </label>
               <InputError message={form.errors.guardian_present} />
               {application.required_documents_snapshot.length > 0 && (
                  <div className="space-y-2 border-t pt-3">
                     <p className="text-sm font-medium">Required documents</p>
                     {application.required_documents_snapshot.map(
                        (document) => (
                           <label
                              key={document}
                              className="grid gap-1 text-sm sm:grid-cols-[1fr_9rem] sm:items-center"
                           >
                              <span>{document}</span>
                              <select
                                 className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                                 value={
                                    form.data.document_statuses[document] ??
                                    'pending'
                                 }
                                 onChange={(event) =>
                                    form.setData('document_statuses', {
                                       ...form.data.document_statuses,
                                       [document]: event.target.value,
                                    })
                                 }
                              >
                                 <option value="pending">Not checked</option>
                                 <option value="received">Received</option>
                                 <option value="verified">Verified</option>
                              </select>
                           </label>
                        ),
                     )}
                     <InputError message={form.errors.document_statuses} />
                  </div>
               )}
            </div>

            <div className="space-y-3 rounded-lg border p-3">
               <h4 className="text-sm font-semibold">
                  Decision and learner link
               </h4>
               <div className="space-y-1">
                  <Label htmlFor={`application-status-${application.id}`}>
                     Application status
                  </Label>
                  <select
                     id={`application-status-${application.id}`}
                     className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                     value={form.data.status}
                     onChange={(event) =>
                        form.setData('status', event.target.value)
                     }
                  >
                     <option value="submitted">New</option>
                     <option value="interview">Interview in progress</option>
                     <option value="accepted">Accepted</option>
                     <option value="declined">Not accepted</option>
                  </select>
               </div>
               {canLinkLearners ? (
                  <div className="space-y-1">
                     <Label htmlFor={`linked-student-${application.id}`}>
                        Existing learner account (optional)
                     </Label>
                     <select
                        id={`linked-student-${application.id}`}
                        className="h-10 w-full min-w-0 rounded-md border bg-background px-3 text-sm"
                        value={form.data.linked_student_id}
                        onChange={(event) =>
                           form.setData('linked_student_id', event.target.value)
                        }
                     >
                        <option value="">Not linked yet</option>
                        {students.map((student) => (
                           <option key={student.id} value={student.id}>
                              {student.name} · {student.email}
                           </option>
                        ))}
                     </select>
                     <p className="text-xs text-muted-foreground">
                        Link an existing account; this screen never creates a
                        duplicate learner.
                     </p>
                     <InputError message={form.errors.linked_student_id} />
                  </div>
               ) : (
                  <p className="text-sm text-muted-foreground">
                     Learner linking requires the learner-management permission.
                  </p>
               )}
               <div className="space-y-1">
                  <Label htmlFor={`decision-note-${application.id}`}>
                     Staff note (optional)
                  </Label>
                  <Textarea
                     id={`decision-note-${application.id}`}
                     rows={2}
                     maxLength={1000}
                     value={form.data.decision_note}
                     onChange={(event) =>
                        form.setData('decision_note', event.target.value)
                     }
                  />
               </div>
               <InputError message={form.errors.status} />
               <InputError message={form.errors.decision_note} />
               <div className="flex flex-wrap items-center gap-2">
                  <Button type="submit" disabled={form.processing}>
                     {form.processing ? 'Saving…' : 'Save application'}
                  </Button>
                  {canLinkLearners &&
                     application.status === 'accepted' &&
                     application.linked_student && (
                        <Button asChild type="button" variant="outline">
                           <Link
                              href={`/dashboard/school-academics/rosters?task=learners&student_search=${encodeURIComponent(application.linked_student.name)}&enrollment_student_id=${application.linked_student.id}`}
                           >
                              Continue to class and term enrollment
                           </Link>
                        </Button>
                     )}
               </div>
            </div>
         </form>
      </Card>
   );
}

function AdmissionsAdmin({
   institution,
   profile,
   applications,
   students,
   periods,
   groups,
   studentSearch,
   canLinkLearners,
}: AdmissionsAdminProps) {
   const [showProfile, setShowProfile] = useState(false);
   const form = useForm({
      is_open: profile.is_open,
      address: profile.address,
      telephone: profile.telephone,
      opening_days: profile.opening_days,
      opening_hours: profile.opening_hours,
      interview_fee_ugx: String(profile.interview_fee_ugx),
      classes: profile.classes.map((item) => ({
         name: item.name,
         fee_ugx: String(item.fee_ugx),
         uniform: item.uniform ?? '',
      })),
      required_documents: profile.required_documents.join('\n'),
      fee_installment_note: profile.fee_installment_note,
      general_information: profile.general_information,
      general_requirements: profile.general_requirements.join('\n'),
      sponsor_name: profile.sponsor_name,
      sponsored_information: profile.sponsored_information,
      sponsored_requirements: profile.sponsored_requirements.join('\n'),
   });
   const pendingCount = applications.data.filter((application) =>
      ['submitted', 'interview'].includes(application.status),
   ).length;

   return (
      <div className="min-w-0 space-y-5">
         <Head title="School admissions" />
         <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-primary/15 bg-linear-to-br from-primary/10 via-background to-background p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
               <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                  Primary section · Admissions
               </p>
               <h1 className="mt-2 text-2xl font-semibold break-words sm:text-3xl">
                  Admissions for {institution.name}
               </h1>
               <p className="mt-2 text-sm text-muted-foreground">
                  {form.data.is_open
                     ? 'The public application form is open.'
                     : 'The public application form is closed until school details are reviewed and opened.'}
                  {` ${pendingCount} new or in-progress application(s) on this page.`}
               </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
               {form.data.is_open && (
                  <Button asChild variant="outline">
                     <Link
                        href={`/admissions/${encodeURIComponent(institution.slug)}`}
                        target="_blank"
                        rel="noreferrer"
                     >
                        View public page
                     </Link>
                  </Button>
               )}
               <Button
                  type="button"
                  variant="outline"
                  aria-expanded={showProfile}
                  onClick={() => setShowProfile(!showProfile)}
               >
                  {showProfile ? 'Close school details' : 'Edit school details'}
               </Button>
            </div>
         </section>

         <AcademicFeedback />

         {showProfile && (
            <Card className="space-y-5 p-4 sm:p-6">
               <div>
                  <h2 className="text-lg font-semibold">
                     Public admissions information
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                     These details belong to this school. Review the classes,
                     fees, hours, documents, and requirements before opening
                     applications.
                  </p>
                  <p className="mt-2 text-sm text-amber-800">
                     Published fees are for information. Actual term tuition
                     remains governed by the school’s class tuition plan and is
                     recorded through the normal enrollment and finance flow.
                  </p>
               </div>
               <form
                  className="space-y-5"
                  onSubmit={(event) => {
                     event.preventDefault();
                     form.transform((data) => ({
                        ...data,
                        interview_fee_ugx: Number(data.interview_fee_ugx),
                        classes: data.classes.map((item) => ({
                           ...item,
                           fee_ugx: Number(item.fee_ugx),
                        })),
                        required_documents: listLines(data.required_documents),
                        general_requirements: listLines(
                           data.general_requirements,
                        ),
                        sponsored_requirements: listLines(
                           data.sponsored_requirements,
                        ),
                     }));
                     form.put(`${admissionsUrl}/profile`, {
                        preserveScroll: true,
                        onSuccess: () => setShowProfile(false),
                     });
                  }}
               >
                  <label className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3 text-sm">
                     <Checkbox
                        checked={form.data.is_open}
                        onCheckedChange={(checked) =>
                           form.setData('is_open', checked === true)
                        }
                     />
                     <span>
                        <strong>Accept applications online</strong>
                        <br />
                        Only turn this on after checking the public details
                        below.
                     </span>
                  </label>
                  <InputError message={form.errors.is_open} />

                  <div className="grid gap-4 sm:grid-cols-2">
                     <label className="space-y-1 text-sm">
                        School address or location
                        <Input
                           maxLength={200}
                           value={form.data.address}
                           onChange={(event) =>
                              form.setData('address', event.target.value)
                           }
                        />
                     </label>
                     <label className="space-y-1 text-sm">
                        School phone number(s)
                        <Input
                           maxLength={100}
                           value={form.data.telephone}
                           onChange={(event) =>
                              form.setData('telephone', event.target.value)
                           }
                        />
                     </label>
                     <label className="space-y-1 text-sm">
                        Admission days
                        <Input
                           maxLength={100}
                           value={form.data.opening_days}
                           onChange={(event) =>
                              form.setData('opening_days', event.target.value)
                           }
                           placeholder="e.g. Monday to Saturday"
                        />
                     </label>
                     <label className="space-y-1 text-sm">
                        Admission hours
                        <Input
                           maxLength={100}
                           value={form.data.opening_hours}
                           onChange={(event) =>
                              form.setData('opening_hours', event.target.value)
                           }
                           placeholder="e.g. 8:00 AM to 1:00 PM"
                        />
                     </label>
                     <label className="space-y-1 text-sm">
                        Interview fee (UGX)
                        <Input
                           type="number"
                           min={0}
                           step={1}
                           value={form.data.interview_fee_ugx}
                           onChange={(event) =>
                              form.setData(
                                 'interview_fee_ugx',
                                 event.target.value,
                              )
                           }
                        />
                        <InputError message={form.errors.interview_fee_ugx} />
                     </label>
                     <label className="space-y-1 text-sm">
                        School fee payment note
                        <Input
                           maxLength={200}
                           value={form.data.fee_installment_note}
                           onChange={(event) =>
                              form.setData(
                                 'fee_installment_note',
                                 event.target.value,
                              )
                           }
                           placeholder="e.g. Fees may be paid in three instalments."
                        />
                     </label>
                  </div>

                  <section className="space-y-3 rounded-lg border p-3">
                     <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                           <h3 className="font-semibold">
                              Classes, fees, and uniforms
                           </h3>
                           <p className="text-xs text-muted-foreground">
                              Add one row per class offered in the primary
                              section.
                           </p>
                        </div>
                        <Button
                           type="button"
                           size="sm"
                           variant="outline"
                           onClick={() =>
                              form.setData('classes', [
                                 ...form.data.classes,
                                 { name: '', fee_ugx: '0', uniform: '' },
                              ])
                           }
                        >
                           Add class
                        </Button>
                     </div>
                     {form.data.classes.map((item, index) => (
                        <div
                           key={index}
                           className="grid min-w-0 items-end gap-3 rounded-md bg-muted/20 p-3 sm:grid-cols-2 xl:grid-cols-[1fr_10rem_1fr_auto]"
                        >
                           <label className="space-y-1 text-sm">
                              Class name
                              <Input
                                 maxLength={100}
                                 value={item.name}
                                 onChange={(event) =>
                                    form.setData(
                                       'classes',
                                       form.data.classes.map((row, i) =>
                                          i === index
                                             ? {
                                                  ...row,
                                                  name: event.target.value,
                                               }
                                             : row,
                                       ),
                                    )
                                 }
                              />
                              <InputError
                                 message={form.errors[`classes.${index}.name`]}
                              />
                           </label>
                           <label className="space-y-1 text-sm">
                              School fees (UGX)
                              <Input
                                 type="number"
                                 min={0}
                                 step={1}
                                 value={item.fee_ugx}
                                 onChange={(event) =>
                                    form.setData(
                                       'classes',
                                       form.data.classes.map((row, i) =>
                                          i === index
                                             ? {
                                                  ...row,
                                                  fee_ugx: event.target.value,
                                               }
                                             : row,
                                       ),
                                    )
                                 }
                              />
                              <InputError
                                 message={
                                    form.errors[`classes.${index}.fee_ugx`]
                                 }
                              />
                           </label>
                           <label className="space-y-1 text-sm">
                              Uniform and cost
                              <Input
                                 maxLength={200}
                                 value={item.uniform}
                                 onChange={(event) =>
                                    form.setData(
                                       'classes',
                                       form.data.classes.map((row, i) =>
                                          i === index
                                             ? {
                                                  ...row,
                                                  uniform: event.target.value,
                                               }
                                             : row,
                                       ),
                                    )
                                 }
                                 placeholder="Optional"
                              />
                              <InputError
                                 message={
                                    form.errors[`classes.${index}.uniform`]
                                 }
                              />
                           </label>
                           <Button
                              type="button"
                              variant="outline"
                              disabled={form.data.classes.length <= 1}
                              onClick={() =>
                                 form.setData(
                                    'classes',
                                    form.data.classes.filter(
                                       (_, i) => i !== index,
                                    ),
                                 )
                              }
                           >
                              Remove
                           </Button>
                        </div>
                     ))}
                     <InputError message={form.errors.classes} />
                  </section>

                  <div className="grid gap-4 lg:grid-cols-2">
                     <label className="space-y-1 text-sm">
                        Required documents (one per line)
                        <Textarea
                           rows={4}
                           value={form.data.required_documents}
                           onChange={(event) =>
                              form.setData(
                                 'required_documents',
                                 event.target.value,
                              )
                           }
                           placeholder={
                              'Birth certificate copy\nImmunisation card\nPrevious school report'
                           }
                        />
                        <InputError message={form.errors.required_documents} />
                        {Object.entries(form.errors)
                           .filter(([field]) =>
                              field.startsWith('required_documents.'),
                           )
                           .map(([field, message]) => (
                              <InputError key={field} message={message} />
                           ))}
                     </label>
                     <label className="space-y-1 text-sm">
                        General school requirements (one per line)
                        <Textarea
                           rows={4}
                           value={form.data.general_requirements}
                           onChange={(event) =>
                              form.setData(
                                 'general_requirements',
                                 event.target.value,
                              )
                           }
                        />
                        <InputError
                           message={form.errors.general_requirements}
                        />
                        {Object.entries(form.errors)
                           .filter(([field]) =>
                              field.startsWith('general_requirements.'),
                           )
                           .map(([field, message]) => (
                              <InputError key={field} message={message} />
                           ))}
                     </label>
                     <label className="space-y-1 text-sm">
                        General information
                        <Textarea
                           rows={4}
                           maxLength={2000}
                           value={form.data.general_information}
                           onChange={(event) =>
                              form.setData(
                                 'general_information',
                                 event.target.value,
                              )
                           }
                        />
                        <InputError message={form.errors.general_information} />
                     </label>
                     <div className="space-y-3">
                        <label className="block space-y-1 text-sm">
                           Sponsor or partner school (optional)
                           <Input
                              maxLength={160}
                              value={form.data.sponsor_name}
                              onChange={(event) =>
                                 form.setData(
                                    'sponsor_name',
                                    event.target.value,
                                 )
                              }
                           />
                           {Object.entries(form.errors)
                              .filter(([field]) =>
                                 field.startsWith('sponsored_requirements.'),
                              )
                              .map(([field, message]) => (
                                 <InputError key={field} message={message} />
                              ))}
                        </label>
                        <label className="block space-y-1 text-sm">
                           Sponsored information
                           <Textarea
                              rows={2}
                              maxLength={1000}
                              value={form.data.sponsored_information}
                              onChange={(event) =>
                                 form.setData(
                                    'sponsored_information',
                                    event.target.value,
                                 )
                              }
                           />
                        </label>
                        <label className="block space-y-1 text-sm">
                           Sponsored requirements (one per line)
                           <Textarea
                              rows={3}
                              value={form.data.sponsored_requirements}
                              onChange={(event) =>
                                 form.setData(
                                    'sponsored_requirements',
                                    event.target.value,
                                 )
                              }
                           />
                        </label>
                     </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                     <Button type="submit" disabled={form.processing}>
                        {form.processing
                           ? 'Saving…'
                           : 'Save admissions details'}
                     </Button>
                     <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowProfile(false)}
                     >
                        Cancel
                     </Button>
                  </div>
               </form>
            </Card>
         )}

         <section className="space-y-3">
            <div>
               <h2 className="text-lg font-semibold">Applications</h2>
               <p className="text-sm text-muted-foreground">
                  Review requirements, record the interview, and update the
                  decision. Acceptance requires verified documents, the
                  interview fee, and a parent or guardian at the interview.
               </p>
            </div>
            {canLinkLearners && (
               <form
                  className="flex flex-wrap items-end gap-2"
                  onSubmit={(event) => {
                     event.preventDefault();
                     const search = new FormData(event.currentTarget).get(
                        'student_search',
                     );
                     router.get(
                        admissionsUrl,
                        { student_search: String(search ?? '') },
                        {
                           preserveState: true,
                           preserveScroll: true,
                           replace: true,
                        },
                     );
                  }}
               >
                  <label className="min-w-0 flex-1 space-y-1 text-sm">
                     Find an existing learner account
                     <Input
                        name="student_search"
                        defaultValue={studentSearch}
                        placeholder="Search by learner name or email"
                        maxLength={100}
                     />
                  </label>
                  <Button type="submit" variant="outline">
                     Search learners
                  </Button>
                  {students.length === 0 && studentSearch && (
                     <p className="w-full text-sm text-muted-foreground">
                        No active learners matched this search in this school.
                     </p>
                  )}
               </form>
            )}
            {applications.data.map((application) => (
               <ApplicantCard
                  key={application.id}
                  application={application}
                  students={students}
                  canLinkLearners={canLinkLearners}
               />
            ))}
            {applications.data.length === 0 && (
               <Card className="p-6 text-sm text-muted-foreground">
                  No applications yet. Complete and open the school details
                  above to accept online applications.
               </Card>
            )}
            {applications.links.length > 3 && (
               <nav
                  aria-label="Admissions application pages"
                  className="flex flex-wrap gap-2"
               >
                  {applications.links.map((item, index) =>
                     item.url ? (
                        <Button
                           key={`${item.label}-${index}`}
                           asChild
                           variant={item.active ? 'default' : 'outline'}
                           size="sm"
                        >
                           <Link href={item.url} preserveScroll>
                              {index === 0
                                 ? 'Previous'
                                 : index === applications.links.length - 1
                                   ? 'Next'
                                   : (item.label.match(/\d+/)?.[0] ??
                                     item.label)}
                           </Link>
                        </Button>
                     ) : (
                        <Button
                           key={`${item.label}-${index}`}
                           variant="outline"
                           size="sm"
                           disabled
                        >
                           {index === 0 ? 'Previous' : 'Next'}
                        </Button>
                     ),
                  )}
               </nav>
            )}
         </section>

         <Card className="space-y-2 p-4 text-sm">
            <h2 className="font-semibold">Before enrollment</h2>
            <p className="text-muted-foreground">
               Link an accepted applicant to an existing learner account, then
               continue to the school roster to select the class and academic
               period. Enrollment keeps the existing learner record and applies
               the school’s existing tuition and fee rules.
            </p>
            {periods.length === 0 && (
               <p className="text-amber-800">
                  Create an academic period before enrolling learners.
               </p>
            )}
            {groups.length === 0 && (
               <p className="text-amber-800">
                  Create an active class group before enrolling learners.
               </p>
            )}
         </Card>
      </div>
   );
}

AdmissionsAdmin.layout = (page: ReactNode) => (
   <DashboardLayout>{page}</DashboardLayout>
);

export default AdmissionsAdmin;
