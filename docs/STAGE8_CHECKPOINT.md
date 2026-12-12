# Stage 8 — Landing and authentication UI checkpoint

5 December 2026, Asia/Bangkok. **Implementation and verification complete; stop for review.** Final production build: `EslN3IxzxPOkIXFZ0KgOE`. Stage 7 and Stage 6.1 passing evidence was checked before implementation. No Stage 9, campus Knowledge Base integration or administration work begun.

## Implemented public experience

The landing page now uses the established EduChat identity, semantic light/dark surfaces, restrained indigo actions, responsive navigation and functional Get Started/Sign In links. It explains subject AI, saved conversations, teacher-provided information, direct teacher messaging, English/Thai/Myanmar text and the existing subject-selection workflow. The HTML/CSS product preview is explicitly illustrative, with no invented university facts or live-data claims. The footer contains supported links only.

Copy now states that answers depend on the selected subject's teacher-provided information and can be incomplete. The former accuracy/up-to-date guarantees and “Teacher Knowledge Base” marketing label are removed. There are no fabricated testimonials, endorsements, usage/performance metrics, response-time promises, campus-wide answers, voice/upload/notification claims or unsupported navigation.

Login and student registration share the public frame and a responsive authentication layout. Each has one meaningful main h1, associated labels/IDs/names, original autocomplete semantics, visible focus, named Show/Hide password controls, inline validation, safe form-level alerts and a single pending status. Required input/email validation remains presentational; registration retains the existing six-character form minimum, while login does not acquire a new minimum or complexity rule. Full-name required validation recognizes whitespace-only input; valid payload values are not otherwise normalized.

In-flight fields/actions are disabled, password presentation is masked while pending, and synchronous guards prevent duplicate SDK requests. Errors preserve entered values for deliberate retry. Forms declare POST as their native fallback to avoid credential-bearing GET URLs; the supported flow still requires JavaScript and uses the existing SDK, without a new backend fallback endpoint.

## Authentication and security boundaries

The existing signInWithPassword/signUp methods, profile role query, role-based destinations, student-only signup metadata and origin-based `/auth/callback` redirect remain. Registration still handles both an existing automatic session and the no-session confirmation response. The latter was verified through a controlled fixture, not real mail delivery. No public teacher selection, social login, password recovery, resend flow or new authentication provider was added.

The shared generic Auth error mapper, server proxy, callback handler, Supabase clients, server authorization, RLS, API handlers, rate limits and migration files match the baseline. Invalid credentials remain generic; existing account/provider diagnostics are not displayed. Rate limits use the existing wait-and-retry message without invented countdowns or automatic retries. Missing authentication still redirects to login, including the unchanged callback path without a code. Natural expiry/refresh rotation and live email-link journeys were not newly certified.

Appearance uses the existing enumerated `educhat-theme` cookie and ThemeToggle. PublicTheme reads the cookie with the installed Next async cookies API, making the landing route request-rendered for its initial preference. CSS resolves System appearance before hydration. A public-only external-store subscription keeps client/history restoration consistent with that cookie; no new Auth storage, inline startup script or hydration-warning suppression is used. Dashboard appearance code is unchanged. Cookies, passwords, tokens and provider payloads are not serialized into the public theme state.

## Confirmed finding and harness corrections

**Confirmed public theme defect, fixed:** an actual client-navigation test changed the cookie to Light, visited Home, then used browser Back. The restored login component still showed Dark. STAGE8_THEME_BROWSER_DIAGNOSTIC.json records only page paths and appearance enum values, including that mismatch. PublicFrame now observes the current cookie through useSyncExternalStore on appearance/history/pageshow/focus events instead of retaining an independent initial state. Client links, Home, Back, reload and System-media checks pass without hydration errors.

**History harness assumption, corrected:** a read-only query found the retained Stage 4 fixture at position 21 among 29 authorized sessions, beyond the 20-item first page. The broad harness previously waited for it without pagination. It now uses the real bounded Load more conversations control, up to five additional pages. No history queries, pagination size, data or application behavior changed. The initial interrupted run, including its subsequent failed/blocked entries, remains in STAGE8_ROUTES_BROWSER_INITIAL.json; attribution is not invented for each later interrupted check. The complete corrected run passes.

**Auth harness selector, corrected:** an unscoped `getByRole('alert')` matched the real form error and Next's independent shadow-DOM route announcer. The fixture assertion now targets the form alert. Safe structure metadata identifies both elements; neither announcement was suppressed. STAGE8_PUBLIC_BROWSER_SCOPE_INITIAL.json preserves that failed attempt. Initial theme and route results were not relabeled as passes.

The historical December 4 signup/recovery failures remain confirmed Supabase email-rate restrictions, not a newly established EduChat frontend defect. Exact configuration at those historical times remains unverified. No SMTP, confirmation, provider or production setting was changed to pass testing. PRODUCTION_AUTH_WORK_PACKAGE.md remains separate and unimplemented.

## Final verification

| Final suite | Passed | Failed | Blocked | Skipped | Unverified |
|---|---:|---:|---:|---:|---:|
| Public/Auth browser acceptance | 54 | 0 | 0 | 0 | 0 |
| Actual client-link / Back / theme regression | 3 | 0 | 0 | 0 | 0 |
| All 13 routes / accepted shell | 191 | 0 | 0 | 1 | 1 |
| Visible-browser actual AI layout aggregate | 1 | 0 | 0 | 0 | 0 |
| Actual student–teacher Realtime messaging | 10 | 0 | 0 | 0 | 0 |
| Accepted AI Markdown/table/code/title browser suite | 42 | 0 | 0 | 0 | 0 |
| Regression suite | 69 | 0 | 0 | 0 | 0 |
| Full authenticated API acceptance | 30 | 0 | 0 | 4 | 0 |

