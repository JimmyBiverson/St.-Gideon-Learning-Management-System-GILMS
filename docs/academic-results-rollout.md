# Academic results rollout

## Setup

1. In Academic finance & reports, create the term with its academic year and dates. You can schedule future terms now. Enrollment opens on the start date and closes after the end date, in the school’s configured time zone. Leave a gap between periods for holidays. For a primary term, keep **Start with the primary MOT 40% / EOT 60% policy** selected. Use the option to copy subject assignments to reuse last term’s setup.
2. In Academic rosters, create the class or stream, assign its primary stage if applicable, and link each teacher’s assignment to the approved subject learners should take. Learners open **Subjects** in their dashboard and enroll during the term. Their first subject registration sets their class or stream, and they appear on their subject teacher’s marksheet automatically. Use manual enrollment for exceptions. Record each learner’s LIN or admission number if the school uses Excel matching. Set whether each subject contributes to the term total or aggregate when creating the teaching assignment.
3. In Results, moderation & reports, open **Weighted assessment policies** to set maximum marks, weights, grade bands, points, remarks, aggregate rules, division thresholds and ranking. The weights must total 100%. Periods with existing marks retain their policy.
4. In **Report card design**, set the school name, badge, address, telephone, email, motto, title, footer, signatory names and signature. The student photo comes from the learner profile. The next term date comes from the next academic period at the same institution level. The fee balance comes from the fee ledger.

After a period ends, learners can open **Subjects → Revision library**, select their earlier class and term, and open the lessons and resources for subjects they took. To keep separate sets of materials for different terms, link a distinct LMS subject to each term's teaching assignment. Linking the same LMS subject to several terms shares its materials across them.

## Marks, review and printing

Choose the class and subject in **Weighted assessment marksheet**. Enter marks or import the first sheet of an XLSX file with LIN as the first header and the configured assessment codes as the remaining headers. Format LIN cells as text to preserve leading zeros. Empty cells leave existing drafts alone. The import recognises pending, absent and exempted. Save and submit the sheet after checking the preview. The server validates and calculates independently.

Prepare the draft reports for the entire cohort together before publishing to establish comparable positions. Staff review, approve and publish in Results, moderation & reports. Reports show both ranked and enrolled counts. Published positions stay fixed for that revision.

Use **Preview report card** or **Print class reports** to download PDFs. Class exports are generated on request and capped at 50 published reports per export. Use a stream or individual reports for larger sets. Guardians need an active school membership and an explicit linked learner, configured under Academic rosters. Both learner and guardian PDF access follow fee clearance.

An authorized approver with publication permission can reopen a published report with a reason. Resubmit and moderate the corrected assessment marks, prepare the new revision, and repeat review, approval and publication. Each published revision has its own reference and verification token. Revoking a report removes portal access and updates the verification status.

### Quick guide for school staff

1. The administrator sets up the term, class and subject teachers in **Academic finance & reports** and **Academic rosters**. Learners register for their subjects from their dashboards each term.
2. The administrator opens **Results, moderation & reports → Report card design** to set the badge, wording and signatures. Use **Preview edits** to check the result and then save. GILMS generates each report card from the approved marks and the learner’s profile.
3. The teacher opens **Weighted assessment marksheet**, selects the class and subject, enters MOT and EOT marks, then submits the sheet. A reviewer approves the marks. Authorized staff prepare the cohort reports, review, approve and publish them.
4. Learners open **Report Cards** to see published results and download the PDF when cleared. To make an exception, the bursar opens **Academic finance & reports → Individual result access**, selects the learner and period, and enters the agreed verified fee percentage and reason. Use **Restore period policy** to remove the exception. The balance remains visible in the fees section.

## Deploy safely

1. Review the development branch and rehearse deployment on staging. Verify backups of the target database and the storage/app files.
2. In the new release directory, run **composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader** and **composer check-platform-reqs --no-dev**. PHP needs GD for report photos and QR images. The release includes built frontend assets. To rebuild from source, run **npm ci** followed by **npm run build**.
3. Verify the target database and canonical HTTPS APP_URL. With the backup ready, run **php artisan migrate --force** to apply pending migrations, including **2026_12_13_120000_create_institution_subject_enrollments_table.php** for term subject registrations.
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
