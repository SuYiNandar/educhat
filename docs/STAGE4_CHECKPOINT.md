# Stage 4 — Student Experience checkpoint

**Latest Stage 4.1 status (4 December 2026): development remediation PASS, ready for acceptance review. Historical Auth email-rate-limit cause is confirmed; production email delivery remains unverified. This supersedes earlier Auth-blocked conclusions below.**
4 December 2026 · **PASS with explicitly unverified items** · Stop for review.

Approved core student experience is implemented. Knowledge Base integration, general campus AI, embeddings, Stage 5 transcript work, teacher content redesign and messaging redesign have not begun. The accepted Stage 3 shell and Stage 1/2 semantic components remain in use. This checkpoint does not mark migration 005 as successful or change the recovery receipt status.

## Implementation

- Student overview now prioritizes subject selection and useful Ask AI actions. The searchable catalogue uses real subject names, descriptions and authorized teacher names. “Available subjects” replaces unsupported enrollment language. Missing descriptions and teacher information have truthful fallbacks.
- Reusable subject cards and catalogue support long English, Thai and Myanmar strings without changing stored content. Search covers name, description and teacher, with NFC normalization for matching only.
- Ask AI still calls the existing subject-based session endpoint. A synchronous pending guard blocks repeated activation before React renders; all Ask actions stay disabled while navigation is pending. Errors are sanitized and allow deliberate recovery.
- Conversation history separates the open-conversation link from management actions. Each item shows real title, subject, latest saved message with author, and stored update time. Empty history, loading, query failure, preview failure and pagination failure are distinct states. Refresh, per-preview retry and load-more retry are functional.
- Shared accessible confirmation replaces native confirm/alert. Cancel/Escape restores focus; pending dismissal is disabled; failed deletion retains the row and dialog; acknowledged success refreshes shell recents. No live destructive submission was made during browser verification.
- Minimal shell integration: add/remove one `educhat:history-changed` listener to the existing refresh path. No unrelated shell refactoring.

## Measured history reads

Before implementation: eight sessions, eight parallel single-row preview requests per load. Four navigations produced 32 preview requests; maximum concurrency was eight. First measured load was 1,834ms.

After implementation: at most 21 metadata rows (20 displayed plus one pagination sentinel), four concurrent preview workers, each requesting only the latest message (`limit(1)`). Four live samples with 11 sessions each produced 11 previews per load, maximum concurrency four, and observed loads of 1,160/1,082/1,089/1,106ms. Different data counts and network timing prevent a causal speedup claim. The N+1 query pattern remains, bounded per page; it is not replaced with an unbounded message fetch or a new database object.

A live read-only cursor test compared ten authorized rows successfully. Cursor validation preserves PostgreSQL microseconds and stable timestamp/UUID ordering. Moving records can reorder between pages; Refresh restarts from the top. Owner filters, RLS and row ownership checks remain enforced before preview reads.

Initial fault-injection runs exposed SDK preview-read retry backoff that delayed explicit failure states. Automatic retry is disabled only for these preview reads; users get per-row retry. Earlier failed reports remain preserved alongside the final passing full run. Paging fault injection and the post-delete test locator were corrected to test the intended states reliably.

## Verification

| Check | Passed | Failed | Blocked | Skipped | Unverified |
|---|---:|---:|---:|---:|---:|
| Full route/shell browser integration | 191 | 0 | 0 | 1 | 1 |
| Student workflow and injected failure states | 16 | 0 | 0 | 1 | 1 |
| Long multilingual history/dialog fixtures | 11 | 0 | 0 | 0 | 0 |
| Live authenticated API acceptance | 30 | 0 | 0 | 4 | — |
| Regression tests | 40 | 0 | 0 | 0 | — |

Counts belong to separate suites and include overlapping assertions; do not interpret them as unique user journeys. ESLint (zero warnings), TypeScript and the production Webpack build passed. Final browser build ID: `YSmxkhjs42-uDOK-bUY0F`. The API suite's visual workflow skip is supplemented by the browser suites, not silently relabeled.

All 13 routes passed at 320, 390, 768, 1024 and 1440px. All ten workspace routes also passed dark-theme sweeps and expanded/collapsed desktop checks. Public/auth pages retain their accepted light appearance. There are 185 main-suite layout measurements, five long-subject measurements and ten long-history measurements: zero horizontal document/container overflow. Message bubbles, composers and send controls remained within tested viewport bounds.

Keyboard tests cover drawer and confirmation trapping, Escape and restoration; form IDs, names, associated labels, accessible button names and duplicate IDs were checked. Sampled rendered token contrast in light/dark themes passed (minimum sampled ratio 5.62:1). These are targeted semantic/contrast checks, not a complete WCAG certification. System-theme behavior, persistence, reduced motion, logout, owner/non-owner behavior, AI persistence, Realtime messaging and A/B data isolation passed. Normal integration reported no unexpected page errors; injected 503 responses in the fault suite are deliberate evidence.

