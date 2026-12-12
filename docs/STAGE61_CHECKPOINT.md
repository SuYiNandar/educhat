# Stage 6.1 — targeted visual polish and regression checkpoint

5 December 2026, Asia/Bangkok. **Targeted verification passed; stop for review.** Current production build: `6-PN2-r0Gd7RzoeFEve69`. No confirmed AI layout defect remains reproducible in the tested live workflows. This is development verification, with the limitations below; it does not authorize Stage 7 or Knowledge Base integration.

## Findings and disposition

### AI screenshots: historical capture anomaly, no reproduced live DOM defect

All four specified Stage 6 files were inspected, including the apparently duplicated bottom shell/header at 768/1440px. The original eight AI/long-content PNGs remain byte-identical to their Stage 6 inventory hashes; see STAGE61_HISTORICAL_SCREENSHOT_INTEGRITY.json. They have not been cropped, edited, overwritten or silently relabeled.

**Before changing application code**, visible normal Chrome reopened the real saved synthetic Student A session at 390/768/1440px, sent a real persisted AI turn, navigated to history and reopened the same session. Both themes were measured at all five widths. Every measured state contained exactly one visible application shell, main, conversation thread/header and composer, no nested shell, and at most one desktop sidebar. The composer remained visible and the transcript independently contained. The same workflow passed against the new build. Each run records 21 layout states, zero unintended horizontal/vertical document overflow and zero unexpected page errors. See STAGE61_AI_LAYOUT_BEFORE.json and STAGE61_AI_LAYOUT_AFTER.json. A mobile global navigation header plus one conversation header is expected, not a second conversation shell.

The old screenshot helper used full-page stitching immediately after responsive resize without waiting for layout/fonts. It now waits for network/font/layout settlement, verifies shell/thread uniqueness and captures the viewport. The four replacement empty/populated screenshots are clean, including the 768/1440px composer. The new-session live suite also verifies greeting fallback, substantive-title synchronization without refresh, logout/login, recent/history reopening, continuation without another session and cross-account denial.

**Attribution limit:** the exact historical raster/compositor trigger was not reproduced; even the repeated old capture path was clean in this investigation. The supplied image anomaly is not evidence of a duplicated live DOM. Capture timing/stitching is a supported hypothesis, not a proven Chrome engine defect. No AppShell, ConversationViewport or AI transcript layout change was made speculatively.

### Long-content presentation: confirmed usability defects fixed

- Inbox participant names occupy at most two lines; sender labels occupy one. Safe wrapping of unbroken strings remains enabled. Full names are retained in accessible link/article content. A separately named 44px inbox details button opens the existing native Modal with full participant/subject text. The thread's existing Details dialog is preserved. Keyboard activation, focus trapping, Escape and trigger restoration pass.
- The direct-message composer reuses ChatComposer with a 112px maximum. Its textarea scrolls internally once capped, leaving the transcript usable. The AI composer's existing 160px default remains unchanged. At an emulated 390×500 viewport, the textarea is 112px, transcript 166px and send-button bottom 464px; document height 500px. This verifies resize handling, not a physical mobile keyboard.
- English, Thai and Myanmar examples, existing relaxed line heights and font fallbacks are preserved. Date separators, five-minute same-sender grouping, stored times and browser-zone presentation remain unchanged. Screenshot inspection shows rendered multilingual text; broad native-speaker review remains unverified.
- Direct messages remain escaped plain text. Literal script and image/onerror fixtures produce no script/image elements and no execution flag. No HTML/link renderer was introduced.

### Partial inbox warning: confirmed fixture-header defect, not suppressed

The ordinary long-content screenshot was taken before the later intentional 503 branch. Its HTTP 200 HEAD mock accidentally omitted `Access-Control-Expose-Headers: content-range`. Browser JavaScript therefore could not read the count, and the application truthfully reported it unavailable.

A dedicated runtime isolation test confirms: real authorized inbox reads succeed; explicit503 displays the warning without a fabricated count; Refresh recovers count 2; HTTP 200 with omitted header reproduces the warning; restoring header exposure and refreshing clears it. The ordinary fixture now supplies the header and asserts the warning is absent before clean captures. Intentional unknown/error fixtures remain separately tested. Existing error handling was not removed. Live Realtime tests independently verify real recipient unread increment/clearing and the global teacher count against the authorized HEAD result. See STAGE61_INBOX_WARNING.json and STAGE61_LIVE_BROWSER.json.

## Verification evidence

| Suite | Passed | Failed | Blocked | Skipped | Unverified |
|---|---:|---:|---:|---:|---:|
| Current-build all-route/shell browser | 191 | 0 | 0 | 1 | 1 |
| Actual separate student/teacher messaging | 10 | 0 | 0 | 0 | 0 |
| Browser-only long-content/error/timezone fixtures | 18 | 0 | 0 | 0 | 0 |
| Actual rendered message/inbox contrast | 2 | 0 | 0 | 0 | 0 |
| AI Markdown/table/code/title browser regressions | 42 | 0 | 0 | 0 | 0 |
| Actual new-session AI/title/resume/isolation | 7 | 0 | 0 | 0 | 0 |
| AI pending/retry/auth-error browser fixtures | 5 | 0 | 0 | 0 | 0 |
| Current-build visible-browser AI layout aggregate | 1 | 0 | 0 | 0 | 0 |
| Regression suite | 59 | 0 | 0 | 0 | 0 |
| Isolated full authenticated API acceptance | 30 | 0 | 0 | 4 | 0 |

