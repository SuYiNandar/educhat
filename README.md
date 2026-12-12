# EduChat — Full-stack AI University Support Assistant

**Developer:** Su Yi Nandar  
**Project type:** Individual Project  
**Personal repository:** [SuYiNandar/educhat](https://github.com/SuYiNandar/educhat) — planned initial visibility: Private

EduChat is an individual full-stack AI portfolio project maintained by Su Yi Nandar. It brings together a Next.js 16 / React 19 / TypeScript interface, Supabase authentication, PostgreSQL and Realtime, and Gemini explanations grounded in teacher information or a selected multilingual campus FAQ. It demonstrates end-to-end application development, secure data access and verified conversation persistence.

Students browse subjects, ask a subject assistant, reopen saved conversations and message their teachers. Teachers maintain their subjects and information and reply to students. The guided Campus Assistant lets students select a FAQ and read its stored English, Thai or Myanmar answer; optional Gemini explanations stay within that selected FAQ and save the source reference with the conversation. A missing fact is declined rather than presented as verified university information.

## Current completion status

Development is complete and frozen. Campus has 22 declared acceptance gates passed. The exact approved live campus migration committed once on 12 December 2026: 81 database postflight checks, 20 real-backend workflow smoke checks and 17 final preservation checks passed. All pre-existing application data and 351 knowledge records/hashes are unchanged. Campus was enabled only in a temporary compatible localhost build for verification; that process is stopped and default/production flags remain off. Production release still requires a confirmed URL and verified Resend sender, approved Auth settings, GitHub/deployment approvals and delivered-email/hosted HTTPS smoke tests. Do not describe EduChat as released until those checks pass.

Use the existing [implementation plan](docs/KB1_IMPLEMENTATION_PLAN.md), [consolidated acceptance record](docs/KB2_VERIFICATION.json) and [authentication evidence](docs/PHASE1B_LOGIN_VERIFICATION.json). Historical failures and limitations remain recorded.

Automatic KB-2 retrieval remains deferred. Its frozen sources and rejected candidates live under `tests/fixtures/knowledge/`, with historical evaluation evidence retained in `docs/`. Production uses only the authenticated FAQ repository and guided selection; it imports no automatic ranker. The historical evaluation runners load the archived sources and retain their original hash guards.

## Provenance and third-party attribution

EduChat was independently redeveloped by Su Yi Nandar from an earlier university group project at [pyaeyt/ai-chat-bot-2-](https://github.com/pyaeyt/ai-chat-bot-2-). The new implementation includes the guided multilingual Campus Assistant, selected-FAQ Gemini grounding, source snapshots and atomic persistence, production authentication application flows, and substantial interface and security work. This individual portfolio release does not claim sole authorship of every inherited line.

Original group code still remains: the Gemini key helper and database migrations001–002 are unchanged, and portions of the shared types, utilities, Supabase wrappers and conversation code are retained. The inherited history credits `pyaeyt-eng` and `snavohburmaa`; their commits and credits are preserved and are not reassigned to Su Yi Nandar. No project-level license was found in that history. Permission or another confirmed ownership basis for republishing the retained group code is still required before uploading or deploying this personal release. Attribution alone does not establish that permission; no license for the group's application code has been invented here.

The initial scaffold used `create-next-app` from Next.js. Its MIT notice is retained in [nextjs-MIT.txt](public/third-party/nextjs-MIT.txt). Geist and Geist Mono are by the Geist Project Authors; their SIL Open Font License 1.1 notice is retained in [geist-OFL.txt](public/third-party/geist-OFL.txt).

Next.js, React, Supabase, Tailwind CSS, react-markdown and remark-gfm retain their respective MIT licenses. The Google Gen AI SDK, TypeScript and PGlite retain Apache-2.0 licenses. Transitive dependencies have additional terms, including Sharp/libvips' LGPL and Lightning CSS's MPL; their original package notices and the license metadata in `package-lock.json` remain intact. These dependency licenses do not relicense the inherited application or university FAQ content. The stored knowledge records are retained as supplied, without a claim of exclusive authorship or independently verified current university policy.

## Run locally

Use Node.js 24.x and npm (the tested runtime; also pinned for Vercel). Copy `.env.example` to `.env.local`, replace the placeholder keys privately and keep both campus flags false until the schema has been approved and verified.

```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:3000`, matching the example and local Supabase Site URL. Keep the browser origin, `SITE_URL` and Auth Site URL aligned so session cookies stay on the same host. For a local production build:

```bash
npm run build
npm run start
```

The existing Supabase target is `student-support-assistant` (`botfwrnpemrhopjjqcjn`). Its current inspected state is authoritative: **do not run a blanket database push, replay migration005 or invent a migration-history success receipt**. For a separate empty test project, the corrected fresh schema path is 001–004; 005 is a guarded upgrade for earlier installations. Never run setup scripts against a populated project as a reset. The prepared campus transaction is separately approved for the existing target; its target/hash guards must be reviewed for any different project.

For local Supabase development, `supabase/config.toml` enables confirmation and uses the two local email templates. It configures the local stack only; do not push these settings to the hosted project. No custom SMTP provider is needed for a local mail-capture stack. The current isolated browser tests use synthetic Auth responses and do not prove actual email delivery.

## Configuration

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Actual application origin, required for production callbacks. Use the confirmed HTTPS Vercel URL or custom domain; no path/query. Local development may use `http://localhost:3000`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Exact approved Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon or publishable key; used in browser and SSR clients. |
| `SUPABASE_SECRET_KEY` | Server-only database secret; legacy `SUPABASE_SERVICE_ROLE_KEY` is a fallback. |
| `GEMINI_API_KEY` | Server-only Gemini key; numbered `GEMINI_API_KEYS1` through32 take precedence when configured. Optional model settings are `GEMINI_MODEL` and `GEMINI_MODEL_FALLBACKS`. |
| `CAMPUS_SCHEMA_READY` | Default false. Enable schema-dependent campus readers only after migration/postflight and authorized integration verification. |
| `CAMPUS_ASSISTANT_ENABLED` | Default false. Additional gate for campus session creation and generation. |

Never expose server keys through `NEXT_PUBLIC_`, source control, logs, screenshots or documentation. Resend's API key belongs in **Supabase SMTP settings**, not the Vercel browser bundle. `.env.example` contains placeholders; private `.env*` files remain ignored.

Run `npm run check:production` with the intended production environment loaded. It validates the canonical URL, target project, required key presence, public-secret mistakes and campus flag consistency without printing credentials. It does not authenticate keys, approve settings or prove SMTP delivery.

## Production authentication: Vercel + Resend

The user selected Vercel and Resend. `https://educhat.vercel.app` is only a proposed URL; availability and ownership have not been confirmed. `noreply@<verified-domain>` is also a placeholder. Do not configure either as a verified production value yet.

After confirming the actual URL and sender domain, request approval for this exact hosted configuration on the existing Supabase project:

- Site URL: the confirmed HTTPS origin, matching Vercel `SITE_URL`.
- Exact redirect allowlist: `<SITE_URL>/auth/callback` and `<SITE_URL>/auth/callback?next=/update-password`. Do not use broad production wildcard redirects. Local callback variants belong only in deliberate development settings.
- Email confirmation enabled (`mailer_autoconfirm=false`); student signup remains public and teacher role assignment remains protected.
- Resend SMTP: `smtp.resend.com`, port 465, username `resend`, private Resend API key as the password, sender name `EduChat`, sender address on the verified domain. Disable email link tracking. Keep rate limits enabled; use a 60-second minimum email resend interval.
- Confirmation template: [confirmation.html](supabase/templates/confirmation.html). Recovery template: [recovery.html](supabase/templates/recovery.html). Both use Supabase's `SiteURL`/one-time `TokenHash` variables and fixed callback types; no proposed hostname is hardcoded.

Implemented routes are `/register`, `/login`, `/resend-confirmation`, `/forgot-password`, `/auth/callback`, `/auth/error` and `/update-password`. The callback accepts supported one-time email/recovery tokens and legacy PKCE codes, verifies the user, removes tokens from the redirect destination and restricts navigation to trusted role pages or the fixed password route. `SITE_URL` controls the production redirect origin. A reset page requires server-verified identity; the form rechecks the account before updating the password and requests global sign-out after success. It reports sign-out failure separately from a successful password update.

Before enabling production signup, test delivered confirmation, resend, expired/reused links, unknown-address privacy, rate limits, recovery, old/new-password login, logout and protected routes with controlled recipient accounts. Hosted SMTP/Auth changes and sending test messages require explicit approval. App implementation does not authorize changing live settings. See [Supabase password flows](https://supabase.com/docs/guides/auth/passwords), [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) and [email templates](https://supabase.com/docs/guides/auth/auth-email-templates).

## Essential validation

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

The fresh regression suite includes callback/redirect/configuration checks. `node tests/auth-release-browser.mjs` exercises actual forms and the callback handler with synthetic Auth responses in sandboxed Chrome. Campus integration evidence is already recorded: 25 PG17 checks, 13 exact-handler checks, 17 browser checks and 15 provider cases. Do not rerun unchanged integrations without a relevant change or unresolved failure. The optional local harness requires the temporary PG17/Playwright runtimes documented in the existing plan; these are not production dependencies.

`npm run test:http` checks anonymous production routes/API denials against `TEST_BASE_URL` (default `http://127.0.0.1:3101`). Test helpers that use acceptance credentials must only run in their intended authorized environment; broad destructive or account-provisioning scripts are not part of the release command sequence.

## Release on Vercel

1. Retain the verified backup and approved [campus migration](docs/CAMPUS_MVP_MIGRATION.sql) execution receipt in the existing plan/report. That exact transaction has already committed once on `botfwrnpemrhopjjqcjn`; **do not replay it**. Additional live SQL, Auth configuration, deployment, commit and push require their own explicit authorization.
2. Review the actual working-tree diff and exclude secrets, backups and private test fixtures before requesting commit/push approval. Do not use `git add -A` on this working tree.
3. After deployment approval, import the approved repository into Vercel using the Next.js preset, `npm ci`, `npm run build`, and the pinned Node.js 24.x runtime. See [Vercel runtime configuration](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions). Set the public variables at build time and the server variables privately. Keep both campus flags false. Confirm the assigned HTTPS URL before setting `SITE_URL` and Supabase redirect settings. Do not assume the proposed project name is available.
4. Verify existing subject/messaging/auth routes on the deployed compatible application. The campus schema migration and database postflight are complete; retain their receipt and reuse the recorded evidence. Do not rerun the migration. Keep campus disabled until the approved hosted release checks pass.
5. Apply only the separately approved Auth/SMTP/template values. Verify delivered confirmation and recovery mail, then controlled authenticated campus creation, grounding, source privacy, replay, paging and saved reopening on hosted Supabase. Local mocks do not replace this acceptance.
6. Enable campus only after migration/postflight/hosted acceptance succeeds and enablement is authorized. Verify student/teacher role boundaries, subject contracts and logout on the deployed URL. Record the observed result in the existing reports.

Operational rollback disables campus generation and retains compatible readers, all saved conversations, sources and usage. Do not drop campus data, restore the subject-only NOT NULL constraint or restore an old backup over newer student activity. Follow the tested rollback in the existing plan. Deployment rollback must retain a schema-compatible application.

The project intentionally excludes an admin portal, automatic retrieval optimization and advanced RAG. The original 351 knowledge records and historical failed retrieval acceptance remain unchanged.
