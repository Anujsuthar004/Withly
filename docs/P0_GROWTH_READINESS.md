# MMR growth readiness • 20 December 2026

- [x] A. Audit at d4bddae. Baseline 23 unit tests, lint and types passed. The build produced routes but Next flagged the installed version. No hosted credentials supplied.
- [x] B–D. Reuse existing /explore/requests/[id] and private request review. Replace generic landing prompt and fixed /profile confirmation. Preserve private area and time fields.
- [x] E. Optional account-linked demand, withdrawal and admin summaries.
- [x] F. Acquisition and lifecycle measurement.
- [x] G–H. Local Regression evidence, rollout and decision.
- [ ] Hosted acceptance and approval for production changes.

## Verdict • NO-GO for public distribution

Ready for isolated staging. No deployment, production database write or live member activity was performed. The goal of 100 genuine adults and ten mutually completed meetings remains a pilot target. The change introduces no paid service.

| Journey | Baseline | Branch | Verification |
|---|---|---|---|
| Empty landing | Message only | Host and Register interest, separate error and loading states | Local empty-response fixture, 390 and 1440 px |
| Discovery | Landing previews lacked actions | Public details and join CTA for real open plans only | Anonymous local fixture and disabled example checks |
| Auth | Generic sign-in, signup confirmation to profile | CTA defaults to registration. Explicit sign-in remains available. Only new request, UUID request and interest paths can become acquisition callbacks | URL unit tests, browser signup selection. Hosted email pending |
| Join | Existing DB upsert could reopen an old reply | Session-specific review, explicit user action, self/duplicate/stale checks | Local database and browser route tests |
| Sharing | Existing detail URL | Noindex, canonical, lane-specific metadata, existing branded image, native share or copy | Metadata fixture only. Native share sheets, clipboard and social caches need device testing |
| Demand | No dedicated waitlist | One verified-account preference with free-form town, days, activity and time. Account management, export, removal and grouped admin summary | Local RLS and form tests. No automatic alert delivery |
| Measurement | Vercel Analytics | Existing analytics plus first-party UI logs, signup attribution, retention flag and read-only SQL | Unit tests and SQL execution. Production ingestion and accuracy pending |

The existing signup collects name, adult terms and email confirmation. There is no separate mandatory profile wizard in this checkout. No auto-join. A second device without the original PKCE verifier must sign in again. Anonymous venue, area, time and identity remain withheld per existing RPC contract. Duration is not a separate schema field. Public title, description and tags remain user-authored. Review moderation for accidental personal details. No user text is added to share metadata.

## Local evidence

- Node 24, clean npm install. Next 16.4.3 baseline flagged by build. Updated to 16.4.5 and refreshed semver. npm audit --omit=dev reported zero findings at test time.
- npm run lint and npm run typecheck passed. npm run test:unit passed 26/26. Next production compilation passed using the isolated preview configuration.
- Playwright 110/110 passed locally with three workers. Used Chromium 143 headless from a temporary QA installation because the normal Playwright binary download was blocked. Existing automated accessibility checks expanded to /interest. Growth layouts checked at 320, 375, 390, 430, 768, 1280 and 1440 px. Initial 101/102 run exposed a stale test expecting example participation. The revised test asserts disabled examples and registration from Host.
- Separate next start with a local HTTP stub exercised empty and populated public responses, social title privacy and request destination. No hosted data. Reviewed screenshot samples for interest, signup and empty state. QA archive contains 10 images. Reproduce the eight route captures with tests/growth.spec.ts. Empty screenshots require a locally configured empty feed without development samples.
- Disposable PostgreSQL 19 via temporary embedded binaries and node-postgres, no psql executable. Ran tests/database/bootstrap.sql, sorted migrations, security.sql, session-safety.sql and growth.sql, then scripts/growth-report.sql and scripts/rollback-growth.sql. All passed. Fixtures roll back. Includes two-member create, request, accept, chat message, check-in and mutual completion plus privacy, blocking, reporting, rejection, notification row, stale decision, expiry function, demand and return flag. Does not prove cron scheduling or delivery.
- Physical devices, Safari, screen-reader navigation, independent email, real chat delivery, external unfurls and comparative field performance remain unverified. No claim of exhaustive link or accessibility coverage.

## Measurement dictionary

Use scripts/growth-report.sql privately as database owner. Enter internal UUID exclusions locally. Admin and example.test accounts are excluded from the member cohort. Snapshot results before the pilot and use comparable windows. The area query shows raw operational counts across accounts and maps only listed exact labels. Review internal supply separately. No automatic matching by locality.

