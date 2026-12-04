import { useForm, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import LoadingButton from '@/components/loading-button';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { update } from '@/routes/academic-terminology';

const presets = [
   { name: 'School', singular: 'Subject', plural: 'Subjects' },
   { name: 'College / University', singular: 'Course', plural: 'Courses' },
   { name: 'Training institute', singular: 'Module', plural: 'Modules' },
   { name: 'Professional academy', singular: 'Unit', plural: 'Units' },
];

const defaultCourseLevels = {
   beginner: 'Beginner',
   intermediate: 'Intermediate',
   advanced: 'Advanced',
};

const levelKeys = ['beginner', 'intermediate', 'advanced'] as const;

const levelExperiences = {
   primary: {
      public: 'Primary admissions, class pathways, and age-appropriate school life.',
      staff: ['Classes and streams', 'Terms and competencies', 'Teacher comments'],
      student: ['Simple learning navigation', 'Linked-child statements', 'Progress reports'],
   },
   secondary: {
      public: 'Secondary admissions, subject offerings, and school life.',
      staff: ['Forms and subject combinations', 'Assessment periods', 'Marks moderation'],
      student: ['Subject timetable', 'Itemized fee statement', 'Approved term results'],
   },
   tertiary: {
      public: 'Programmes, departments, intakes, and application information.',
      staff: ['Programme enrollment', 'Semesters and course units', 'Credits and retakes'],
      student: ['Course registration', 'Semester fee statement', 'Published results history'],
   },
} as const;

export default function AcademicTerminology() {
   const { academicTerminology, institutionLevel, courseLevelLabels } = usePage<
      SharedData & {
         academicTerminology: { singular: string; plural: string };
         institutionLevel?: string;
      }
   >().props;
   const form = useForm(
      {
         ...(academicTerminology ?? { singular: 'Subject', plural: 'Subjects' }),
         level: institutionLevel ?? '',
         course_levels: { ...defaultCourseLevels, ...courseLevelLabels },
      },
   );

   return (
      <Card className="space-y-6 p-4 sm:p-6">
         <div>
            <h2 className="text-lg font-semibold">Institution configuration</h2>
            <p className="mt-1 text-sm text-muted-foreground">
               Choose your institution level explicitly. It configures new
               academic periods and guides level-aware setup; existing periods
               and published reports keep their saved academic rules.
            </p>
         </div>
         <form
            className="space-y-5"
            onSubmit={(event) => {
               event.preventDefault();
               form.transform(({ level, ...fields }) => level ? { ...fields, level } : fields);
               form.put(update.url(), { preserveScroll: true });
            }}
         >
            <div className="grid gap-5 sm:grid-cols-2">
               <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="institution-level">Institution level</Label>
                  <select
                     id="institution-level"
                     className="w-full rounded-md border bg-background p-2"
                     value={form.data.level}
                     onChange={(event) => form.setData('level', event.target.value)}
                  >
                     <option value="">Choose your institution level</option>
                     <option value="primary">Primary</option>
                     <option value="secondary">Secondary</option>
                     <option value="tertiary">Tertiary</option>
                  </select>
                  <InputError message={form.errors.level} />
               </div>
               {form.data.level && (
                  <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2 xl:grid-cols-4" aria-live="polite">
                     <div className="rounded-lg border bg-muted/40 p-4">
                        <h3 className="font-semibold">Public website</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                           {levelExperiences[form.data.level as keyof typeof levelExperiences].public}
                        </p>
                     </div>
                     <div className="rounded-lg border bg-muted/40 p-4">
                        <h3 className="font-semibold">Staff workflows</h3>
                        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                           {levelExperiences[form.data.level as keyof typeof levelExperiences].staff.map((item) => (
                              <li key={item}>{item}</li>
                           ))}
                        </ul>
                     </div>
                     <div className="rounded-lg border bg-muted/40 p-4">
                        <h3 className="font-semibold">Student experience</h3>
                        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                           {levelExperiences[form.data.level as keyof typeof levelExperiences].student.map((item) => (
                              <li key={item}>{item}</li>
                           ))}
                        </ul>
                     </div>
                     <div className="rounded-lg border bg-muted/40 p-4">
                        <h3 className="font-semibold">Preview</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                           {form.data.level[0].toUpperCase() + form.data.level.slice(1)} navigation, enrollment, and reporting labels
                           will appear in the matching portal areas.
                        </p>
                     </div>
                  </div>
               )}
               {form.data.level && (
                  <p className="text-sm text-muted-foreground sm:col-span-2">
                     This is a planning preview. In this milestone, the saved
                     level applies to new academic periods and report snapshots;
                     class, admissions, and guardian workflows are not changed.
                  </p>
               )}
               <div className="space-y-3 sm:col-span-2">
                  <div>
                     <h3 className="text-sm font-semibold">Academic terminology</h3>
                     <p className="mt-1 text-sm text-muted-foreground">
                        Level presets do not overwrite your institution's custom labels.
                     </p>
                  </div>
                  <div className="flex flex-wrap gap-2" aria-label="Terminology presets">
                     {presets.map(({ name, singular, plural }) => (
                        <Button
                           key={name}
                           type="button"
                           variant="outline"
                           aria-pressed={form.data.singular === singular && form.data.plural === plural}
                           onClick={() => form.setData({ ...form.data, singular, plural })}
                        >
                           {name}
                        </Button>
                     ))}
                  </div>
               </div>
               <div className="space-y-2">
                  <Label htmlFor="academic-singular">Singular name</Label>
                  <Input
                     id="academic-singular"
                     value={form.data.singular}
                     maxLength={40}
                     required
                     onChange={(event) =>
                        form.setData('singular', event.target.value)
                     }
                  />
                  <InputError message={form.errors.singular} />
               </div>
               <div className="space-y-2">
                  <Label htmlFor="academic-plural">Plural name</Label>
                  <Input
                     id="academic-plural"
                     value={form.data.plural}
                     maxLength={40}
                     required
                     onChange={(event) =>
                        form.setData('plural', event.target.value)
                     }
                  />
                  <InputError message={form.errors.plural} />
               </div>
            </div>
            <fieldset className="space-y-3">
               <legend className="text-sm font-semibold">Course level labels</legend>
               <p className="text-sm text-muted-foreground">
                  These names appear when staff create or edit a course and when learners browse the catalog for this institution.
               </p>
               {form.data.level === 'primary' && (
                  <Button
                     type="button"
                     variant="outline"
                     onClick={() => form.setData('course_levels', {
                        beginner: 'Nursery',
                        intermediate: 'Lower Primary',
                        advanced: 'Upper Primary',
                     })}
                  >
                     Use primary labels
                  </Button>
               )}
               <div className="grid gap-4 sm:grid-cols-3">
                  {levelKeys.map((key, index) => (
                     <div key={key} className="space-y-2">
                        <Label htmlFor={`course-level-${key}`}>Level {index + 1}</Label>
                        <Input
                           id={`course-level-${key}`}
                           value={form.data.course_levels[key]}
                           maxLength={50}
                           required
                           onChange={(event) => form.setData(`course_levels.${key}`, event.target.value)}
                        />
                        <InputError message={form.errors[`course_levels.${key}`]} />
                     </div>
                  ))}
               </div>
            </fieldset>
            <div className="rounded-lg bg-muted p-4 text-sm" aria-live="polite">
               Preview: Add {form.data.singular} · View {form.data.plural}
            </div>
            <div className="flex items-center gap-3">
               <LoadingButton loading={form.processing}>
                  Save institution configuration
               </LoadingButton>
               {form.recentlySuccessful && (
                  <p role="status" className="text-sm">
                     Terminology saved.
                  </p>
               )}
            </div>
         </form>
      </Card>
   );
}