There are **276 current-build browser assertions**, with overlapping workflows rather than unique journeys. Separate pre-change diagnostics passed one aggregate visible-browser layout test and five inbox-warning isolation checks. They are not included in the current-build total.

The 13 routes pass 320/390/768/1024/1440px, with 185 route measurements and **0px unintended document/container horizontal overflow**. Long-content transcript/inbox fixtures cover both themes and five widths. AI chat has no unintended vertical document scrolling; public/catalogue pages retain intentional page/content scrolling. Main/sidebar navigation, system/light/dark persistence, collapsed navigation, drawers, ownership controls and runtime diagnostics pass. No unexpected page/console/network errors were recorded in the normal route sweep. Intentional offline/503 fixtures are labeled separately.

Rendered text contrast: 200 actual light/dark samples, minimum 6.29:1. IME/Shift+Enter/4,000-character limits, pending/retry reconciliation, literal HTML safety, dates/grouping and dialog keyboard checks pass. Realtime evidence includes 42 received frames, bidirectional persistence, lost acknowledgment reconciliation, stable-ID retry, no duplicate send, unread synchronization, offline catch-up and Student B/Teacher B isolation. Actual provider/API checks verify Gemini, paired atomic persistence, replay, collision protection and live minute-limit 429 behavior.

ESLint (zero warnings), TypeScript, all 59 regressions, production Webpack build and dependency audit (zero vulnerabilities) pass. Server secret/password values were compared privately against built client chunks: no match. See STAGE61_LOCAL_CHECKS.json and logs/stage61/.

### Earlier failures retained

STAGE61_FIXTURE_BROWSER_INITIAL.json retains the initial short-viewport failure: the test measured before asynchronous VisualViewport resizing completed. A settled resize gives the expected 500px document and 166px transcript; no viewport application code was changed to hide that result.

STAGE61_API_RESULTS_INITIAL.json retains 24 passes, one session-creation failure and four skips. It ran concurrently with the same account's global-signout browser test. The first HTTP statuses were not captured, so interference is an inference, not a proven original response cause. API acceptance was rerun alone with status-only instrumentation:201 for both students,30 passes, zero failures. No application API/auth changes or weaker assertions were used. Historical PHASE1B and Stage4 knowledge reports were restored after reuse, with dedicated Stage6.1 outputs saved.

## Data and scope integrity

Fresh read-only before/after checks preserve all **351 original knowledge records**, IDs, relationships and multilingual content:

| Table | Count | Original/current hash |
|---|---:|---|
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

The API suite independently verifies those hashes before/after its synthetic work. Approved synthetic messages/conversations remain retained; no existing records were deleted. Repeated acceptance-code questions in live screenshots are separate explicit verification turns with distinct persisted IDs, not duplicate submissions.

Only four application components changed: ConversationInbox, MessageTranscript, MessagingWorkspace and ChatComposer. All other application source, API handlers, authorization code, Supabase clients, migrations and dependency manifests match the Stage6.1 start manifest. No settings, schemas, RLS, authentication policies, API contracts or knowledge integration changed. No commit/push or Stage7 work occurred.

## Artifacts, limitations and rollback

STAGE61_VERIFICATION.json contains structured results; STAGE61_CHANGED_FILES.json contains the stage-relative complete inventory and hashes. screenshots/stage61/index.html labels historical evidence, before-code live captures, replacements, actual accounts and browser-only fixtures separately. Primary current captures comprise 40 real messaging views, 20 long-content views, 10 AI theme/width views and four replacements for the flagged images. All are unedited native browser images; the gallery only scales previews.

**Skipped:** destructive submissions; live registration/email delivery; exhausting 100 daily requests; visual-form coverage inside the API-only harness (covered separately by browser checks). **Unverified:** physical mobile keyboard/safe-area hardware, assistive hardware, Firefox/Safari, broad native-speaker review, production mail/SMTP/confirmation/recovery and exact historical screenshot trigger. These are not passes or a full accessibility/production certificate.

Rollback: archive this checkpoint and the new evidence. Restore only the four changed application files from their hash-verified `docs/rollback/stage61/src/...rollback` copies. STAGE61_ROLLBACK_MANIFEST.json also lists the five original modified harnesses and five modified documentation files. Archive new Stage6.1 harnesses/evidence if reverting the checkpoint. Rebuild, restart locally and run the accepted regression/browser suite; do not Git-reset unrelated accepted work. The original fixture harness has the known capture/count limitations, so retain this incident record when restoring it. No database rollback, reset, migration rerun or record deletion is required or authorized. Stop here for review.
