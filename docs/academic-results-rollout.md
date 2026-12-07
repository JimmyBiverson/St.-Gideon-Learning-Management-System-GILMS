# Academic results rollout

## Setup

1. In Academic finance & reports, create the term with its academic year and dates. For a primary term, keep **Start with the primary MOT 40% / EOT 60% policy** selected. You can also activate or edit the weighted policy on an existing term before marks are recorded.
2. In Academic rosters, create the class or stream, enroll learners, and assign teachers to subjects. Record each learner’s LIN or admission number for Excel matching. Use consistent subject codes for compulsory aggregates. Set whether each subject contributes to the term total or aggregate when creating the teaching assignment.
3. In Results, moderation & reports, open **Weighted assessment policies** to set maximum marks, weights, grade bands, points, remarks, aggregate rules, division thresholds and ranking. The weights must total 100%. Periods with existing marks retain their policy.
4. In **Report card design**, set the school name, badge, address, telephone, email, motto, title, footer, signatory names and signature. The student photo comes from the learner profile. The next term date comes from the next academic period at the same institution level. The fee balance comes from the fee ledger.

## Marks, review and printing

Choose the class and subject in **Weighted assessment marksheet**. Enter marks or import the first sheet of an XLSX file with LIN as the first header and the configured assessment codes as the remaining headers. Format LIN cells as text to preserve leading zeros. Empty cells leave existing drafts alone. The import recognises pending, absent and exempted. Save and submit the sheet after checking the preview. The server validates and calculates independently.

Prepare the draft reports for the entire cohort together before publishing to establish comparable positions. Staff review, approve and publish in Results, moderation & reports. Reports show both ranked and enrolled counts. Published positions stay fixed for that revision.

Use **Preview report card** or **Print class reports** to download PDFs. Class exports are generated on request and capped at 50 published reports per export. Use a stream or individual reports for larger sets. Guardians need an active school membership and an explicit linked learner, configured under Academic rosters. Both learner and guardian PDF access follow fee clearance.

An authorized approver with publication permission can reopen a published report with a reason. Resubmit and moderate the corrected assessment marks, prepare the new revision, and repeat review, approval and publication. Each published revision has its own reference and verification token. Revoking a report removes portal access and updates the verification status.

## Deploy safely

1. Review the development branch and rehearse deployment on staging. Verify backups of the target database and the storage/app files.
2. In the new release directory, run **composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader** and **composer check-platform-reqs --no-dev**. PHP needs GD for report photos and QR images. The release includes built frontend assets. To rebuild from source, run **npm ci** followed by **npm run build**.
3. Verify the target database and canonical HTTPS APP_URL. With the backup ready, run **php artisan migrate --force** to apply pending migrations. The academic changes are in **2026_12_07_190000_extend_academic_result_processing.php**.
4. Run **php artisan optimize:clear**, rebuild any caches required by your deployment, and restart application workers. Open a sample report, download a PDF, scan a published report’s QR code, and check access for a cleared learner, a held learner, and an unrelated account.
5. If the application release needs to be rolled back, switch the application back to the prior release and preserve the expanded schema. Use database restoration only under the agreed recovery plan because a restore can replace writes made after the backup.
