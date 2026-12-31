# DCM database backup and recovery — owner runbook

The free-plan project does not include automated downloadable database backups. The website has no database-password field or direct restore feature. Only a Supabase project owner, on a trusted computer, should perform these tasks. A verified app Super Admin may see the links; that does not grant Supabase provider access.

## Make a manual backup

1. Open the Supabase project dashboard and confirm the production project. Follow the [current official CLI backup guide](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore). Install the Supabase CLI and its required local tools; confirm the commands using `supabase db dump --help`. Use the direct or session-pooler connection string from Connect. Do not disclose the password, service role key or connection string in messages or source code.
2. Create a dated directory on an encrypted owner-controlled volume, outside every git repository and any shared/cloud-sync folder. Restrict access to the owner. Coordinate a quiet maintenance window so that database and Storage copies are consistent; do not suspend public access without approval.
3. In a private Bash terminal (do not enable command tracing), run the following from that new directory. Enter the complete connection string when prompted, never as a literal command. Stop if any dump fails.

```bash
set -e
umask 077
read -rs -p "Production DB connection string: " DB_URL; printf '\n'
trap 'unset DB_URL' EXIT
supabase db dump --remote="$DB_URL" -f roles.sql --role-only
supabase db dump --remote="$DB_URL" -f schema.sql
supabase db dump --remote="$DB_URL" -f data.sql --use-copy --data-only -x storage.buckets_vectors -x storage.vector_indexes
unset DB_URL
test -s roles.sql && test -s schema.sql && test -s data.sql
shasum -a 256 roles.sql schema.sql data.sql > SHA256SUMS
```

4. Back up Storage objects separately. The database dump includes metadata, not the image files in the public news bucket. Download each bucket's objects preserving object paths and content types via the owner's Storage dashboard or the [Storage CLI documentation](https://supabase.com/docs/guides/storage/management/download-objects). Review every bucket; save its files in the encrypted backup directory and record counts/hashes privately. The private membership intake may store photos and personal application data in database rows; treat ALL dumps as highly sensitive.
5. Keep custom migrations, Storage/Auth policies, configuration and deployed source revision. Record the time, database version, dump checksums and object inventory privately. Document any additional Auth settings, extensions and separately managed secrets needed for recovery; do not export or expose private keys in this guide or the public repository.
6. Make a second encrypted copy in a separate owner-controlled location. Verify checksums and keep only necessary backups under an approved retention policy. Remove expired backups securely. Schedule a weekly backup and one before important database migrations. No backup runs automatically because these instructions are shown. A download alone does not prove recoverability.

## Recovery test — never directly into production

### Before restoring anything

- On the trusted recovery computer, open the backup directory and verify the SQL dump checksums with `shasum -a 256 -c SHA256SUMS`. Confirm the entire Storage inventory and its checksums independently. Stop if any checksum, file, date, or inventory is missing or inconsistent.
- Create a separate recovery Supabase project using the provider instructions and set up its required database extensions. Keep the project private, do not connect production Auth/email or the live website, and do not enable public Storage access before permissions have been reviewed. A second project must fit the owner's available plan/project quota.
- Compare the target project's reference and connection string carefully with the live reference. Do not use the production reference or database connection string for a restore. Only use a confirmed isolated recovery target. Use the official CLI restore walkthrough below for all prerequisites, including Storage/Auth policies, migration history and provider-specific settings. Keep any secrets local and never paste them into ChatGPT, GitHub or a public page.

### Recovery verification

- Choose an isolated recovery project (not the original live project). Do not connect the public website or existing integrations to it; keep authentication, outbound email, and public Storage exposure disabled until reviewed. Compare the target project reference in the dashboard with the source and stop if they match.
- Verify checksums before use. Follow the [official restore steps](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), including custom Auth and Storage policies, separately stored objects, migration history and any needed secrets. The provider's guide explains restoring roles, schema and data into a new database with `psql` and a single transaction. Never paste a production connection string into a restore command.
- Restore objects and validate object permissions before exposing them. Compare table counts, constraints and object checksums with the private snapshot inventory. Test with synthetic, separately authorized accounts: public visitors only see approved posts; editor/reviewer boundaries are intact; Super Admin activity log requires verified 2FA and denies unauthorized users.
- Reapply current data retention and deletion decisions. A backup may contain records that were later deleted. Do not share restored personal data or connect a restored site without explicit owner approval.
- If recovery requires replacing production, prepare a change plan and obtain fresh owner approval. No application button executes a destructive restore. This runbook is a procedure, not evidence of a successful backup or recovery.

Source: [Supabase database backups](https://supabase.com/docs/guides/platform/backups).
