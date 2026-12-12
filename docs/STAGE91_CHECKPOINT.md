# Stage 9.1 targeted verification checkpoint — 5 December 2026

**Development acceptance: PASS_WITH_EXPLICIT_LIMITATIONS. Unrestricted acceptance: BLOCKED. Production readiness: BLOCKED.** Stop for review; no Stage 10 or Knowledge Base work is authorized or performed. Final local production build: `2OnZBEz8g7af07FsggK8x`.

## Confirmed application corrections

Only two existing source files changed:

- `src/app/globals.css`: short-height native-zoom reflow keeps a bounded 24rem chat column and scrollable drawer content. A positioned composer anchors its visually hidden label within the scrollport instead of inflating the root document. Initial 400% baseline: AI usable transcript 0px, DM usable transcript 0px and inaccessible drawer/send controls. An intermediate reflow correction exposed a 1px hidden label at y343 that extended a 204px root to 344px; the final anchor correction restores 204px root extent. Final native tests assert keyboard reachability and no unintended horizontal or vertical root overflow.
- `src/components/chat/AiMarkdown.tsx`: stable module-level renderer identities prevent a table/code block from being replaced during transcript scroll-state updates. Before browser evidence shows detached focused node and BODY focus; after evidence retains the same connected active node and keyboard scrolling. Allowed Markdown elements, safe URLs and sanitization are unchanged. The added unit regression fails before and passes after.

Rollback copies of the exact Stage 9.1-start files are in `docs/stage91-rollback/`. No unrelated redesign, feature, dependency, API, schema, policy or Auth configuration change was made.

## Stage 9 issue closure

| Issue | Result | Evidence and limitation |
| --- | --- | --- |
| Strict WebKit forced-navigation runtime assertion | **FAIL retained** | Expected 0 page errors; actual 14, console 0. Every error is during a forced document replacement and within 10ms of a cancelled same-origin RSC prefetch. Original 25s assertion timeout remains unchanged; no test removed or softened. |
| Normal WebKit navigation | **PASS** |18 checks: real links, mobile drawer, saved AI/DM reopening, browser Back/Forward, session/role redirect, observed inbox/thread leaves and no duplicate topic joins; zero page errors. |
| Teacher socket close callback after context disposal | **UNVERIFIED** | Automation does not deliver the final callback. Explicit component disposal and legitimate shell-topic counts are checked before closure; no application leak established. |
| Firefox | **UNVERIFIED** | Existing binary fails before Auth with “Could not find profile folder” in both default and owned workspace profiles. All 8 representative workflows remain unverified; no browser security restriction bypassed. |
| Native 200% and 400% Chrome zoom | **PASS** |36 protected-workflow checks plus 6 public-form checks through real Chrome Settings. Fixed outer window; CSS width 1200 → 600 → 300, native DPR 2 → 4 → 8. Distinct from viewport reflow/DPR emulation. |
| Every original axe incomplete | **PASS with individual follow-up** |154/154 ledger entries: 4 unsupported ARIA, 106 menu IDREF, 44 contrast. Existing semantic fixes verified, not claimed as new source edits. 52 fresh scans have 0 automatic violation instances; raw contrast incompletes remain visible and manually reviewed. Minimum reviewed contrast 7.1978:1. |
| Idle request reduction | **PASS, controlled comparison disclosed** |158 historical before→80 historical after→80 current controlled 32s. Unfiltered current 88 at 20 conversations versus 18 reference; exact breakdown matches the 8 additional per-conversation reads. Actual-owned-row shape reconstruction, not original response replay. |
| Freshness, unread counts, isolation and reconnect | **PASS** |10 actual live browser checks on this run's new conversation only; no retained-message read flags changed. |

The WebKit classification is supported by raw navigation/request/error timing, identical-origin request paths, normal user-navigation evidence and installed Next.js unloading handling in `node_modules/next/dist/client/components/router-reducer/fetch-server-response.js`. It is a browser/framework teardown diagnostic limitation, not evidence for relaxing CORS, Auth or RLS. The strict assertion remains failed; unrestricted acceptance is not claimed.

## Verification results

| Suite | Actual outcome |
| --- | --- |
| Existing broad role/ownership/keyboard/route suite | 191 PASS, 1 SKIPPED, 1 UNVERIFIED |
| All 13 routes × 5 widths × 2 system appearances | 131 PASS |
| Public light/dark reflow | 31 PASS |
| Actual native zoom protected workflows | 36 PASS |
| Actual native zoom public forms | 6 PASS |
| Markdown readability, keyboard and sanitization | 42 PASS |
| WebKit forced-navigation diagnostic | 55 PASS, 1 FAIL |
| WebKit normal links, AI reopening and Back/Forward | 18 PASS, 1 UNVERIFIED |
| Live authenticated API | 29 PASS, 6 SKIPPED |
| Fresh-conversation live unread/Realtime/reconnect | 10 PASS |
| Live synthetic provider cases | 11 PASS |
| Unfiltered 32s idle observer | 4 PASS |
| Comparable 32s idle observer | 5 PASS |
| Rendered contrast follow-up | 2 PASS |
| ESLint / TypeScript / production Webpack build | PASS |
| Existing regressions plus new renderer identity regression |72 PASS, 0 FAIL |
| Dependency audit |0 vulnerabilities |