- UI signals in app_event_logs under growth.ui are deduplicated in tab storage per event, scoped by session for views, joins and shares. landing_view counts homepage arrivals, empty_state_view an empty response, session_view a public plan page, host_cta_clicked and join_cta_clicked acquisition clicks, signup_started display-name editing, session_creation_started and interest_started form arrivals, session_shared share completion or successful copy. They are best effort and can include staff or automation. A copied URL does not establish delivery. DNT and unavailable storage reduce coverage.
- Example approved URL https://withly.in/?utm_source=instagram&utm_medium=organic_social&utm_campaign=mmr01&utm_content=host_a&utm_term=work . The first recognised campaign in a tab survives signup in auth metadata. Only allowlisted codes from lib/growth.ts are accepted. Treat user metadata as self-reported. Never use it for access control. No GA4 dependency added.
- SQL-derived signup_completed counts created accounts. email_confirmed counts verified accounts and proxies onboarding_completed. session_created counts retained plans, join_requested counts distinct reply rows, join_accepted accepted rows, first_message_sent one human message per plan, interest_registered active preferences. These are state counts, not an append-only history. Withdrawals and deletions change totals.
- session_completed requires both outcomes completed. repeat_session_completed counts subsequent such meetings between the same unordered pair. day7_return records one authenticated workspace visit 168–192 hours after confirmation. Only evaluate cohorts observed from launch and old enough for the full interval.
- Visitor conversion estimate = confirmed accounts / comparable unique visitors from Vercel. Include public preview entrances. Tab counts are not unique people. Activation = confirmed_attended / email_confirmed. Acceptance = join_accepted / join_requested. Completion = session_completed / join_accepted. Retention = day7_return / day7_eligible. Repeat = repeat_session_completed / session_completed. Compare attended/source with confirmed/source. Report zero denominators as unavailable. Inspect unmatched demand in admin and the coarse area report. Do not infer locality from private addresses.

## Release sequence

1. Use separate staging Supabase, a fresh backup and docs/DEPLOY_ENV_CHECKLIST.md. No new secrets. Required existing settings are APP_ENV, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, NEXT_PUBLIC_SUPPORT_EMAIL and CRON_SECRET. Existing optional push settings remain unchanged. UI writes require explicit APP_ENV=production and server credentials. Test those only against isolated staging resources using that configuration. Review retention for growth.ui logs and privacy wording before launch.
2. Review and apply 20261220090000_growth.sql then 20261220100000_retention.sql transactionally to staging before app rollout. Test RLS, export and withdrawal. Confirm the correct site origin, Supabase callback allowlist and email templates preserve the encoded next query. Keep exact allowed origins. Use npm ci, npm run build and the existing Vercel deployment process.
3. Follow docs/TWO_BROWSER_ACCEPTANCE.md with two authorised staging adults and independent inboxes. Confirm fresh host signup, copied link, same-device and cross-device confirmation, explicit request, acceptance, chat in both directions, rejection, withdrawal, completion and scheduled expiry. Check logout, password reset, report/block, Turnstile, export, no duplicate events on refresh and actual social previews. Remove only test records. Confirm a separate recovery key copy and recent restore per docs/BACKUP_RECOVERY.md without sharing the key.
4. Obtain approval before main, production migration or deployment. Repeat read-only checks after release. For rollback first restore compatible application code. Keep additive tables intact unless removal is approved and backed up. scripts/rollback-growth.sql deletes preference and return data and the new guards. Old campaign metadata and log entries remain subject to retention controls. Avoid reverting the dependency patch.

## Changed files relative to d4bddae

- app/(app)/admin/page.tsx
- app/(app)/interest/form.tsx
- app/(app)/interest/interest.module.css
- app/(app)/interest/page.tsx
- app/(app)/requests/[id]/page.tsx
- app/(public)/explore/page.tsx
- app/(public)/explore/requests/[id]/page.tsx
- app/api/account/export/route.ts
- app/api/auth/sign-up/route.ts
- app/api/growth/route.ts
- app/auth/callback/route.ts
- app/landing.module.css
- app/layout.tsx
- app/legal/privacy/page.tsx
- app/loading.tsx
- app/page.tsx
- app/workspace/actions.ts
- components/app/pages/account-page.tsx
- components/app/pages/request-detail-page.tsx
- components/auth-panel.tsx
- components/growth.tsx
- components/request-composer.tsx
- components/share-plan.tsx
- docs/P0_GROWTH_READINESS.md
- lib/auth-redirect.ts
- lib/growth.ts
- lib/intent.ts
- lib/validators.ts
- package-lock.json
- package.json
- proxy.ts
- scripts/growth-report.sql
- scripts/rollback-growth.sql
- scripts/test-database.sh
- supabase/migrations/20261220090000_growth.sql
- supabase/migrations/20261220100000_retention.sql
- tests/accessibility-audit.spec.ts
- tests/database/growth.sql
- tests/database/security.sql
- tests/growth.spec.ts
- tests/polish.spec.ts
- tests/unit/growth.test.mjs
