# Release Checklist — Private Beta

## Pre-deploy

- [ ] Run `npm ci`, `npm run check` and `npm run build` with Node 24. Confirm the build lists Proxy (Middleware).
- [ ] No secrets / real tester emails in diff
- [ ] Migrations `0001`–`0022` reviewed
- [ ] `APP_VERSION` aligned with `package.json` (`0.11.0-beta.1`)

## Supabase — migrations

On a fresh database, apply files in numeric order, committing each file separately. On an existing project, compare the migration ledger and actual schema first. Preserve a recoverable backup of the database and Storage before changes. Never replay historical migrations against an existing project to make the ledger match.

Run `bash scripts/rehearse-database.sh` as a non-root user with PostgreSQL 17 binaries, pgcrypto and OpenSSL installed. The script creates a disposable cluster on loopback port 56383. It uses minimal Auth and Storage tables and synthetic accounts. It checks migrations, SQL verification suites and the two-parent lifecycle in `supabase/tests/family-lifecycle.sql`. Hosted Auth, realtime delivery, Storage uploads and signed downloads need separate integration tests.

| Order | File |
|-------|------|
| 1–9 | Existing (`0001` … `0009`) |
| 10 | `0010_closed_beta_access.sql` |
| 11–14 | Circle prompt scope, assignment and feedback |
| 15–18 | Moments and processing. For a partial 0016 installation follow `supabase/ops/MOMENTS_ROLLOUT.md`. Commit 0017 before 0018. |
| 19–20 | Soft deletion and access policies |
| 21–22 | Family groups, invites and invite helper fix |

Run the verification scripts for 0018, 0020, 0021 and 0022 under `supabase/ops`. Investigate any failed check before enabling the relevant feature.

### Verification SQL (after 0010)

```sql
-- Columns + enum
select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'beta_testers'
  and column_name in ('email_normalized', 'status', 'activated_at', 'revoked_at');

-- Functions
select proname from pg_proc
where proname in (
  'is_beta_email_allowed',
  'hook_before_user_created_beta_allowlist',
  'normalize_beta_email'
);

-- Boolean check (should be false for unknown)
select public.is_beta_email_allowed('nobody@example.invalid');
```

### Rollback considerations

- Keep signup restricted during recovery. If the hook fails, pause signups until the issue is resolved.
- Reverting `0010` schema changes requires a dedicated down-migration — prefer hotfix forward.

## Supabase — Auth hook (manual)

1. Dashboard → **Authentication → Hooks**
2. Enable **Before User Created**
3. Type: Postgres
4. Function: `public.hook_before_user_created_beta_allowlist`
5. Save
6. Test:
   - Invited email → signup succeeds
   - Unknown email → rejected with private-beta message
7. Check that a non-invited address is rejected by hosted Auth, independently of the app form.

**Do not claim the hook is active merely because the migration ran.**

## Supabase — seed testers

- [ ] Copy `supabase/seed-beta-testers.template.sql`
- [ ] Fill ~10 emails locally (gitignored `seed-beta-testers.local.sql`)
- [ ] Run in SQL Editor
- [ ] Run audit query for Auth users missing from allowlist
- [ ] Seed approved QA accounts only

## Vercel env

- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `NEXT_PUBLIC_SITE_URL` (production canonical URL)
- [ ] Auth redirect URLs include production + preview
- [ ] Service role **not** in client env
- [ ] Preview points only to isolated test data before any writes. Check the associated server key too.
- [ ] Confirm simulated Atlas lights are disabled for real use. The count setting is `NEXT_PUBLIC_ATLAS_SYNTHETIC_PREVIEW_COUNT`.
- [ ] Keep Moments, Family and placeholder Calm audio off until their respective acceptance checks pass.

## Post-deploy smoke

- [ ] Invited signup
- [ ] Uninvited rejected
- [ ] Case-insensitive invited email
- [ ] Password reset + email confirm redirects
- [ ] Existing tester login
- [ ] Full `docs/BETA_TEST_CHECKLIST.md`

## Rollback

1. Promote previous Vercel deployment.
2. Keep the invite restriction in place and pause signups if enforcement is uncertain.
3. DB: hotfix via new migration.

## Version

Private beta: `0.11.0-beta.1`