The client-boundary scan passed across 41 static chunks: private server keys and acceptance passwords were compared in memory without printing values. Existing credentials remain in private gitignored configuration.

### Preservation

Fresh read-only before/after checks returned exactly the original records and hashes:

| Table | Records | Original content hash, unchanged |
|---|---:|---|
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

Total **351/351**. All preexisting source files except the two student pages and the two-line shell listener change match the start manifest. Migrations, APIs, auth, security policies, Gemini, teacher pages, messaging, transcript, global tokens and dependency manifests are unchanged relative to Stage 4 start. No live records were deleted. Dedicated acceptance fixtures and newly created subject-bound test sessions are retained.

## Evidence and screenshots

- `STAGE4_VERIFICATION.json`: structured verdict and evidence links.
- `STAGE4_CHANGED_FILES.json`: Stage 4 inventory; existing worktree changes from prior stages are excluded.
- `STAGE4_BROWSER_RESULTS.json`, `STAGE4_STUDENT_RESULTS.json`, `STAGE4_HISTORY_LONG_RESULTS.json`: final browser evidence.
- `STAGE4_API_RESULTS.json`: API evidence; previous Phase 1B report preserved separately.
- `STAGE4_PERFORMANCE_BEFORE.json`, `STAGE4_PERFORMANCE_AFTER.json`, `STAGE4_CURSOR_LIVE_RESULTS.json`.
- `STAGE4_KNOWLEDGE_BEFORE.json`, `STAGE4_KNOWLEDGE_AFTER.json`, `STAGE4_CLIENT_BOUNDARY.json`.
- `screenshots/stage4/index.html`: six before images and 84 latest screenshots with desktop/tablet/mobile, themes and clearly labeled browser-only fixtures. Latest screenshot hashes verified; failed-run historical images remain on disk outside the latest gallery.

## Skipped, unverified and limitations

No outstanding failed or blocked test. Live destructive submissions are intentionally skipped; browser DELETE requests were intercepted, including simulated pending/failure/success states. API skips: public registration/email delivery, visual form workflows (covered separately in browser), daily 100-request exhaustion and destructive subject/session deletion. Physical keyboard resizing, safe areas on actual mobile hardware and screen-reader hardware remain unverified.

The unchanged session-create API has no idempotency token. Duplicate clicks while pending are prevented; an uncertain network acknowledgment can still require checking history before explicitly retrying. No automatic retry or API contract change was introduced. Preview failure can delay a page until its bounded first-attempt reads settle; individual failures remain visibly retryable.

## Rollback

No database rollback is needed or authorized. Do not reset the working tree to Git HEAD, which predates accepted work.

1. Stop the local application and archive the current Stage 4 source/evidence privately.
2. Verify each `.rollback` file against `STAGE4_ROLLBACK_MANIFEST.json` and `STAGE4_START_BASELINE.json`.
3. Copy the three verified rollback files to their `verifiedPreStage4Files` source paths. These byte-identical pre-Stage-4 copies restore only the overview, history and shell hook. New student modules can remain unused; no records need removal.
4. Run ESLint, TypeScript, regression tests and production build; restart and verify authentication, overview/history, navigation and existing security boundaries.

Rollback files use a `.rollback` suffix so they are not TypeScript inputs or application routes. No application files were reverted while preparing them.

## Review gate

Stage 4 stops here. Stage 5, remaining teacher/inbox redesign and Knowledge Base integration require separate authorization. Preserve the known physical-device/assistive-technology and destructive-testing gaps in subsequent stages.


## Targeted pre-acceptance correction — recent conversation metadata

The previous implementation did **not** fix the manual finding. A fresh synthetic Student A workflow reproduced it: one subject-bound session was created, the first message and AI response persisted, but its recent title remained unchanged during an eight-second observation (below the 30-second fallback poll). See `STAGE4_TITLE_SYNC_BEFORE.json`.

Root cause: ChatPage merged saved messages locally but never notified metadata consumers. The persistent shell listened for `educhat:history-changed` only for history management; pathname/focus/timer refresh eventually masked the omission. There is no new server cache or database invalidation requirement. The targeted fix emits the existing event only after an OK response with both persisted message IDs. Mounted history subscribes with cleanup; existing owner/lifetime guards remain intact. Failed responses do not invalidate; successful replay acknowledgments do.

Final targeted browser run: **5 passed, 0 failed** — first message persistence; recent title update without reload; mounted history invalidation; correct saved title/assistant preview; reopen and continue the same session. Exactly one session-creation POST occurred in that final workflow, including its second AI turn. All synthetic sessions from reproduction and test iterations are retained; none were deleted. Two intermediate harness selector failures are preserved separately (wrong link name, then hidden drawer/desktop ambiguity), not counted as final product failures.