The final 131-case matrix covers all 13 routes at 320, 390, 768, 1024 and 1440px under both system appearance schemes. Maximum unintended horizontal document/container overflow is **0px**. Explicit light/dark scans, normal-height broad ownership/keyboard tests and native short-height tests supplement it. Each artifact records its actual build where available: the 191-case suite and API/provider tests precede final CSS-only containment refinements; final matrix/native/axe/WebKit cover the final build. Backend/provider sources did not change. Counts overlap; do not sum them as unique scenarios.

### Failed attempts and test instrumentation

- History reopening originally checked for Load more before the first history page finished. Diagnostic DOM contains 20 rows and no attempted pagination; explicit first-page readiness fixes the harness, leaving URL/content assertions and 20s timeout intact. The later mobile Back failure was a cascade from that incorrect starting route. Named original failure artifacts are preserved.
- Looking for a visible desktop sidebar while mobile was a harness error; normal mobile navigation now uses the drawer.
- Treating absent WebKit socket-close callbacks after context disposal as a proven leak was unsupported. Raw failures are retained; that final callback is now explicitly UNVERIFIED, while actual component leave events remain required.
- An isolated native UI login setup timeout has an unverified root cause. Direct Student A Auth and serial native login return 200, and all 4 dedicated API identities authenticate. Do not attribute this to rate limiting without historical response evidence.
- Initial native Playwright screenshots were cropped by the screenshot harness. Clean final native captures use the browser surface without clip/zoom emulation. Historical captures are not clean layout evidence.

### Skipped and unverified work

API 29 PASS / 6 SKIPPED: retained-profile mutation and retained Auth-metadata mutation are skipped under the no-retained-record-write instruction; role/email projection and isolation reads still run. Signup/email delivery, exhausting the live daily cap and destructive deletion remain skipped; browser form work is tested in browser suites rather than counted as API coverage. Browser 191 suite additionally skips destructive submission and marks physical mobile keyboard behavior unverified. All skips retain explicit reasons in their evidence.

No full WCAG 2.2 AA, physical screen-reader/mobile hardware, Safari/iOS hardware, production scalability or production email-delivery claim is made. Firefox, the strict WebKit diagnostic, unexplained transient login observation and these hardware/production gates prevent unrestricted acceptance. Production SMTP, email verification/confirmation/recovery and safe rate-limit handling remain a separate authorized work package.

## Data preservation and safety

Fresh read-only BEFORE/AFTER checks confirm **351/351** knowledge records and all original hashes:

| Table | Records | Original matching MD5 |
| --- | ---: | --- |
| categories |8 |703e6715e1a16797c4e697e318824921 |
| knowledge_entries |40 |c9b475c59a09792a2d817252682aa781 |
| keywords |303 |6afe565a9ea425b195280bde28b4a308 |

Retained-record comparison: **544 original authorized row projections checked; 0 changed, 0 missing**. The restricted usage ledger and Auth bookkeeping limitations are explicitly documented in that snapshot; no privileges were broadened. Read-only diagnostic browsers intercept retained read acknowledgements as successful no-ops. Live API/Realtime tests instead use newly created fixtures, retained for review. New record counts are reported, not deleted to restore a baseline.

All 3581 baseline files were checked: exactly 2 permitted source changes,0 unexpected modifications,0 missing files; migrations and all prior stage evidence remain unchanged. No credentials, token values or passwords are in the report/gallery. No database/settings/migration execution, reset, retained-record deletion, commit or push occurred.

## Review and rollback

Open [the verification JSON](STAGE91_VERIFICATION.json), [accessibility closure](STAGE91_ACCESSIBILITY_CLOSURE.md), [changed-file inventory](STAGE91_CHANGED_FILES.json) and [clean screenshot gallery](screenshots/stage91/index.html). Resolve Firefox runtime/profile launch on an authorized working browser environment, retain the strict WebKit diagnostic as a tracked limitation, and complete remaining manual/production gates before unrestricted acceptance. No approval is inferred for further stages.

To roll back only this checkpoint, restore the two source files from `docs/stage91-rollback/`, then run ESLint, TypeScript, `npm test`, `npm run build -- --webpack` and restart localhost. This intentionally restores the documented native-zoom/focus defects, so use only as a reviewed rollback. Do not reset Git, touch earlier accepted work, alter database history or delete test/knowledge records.
