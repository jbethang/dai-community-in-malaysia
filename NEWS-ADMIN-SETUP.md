# Dai Community Malaysia — public news admin

**Important:** This is the separate PUBLIC news system. Do not connect the private office database, membership cards, UNHCR/identity data, addresses, personal records or confidential cases. Only publish consented announcements and photos. The source repository contains no passwords, tokens or private records.

## Before the owner activates it

- Create a dedicated Supabase project at <https://supabase.com/dashboard> under the community owner's account. Select Free if appropriate; free projects can pause after inactivity and are not guaranteed always-on. Confirm plan before paying for anything.
- In SQL Editor, run [schema.sql](supabase/schema.sql) exactly in that **new public-news-only project**. The schema creates a private admin allowlist, audit trail, public-approved news table, database row-level permissions and public-approved image bucket. It does not create any admin accounts or insert sample news.
- In Authentication settings, disable public sign-ups and anonymous sign-in, enable email/password and secure email changes, require a strong password (at least 12 characters where supported), and configure a short session lifetime. Owner manages all account creation; no shared password.
- In Auth > Users, create or invite each of your 3–4 approved admin accounts with separate email/password. Configure suitable email delivery if invitations or confirmation emails are needed. Do not send passwords in chat or publish credentials. Owner verifies user UUIDs in the dashboard and grants access with SQL:
  ```sql
  insert into dcm_private.news_admins (user_id) values ('APPROVED-USER-UUID');
  ```
  To revoke an editor immediately, run `update dcm_private.news_admins set active=false where user_id='APPROVED-USER-UUID';`. The owner can manage more than four accounts if needed. No editor can grant themselves privileges. Login email can be changed after reauthentication and confirmation; password changes require current password. Owner can reset accounts through the managed provider. Login email is the username.
- The owner must provide **only** the Supabase Project URL (https://...supabase.co) and **publishable** key (sb_publishable_...). NEVER send the service-role key, secret API key, database password, access token or actual admin password. The publishable key is intended for browsers; RLS must be installed and tested first.
- Set those two values in news-config.js. Restrict both HTML CSPs to the actual project HTTPS origin instead of the wildcard. Do not activate the public site before confirming public read-only, admin write, and denied anonymous/non-admin write tests against the actual new project.
- Sign in via [News Admin](news-admin.html), draft and review a test in a staging project first; never expose fictional content on the live public website. Once tested, publish approved real news only.

## အသုံးပြုပုံ / Using the News Admin

1. Open News Admin. Sign in with your own authorised email and password (GitHub account not needed).
2. Enter the date, category, Myanmar title and news text. Add English text if available. Add an approved public photo or link if needed. Only JPEG, PNG, WebP (up to 2 MB); the admin page re-encodes photos as JPEG at up to 1600px to omit original image metadata; do not upload images using raw API calls. Images uploaded here are immediately publicly addressable, so do not upload drafts or private photos.
3. Tick the explicit public-release confirmation and press Publish post. The public home page reads the approved feed automatically. No DNS change or GitHub commit is needed for each new post.
4. Existing posts can be edited and unpublished. Hiding a post does not delete old image URLs or copies others have saved. Contact the owner for public image removal when necessary.
5. In Account settings, enter your current password and new email and/or new password. Email changes need confirmation. Sign out when finished; tokens are held in memory, not saved in browser storage.
6. The owner controls which accounts may publish; the audit table records publication operations privately. Never grant ordinary editors access to the provider dashboard or private office.

## Deployment status
The owner configured the dedicated managed project on 29 December 2026. Live API checks confirmed the public feed, anon write/RPC denial, private schema denial, disabled signups and email confirmation. The owner still needs to test actual admin sign-in and approved publication. No default passwords, dummy logins or local-only fake publishing.

## Security and privacy
- Supabase Auth is the password authority; the frontend never stores a permanent credential. User sessions expire. Backend RLS applies independently of the UI.
- Non-admin accounts can only read approved published posts; they cannot publish, update, upload or grant permissions. No anonymous writes. No public membership or admin records.
- Public comments and registration are intentionally not provided.
- For production, configure secure email delivery, MFA where appropriate, rate limits and provider alerts, backups and a responsible account owner. The free tier is suitable for testing but may pause; set operational expectations before relying on it.

## Public site categories
The updated site offers 20 bilingual categories. Owners of an existing database must apply [categories-migration.sql](supabase/categories-migration.sql) in SQL Editor before publishing any of the newly added categories. This changes only the category constraint and does not delete existing posts. Selecting Official / important statement or Emergency announcement places the approved item in the homepage notice board.