**301 final-build browser assertions passed**, with overlapping checks rather than unique journeys. ESLint has zero warnings; TypeScript, production Webpack build and dependency security audit (zero vulnerabilities) pass. Five new regression tests cover existing input rules, generic provider/account errors and password-control semantics. SQL security/migration regressions run in disposable local PGlite, not live Supabase.

The public suite covers both themes at 320/390/768/1024/1440px, one h1, field associations/autocomplete, visible keyboard focus, reveal/mask, pending locks, duplicate submits, invalid input, generic errors and explicit recovery. Six signup and six login-error requests in the final fixture run were intercepted. **Zero live registrations were forwarded.** A deliberately incorrect credential attempt against a dedicated account received the generic error. All four configured student/teacher accounts then passed real login, role redirect, reload persistence, wrong-role redirect, logout, protected-route denial and dark-theme transfer in both directions. Configured passwords were never captured or printed.

The 13-route sweep records 185 route measurements; 30 additional public/theme/width measurements pass. All show **0px unintended horizontal document/container overflow**. Light, Dark, System, reduced motion, sidebar preference, drawers, teacher ownership and keyboard/modal behavior remain protected. Normal route diagnostics contain no unexpected page/console/network errors. Full-page public screenshots show intentional normal content scrolling; that is not a defect or an AI screenshot-stitching workaround.

Rendered public text: 562 sampled pairs, minimum **5.97:1**. This includes ordinary healthy text, not a claim to certify every state or hardware combination. Control token/outline tests also remain passing. The named theme menu fits320px while open and restores keyboard focus after Escape. Registration field/visibility tests use noncredential fixtures, and all normal login/register screenshots have empty fields.

Visible Chrome verifies 15 AI layout states, including a real persisted provider response and reopening the existing session. Exactly one application shell, conversation header and composer remain visible; no nested sidebar or unintended horizontal/vertical document overflow. AI captures use settled viewport images, not full-page stitching. Messaging tests verify real received Realtime frames, bidirectional persistence, previews/unread counts, recipient read clearing, offline catch-up, lost acknowledgment, stable-ID retries and cross-account isolation. Forty-two browser assertions preserve readable internally scrolling Markdown tables, semantic markup, safe links/code and full-title access.

API acceptance ran alone after browser global-signout workflows. It verifies real Auth/roles, subject ownership/management, Gemini grounding, atomic paired messages, replay/collision protection, application-minute 429 behavior and knowledge preservation. Its generic standalone “browser acceptance pending” label is interpreted alongside the separately completed browser reports. Application-ledger rate tests do not deliberately exhaust Auth/email/provider quotas.

## Preservation and artifacts

Fresh read-only before/after checks preserve all **351 original records**, IDs, relationships and multilingual content. API acceptance independently checks those hashes around its approved synthetic writes:

| Table | Count | Original/current hash |
|---|---:|---|
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

Only the landing page, Auth layout, LoginForm and RegisterForm were modified among existing application files. Five new public/Auth presentation modules were added. All student, teacher, history, AI, messaging, shared primitives, global CSS, Auth mapper, proxy/callback, server API, Supabase clients, migrations and dependency manifest bytes match the start baseline. One existing browser harness was corrected; no fixtures were deleted to make the old assumption pass. No unrelated accounts or passwords were reset. Approved synthetic application records/explicit AI verification turns remain retained; no live records were deleted.

STAGE8_VERIFICATION.json contains structured outcomes; STAGE8_CHANGED_FILES.json contains the complete stage-relative inventory/hashes; STAGE8_LOCAL_CHECKS.json and logs/stage8/ contain actual command evidence. screenshots/stage8/index.html contains 30 before and 30 after public views, masked controlled Auth states and current AI regression views. Before dark-preference captures honestly show the former public light UI. All images are unedited native-resolution captures; the gallery alone scales previews. Historical Phase1B and Stage4 knowledge reports were restored after helper reuse, with dedicated Stage8 outputs saved. Secret/password values were privately checked against built client chunks, with no match.

## Remaining limitations and rollback

**Skipped:** live public signup/email delivery, successful destructive live submissions, exhausting 100 daily application requests, and visual form testing inside the API-only harness (covered separately above). **Unverified:** production SMTP/verification/recovery and delivered email; live automatic-session signup; natural token expiry/rotation beyond existing coverage; physical mobile keyboard/safe-area hardware; assistive hardware; Firefox/Safari; broad native-speaker linguistic review; and the exact historical Stage 6 AI raster trigger. The supported SDK UI requires JavaScript. This is targeted development acceptance, not full WCAG or production-auth certification. No confirmed reproducible defect remains unresolved in the implemented scope.

Rollback: archive the checkpoint and current evidence. Restore the four changed existing application files, the corrected existing harness and the three updated design/audit/plan documents from their SHA256-verified paths in STAGE8_ROLLBACK_MANIFEST.json. Archive the five newly created presentation modules and the new Stage8 tests outside source/test roots when reverting this slice. Rebuild, restart locally and run accepted Auth/role/teacher/AI/messaging checks. Do not Git-reset unrelated accepted work, reset the database, rerun migrations, alter Auth settings, rewrite history or delete retained test records. No database rollback or dependency install is required. No commit/push performed. Stop for review before any Stage 9 or separate production-auth/Knowledge Base work.
