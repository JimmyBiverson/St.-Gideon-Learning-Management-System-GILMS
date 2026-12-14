# Academic results rollout

## Setup

1. Go to **Academic reports → Report settings → School grading scale**. Save the From and To percentages and grade names once for the school level. The scale covers 0% through 100% and applies to all subjects in new periods and in open or upcoming periods that have no marks or report drafts.
2. In **Academic finance & reports → Academic periods**, create the term with its dates. You can schedule future terms now. Enrollment opens on the start date and closes after the end date in the school’s time zone. Keep the primary MOT 40% / EOT 60% preset where it applies. Use the option to reuse the previous term’s subjects and teachers.
3. In **Academic rosters → Assign teachers**, choose a class, term and teacher. Under **Approved online subject**, the selected teacher’s approved subjects appear first. If the teaching assignment already exists, link the subject from its row under **Teaching assignments and subject links**. The linked title appears when the teacher selects the subject in **Exams & marks**. Learners enroll in **Subjects** during the term and appear on the teacher’s marksheet automatically. **Learners & guardians** contains manual placement, LIN and guardian access.
4. Use **Academic reports → Report settings** for the report card design. The badge, wording and signatures are set there. The student photo comes from the learner profile. To configure custom assessment weights or comment ranges, open **Term options for assessment weights and comments** and choose a term.
5. In **Academic finance & reports → Report access**, choose one term and set the verified fee target. Tick the reuse option to use the rule for newly created periods at the same level. Individual clearance changes the learner’s access while leaving the fee balance intact.

In **Academic periods → Scheduled periods**, use **Edit period** for name, academic year and dates. A period with linked learner, exam, finance or report records retains its dates and can still be renamed. Existing historical records retain their saved labels. **Delete period** removes an unused period and its unused teaching assignments. In **Exams & marks → Physical exams**, select the assignment to edit a paper’s schedule or delete an unused paper. Papers with marks retain their title and maximum.

After a period ends, learners can open **Subjects → Revision library**, select their earlier class and term, and open the lessons and resources for subjects they took. To keep separate sets of materials for different terms, link a distinct LMS subject to each term's teaching assignment. Linking the same LMS subject to several terms shares its materials across them.

## Marks, review and printing

Teachers open **Academic reports → Exams & marks → Physical exams**. In **Assigned subject**, choose the subject, class and term. For a weighted term, choose MOT or EOT and select **Save assessment schedule**. The marksheet below uses the same selection. After the exam, enter scores, then save a draft or submit for review. To import XLSX marks, use LIN as the first header and the assessment codes as the remaining headers. Format LIN cells as text to preserve leading zeros.

**Manage Exams** lists **Online exams** and **Physical exams** separately. Open a physical paper to return to its assignment. **Enter marks for MOT** or **Enter marks for EOT** focuses that column while keeping all assessment columns visible. Administrators and staff with academic setup permission change the term’s options in **Academic reports → Report settings → Term options for assessment weights and comments**. Teachers can schedule or remove their own unused papers. To remove an assessment option, delete its unused scheduled papers first. A term with marks retains its assessment policy.

Prepare the draft reports for the entire cohort together before publishing to establish comparable positions. Staff review, approve and publish in Results, moderation & reports. Reports show both ranked and enrolled counts. Published positions stay fixed for that revision.

Use **Preview report card** or **Print class reports** to download PDFs. Class exports are generated on request and capped at 50 published reports per export. Use a stream or individual reports for larger sets. Guardians need an active school membership and an explicit linked learner, configured under Academic rosters. Both learner and guardian PDF access follow fee clearance.

An authorized approver with publication permission can reopen a published report with a reason. Resubmit and moderate the corrected assessment marks, prepare the new revision, and repeat review, approval and publication. Each published revision has its own reference and verification token. Revoking a report removes portal access and updates the verification status.

### Quick guide for school staff

1. The administrator sets up the term, class and subject teachers in **Academic finance & reports** and **Academic rosters**. Learners register for their subjects from their dashboards each term.
2. The administrator opens **Academic reports → Report settings** to set grading and report card design. Use **Preview edits** to check the badge, wording and signatures before saving.
3. The teacher opens **Exams & marks**, selects the class and subject, enters marks, and submits the sheet. An authorized reviewer uses **Review marks** before preparing and publishing under **Report cards**.
4. Learners open **Report Cards** to see published results and download the PDF when cleared. To make an exception, the bursar opens **Academic finance & reports → Report access → Individual result access**, selects the learner and period, and enters the agreed verified fee percentage and reason. Choose **Remove the exception and restore the term rule** to remove it. The balance remains visible in the fees section.

## Deploy safely

1. Review the development branch and rehearse deployment on staging. Verify backups of the target database and the storage/app files.
2. In the new release directory, run **composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader** and **composer check-platform-reqs --no-dev**. PHP needs GD for report photos and QR images. The release includes built frontend assets. To rebuild from source, run **npm ci** followed by **npm run build**.
3. Verify the target database and canonical HTTPS APP_URL. With the backup ready, run **php artisan migrate --force** to apply pending migrations, including **2026_12_13_210000_add_academic_defaults_to_institutions.php** for the grading and fee access defaults.
4. Run **php artisan optimize:clear**, rebuild any caches required by your deployment, and restart application workers. Open a sample report, download a PDF, scan a published report’s QR code, and check access for a cleared learner, a held learner, and an unrelated account.
5. If the application release needs to be rolled back, switch the application back to the prior release and preserve the expanded schema. Use database restoration only under the agreed recovery plan because a restore can replace writes made after the backup.

### Private-server document and frontend checks

- Build from the release source with `npm ci` and `npm run build`. Deploy the whole generated `public/build` tree with its manifest in the same release, and keep the previous hashed assets available while cached pages expire. Ensure the release has no `public/hot` marker. Serve `.js` and `.mjs` files with a JavaScript content type. If the landing page appears blank, inspect the browser Console and Network panels for script errors, missing chunks, or a JavaScript URL serving HTML.
- Keep `storage/app` and the database together across releases. Point the document root at Laravel’s `public` directory. Verify the public storage link with `php artisan storage:link` if it is absent, keep private storage outside the public document root, and check storage credentials when using an object store. A missing file needs to be restored from backup or uploaded again.
- Before switching traffic, sign in as a teacher and upload a PDF using **Subject → Curriculum → Add lesson → Document**. After saving, open that lesson in an enrolled learner’s account on desktop and mobile, then use **Download**. Verify that an unrelated account cannot open the authenticated lesson document URL. Use a PDF for papers that need an in-browser preview across devices.

### Private-server verification and report checks

1. After `php artisan optimize:clear`, confirm the production `APP_URL` uses the public HTTPS hostname and send a message through the configured mail transport. Register a test student with an inbox you can open. Expect **Check your inbox**. Try opening the dashboard and enrolling in a subject and an exam before clicking the link. The account should remain on the verification page and create no enrollment.
2. Open the actual confirmation email and verify the account. Repeat with a link opened in a separate browser session. Sign in when prompted and check that the signed link completes verification. Then open the dashboard and enroll the verified test student.
3. In **Institution access**, check the teacher and bursar permissions. In **Academic rosters**, confirm the test learner and teaching assignment. In **Results, moderation & reports**, submit, moderate and publish a test report. In **Academic finance & reports**, test the unpaid hold, an individual clearance, and restoring the period policy.
4. With the actual learner accounts, verify that a cleared learner can download the published report PDF and an unpaid learner is blocked. Use a test term and test accounts to avoid changing learner records used by the school.