Two new executable regression tests cover acknowledged/failed/incomplete persistence responses and mounted-history event cleanup. Full regressions: **42 passed**. ESLint zero warnings, TypeScript and fresh production build passed. The broad 218-check Stage 4 browser evidence belongs to the preceding build and was not rerun for this event-only correction. `STAGE4_VERIFICATION.json.targetedTitleSync` records the current build and scope. Fresh read-only knowledge checks before and after again matched all 351 records and original hashes. No schemas, migrations, auth policies or API contracts changed.

Latest screenshot: `screenshots/stage4/title-sync-latest-1440.png`. Additional source changes are limited to the chat success notification and the history subscription. Their immediate pre-fix rollback copies are in `rollback/stage4-title-sync/` (non-compiling `.rollback` suffix). Restore only these two copies if reverting this follow-up, then rebuild and retest; retain prior accepted Stage 4 changes.

### Remaining manual findings, deferred

- Unnecessary teacher handoff: assess trigger relevance against actual available subject information before changing behavior.
- Repetitive responses: collect reproducible prompts/history and evaluate response quality without weakening persistence or replay guarantees.
- Registration rate-limit behavior: verify generic error and retry guidance safely in a dedicated window; do not exhaust live signup limits here.
- AI chat presentation: defer transcript/presentation changes to separately approved Stage 5.

These are recorded findings, not fixes or newly passed checks. Hardware/assistive technology and destructive-live limitations above remain. Stop for Stage 4 review; no Stage 5 or Knowledge Base integration begun.


## Comprehensive manual-remediation checkpoint — 4 December 2026

See MANUAL_TESTING_ISSUES.md, MANUAL_TESTING_REMEDIATION_REPORT.md and MANUAL_TESTING_VERIFICATION.json. Pending-message rendering, safe same-ID retries, a single response status, grounded handoff decisions and trusted app-capability awareness are fixed and verified. Recent metadata and reopening/continuing existing sessions are reverified.

Final build: p7wcocktqc3XcTRzHzYcD. Route/shell browser 191 passed; pending/retry/signup mapping 5 passed; live AI browser 3 passed; title/resume 5 passed; provider cases 8 passed; regressions 45 passed; API 30 passed with four intentional skips. ESLint, TypeScript and production build pass. All 13 routes at five widths have zero horizontal overflow; five additional long pending-bubble measurements pass. Fresh read-only checks preserve all 351 records and original hashes. No migrations, security policies or API contracts changed.

Overall checkpoint remains blocked on the historical signup rate-limit root cause: Auth logs and SMTP/quota configuration are unavailable. Public settings currently expose mailer_autoconfirm=true; this preexisting configuration was not changed and needs owner review. Title/rename enhancements need separate approval. Campus routing remains deferred. Physical mobile/assistive hardware, broad native-speaker QA, email delivery and destructive submissions remain explicitly unverified/skipped. No Stage 5 or Knowledge Base integration begun; no commit or push. Stop for review.


## Stage 4.1 final closing review — 4 December 2026

**Verdict: PASS for development-remediation acceptance review; not a production-authentication acceptance.** The historical Auth blocker is closed using the user's confirmed dashboard evidence: POST /signup at 03:08:30 and 03:10:18 and POST /recover at 03:08:59 each returned 429 email rate limit exceeded on December 4. Times are retained as displayed; dashboard timezone is unspecified. No EduChat frontend defect is established. Current confirmation OFF/custom SMTP OFF/2 emails per hour settings must not be assumed to have applied at those historical times.

Student C creation/confirmation at 03:13 and subsequent login/application success were manually verified by the user. This is development evidence, not proof of delivered production confirmation or recovery email. PRODUCTION_AUTH_WORK_PACKAGE.md defines a separate owner-approved SMTP, verification, registration-confirmation, recovery and safe-rate-handling package. No setting or policy was changed.

Targeted session review: 5/5 passed, including valid refresh, deliberately revoked-token rejection, repeated logout, second-tab protected-route denial and fresh relogin. Controlled invalid-refresh/empty-session warnings are expected artifacts; no fresh-session application defect reproduced. Original individual warnings remain unattributed without their correlation details. Global sign-out behavior is unchanged.

Fresh STAGE41_KNOWLEDGE.json again confirms all 351 original records and original hashes. Application source, schemas, migrations, policies and API contracts were not changed in this closing review. Prior complete build/regression/browser evidence is retained; the targeted diagnostic script passed lint. Original pre-investigation reports are preserved under history/stage41/.

Review MANUAL_TESTING_ISSUES.md, MANUAL_TESTING_REMEDIATION_REPORT.md and MANUAL_TESTING_VERIFICATION.json for final issue statuses. Stage 5 is proposed in STAGE5_PROPOSAL.md only. Durable title/rename scope, production authentication and Knowledge Base integration remain separate approval decisions. No Stage 5, Knowledge Base work, commit or push begun.
