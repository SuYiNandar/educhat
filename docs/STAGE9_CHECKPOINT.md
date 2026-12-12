# Stage 9 checkpoint — 5 December 2026

**Implemented; ready for review with explicit verification limitations.** No Stage 10 or Knowledge Base work has begun. One WebKit hard-navigation runtime diagnostic remains failed; normal WebKit user-navigation workflows pass. Do not describe this checkpoint as an unconditional all-browser pass.

The Stage 6.1, 7 and 8 gates, design system, UI audit and remaining plan were reviewed before implementation. Changes build on the accepted application, with no new product feature or dependency. Production build: `2BdOe11O35-WOzpe311UO`; local application remains available at http://localhost:3000.

## Findings and changes

| Finding | Classification and result | Evidence |
| --- | --- | --- |
| Long AI draft leaves only 40px transcript at 844×390 | Confirmed usability defect; fixed with viewport-aware input growth. Transcript now 115px, field 85px, composer 142px; send remains visible. Desktop 160px and DM 112px growth caps retained. | STAGE9_VIEWPORT_BEFORE/AFTER.json, paired PNGs |
| History links 21px high; inbox filters 36px high | Confirmed touch-target improvement; history/filter actions now ≥44px high. Jump-to-latest and handoff also use 44px height. | Before/after audits, source inventory |
| Long independent transcript inaccessible to keyboard scrolling | Confirmed accessibility defect; named focusable AI/DM regions, visible inset focus, keyboard scrolling verified. | STAGE9_INTERACTIONS_LONG_DM_BEFORE.json → STAGE9_INTERACTIONS.json |
| Duplicate named region landmarks on multiple Markdown tables | Confirmed accessibility defect; labelled focusable table groups within the transcript. Table semantics, readable widths and internal scrolling preserved. | STAGE9_MARKDOWN_AXE_BEFORE.json → STAGE9_MARKDOWN_BROWSER.json |
| No-op read acknowledgement causes unnecessary refresh fanout | Confirmed measured performance issue; return changed IDs and emit existing refresh event only when rows changed. Recipient/ownership filters, periodic recovery and Auth checks preserved. | STAGE9_PERFORMANCE_BEFORE/AFTER.json; two regression tests |
| User reading position, title sync, reopening, retries | Preserved; no additional state/backend rewrite needed. AI/DM reading positions remain 200px while pending/persisting/receiving; real existing session continues without duplicate session. | Interactions, AI resume, pending and live messaging reports |
| Suspected duplicate AI shell/composer | Not reproduced in normal visible Chrome. 15 live/reopened/theme states each have one shell/header/composer and no unintended document overflow. | STAGE9_AI_LAYOUT_AFTER.json |
| WebKit runtime messages during forced document navigation | Failed stress diagnostic retained:14 page errors, 0 console errors. Separate normal desktop/mobile workflows pass for both roles. Deliberately interrupted navigation reproduces cancelled requests with WebKit access-control messages; route-prefetch errors also appear in the broad diagnostic. No normal-user layout/security defect established; comprehensive cancellation attribution remains a limitation. | STAGE9_CROSS_BROWSER.json, STAGE9_WEBKIT_RUNTIME.json |
| Firefox launch | Environment unavailable: default launch and real-temp-profile launch fail with profile-folder error. No browser sandbox/security bypass attempted. | STAGE9_FIREFOX_LAUNCH_DIAGNOSTIC.txt |

## Verification results

Counts are overlapping assertions/suite checks, not unique user journeys. Read STAGE9_VERIFICATION.json for exact evidence paths and exclusions.

| Suite | Passed | Failed | Blocked | Skipped | Unverified |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium 13-route responsive/ownership/theme/keyboard suite |191|0|0|1|1|
| Public theme/reflow supplement |31|0|0|0|0|
| Additional reduced-height/axe audit aggregate |1|0|0|0|0|
| Reading position, clipboard, keyboard, multilingual interaction |6|0|0|0|0|
| Markdown ordinary/wide tables and code |42|0|0|0|0|
| Messaging long-content/IME/error fixtures |18|0|0|0|0|
| Actual Realtime, unread, reconnect, retry, isolation |10|0|0|0|0|
| Actual AI title synchronization/session continuation |7|0|0|0|0|
| Pending/failed/retry/rate-limit fixtures |5|0|0|0|0|
| Visible live AI layout aggregate, 15 states |1|0|0|0|0|
| Actual teacher handoff reuse |1|0|0|0|0|
| Realtime lifecycle/performance assertions |3|0|0|0|0|
| WebKit route/layout/login matrix + runtime guard; Firefox availability |54|1|0|0|1|
| Separate WebKit normal-link/mobile workflows |2|0|0|0|0|
| Existing live AI provider acceptance cases |8|0|0|0|0|
| Full authenticated API acceptance |30|0|0|4|0|
| Existing regression tests including two new tests |71|0|0|0|0|

ESLint, TypeScript, production build and dependency security audit pass; zero dependency vulnerabilities. Browser/client-boundary scan checks46 built client chunks against private values in memory and finds no server key or configured password. No credentials are captured in logs or this report.

### Responsive and accessibility coverage

- All 13 routes, Light and Dark, at 320/390/768/1024/1440px. Broad suite 185 numeric measurements including collapsed navigation and stress states; zero unintended horizontal document/container overflow.
- Additional 65 reduced-height/landscape measurements across all routes; zero unintended overflow or detected primary-control occlusion. Independent scrolling and intentional table/code horizontal scrolling are preserved.
-57 final axe scans report zero violations: 52 ordinary pages plus 3 dialog/drawer/long-DM states and 2 Markdown themes. Ordinary pages alone missed the two stress-state issues.154 incomplete node/rule instances remain explicitly manual-review items, not passes. Rendered contrast sample 86 pairs, minimum 5.62:1; semantic contrast regressions also pass.
- Keyboard transcript scrolling, modal/drawer focus trapping, Escape/restoration, full-title access, exact English/Thai/Myanmar selection/copy, combining marks, IME, 4000-character limits and drafts are covered by the relevant suites. No UI-localization or native-speaker-quality claim is made.
- 200% CSS root text sizing and 320px reflow pass. The native Chrome zoom probe did not change browser zoom, so native browser-chrome zoom remains UNVERIFIED. Physical mobile keyboard, safe-area devices and hardware screen readers remain UNVERIFIED.

### Performance

Settled 32-second thread idle client requests fall 158→80 (49.4% in one bounded local comparison). Actual changed-row unread updates and global badges still pass live tests. Both measurements observe 12 real joins, two active thread topics, zero duplicate live topics and zero remaining thread topics on overview/logout. No table polling after logout in the settled 18-second observation.

CLS varies 0→0.0562; heap/listener/DOM metrics fluctuate. These observations do not certify absence of memory leaks or production speed. Initial-document LCP is not authenticated SPA-route LCP. Read STAGE9_PERFORMANCE_REPORT.md for exact bounds and invalid initial instrumentation exclusions.

## Knowledge preservation and restrictions

Fresh read-only before/after verification matches all 351 original records and original ID/content serialization hashes:

| Table | Count | Original and current MD5 |
| --- | ---: | --- |
| categories |8|703e6715e1a16797c4e697e318824921|
| knowledge_entries |40|c9b475c59a09792a2d817252682aa781|
| keywords |303|6afe565a9ea425b195280bde28b4a308|

See STAGE9_KNOWLEDGE_BEFORE.json and STAGE9_KNOWLEDGE_AFTER.json. Existing schemas, migrations, RLS/Auth policies, API route implementations/contracts, Supabase clients, provider implementation and package manifests are unchanged against the Stage 9-start snapshot. Approved synthetic AI/message/session fixtures were retained; no destructive live operation was submitted. No database reset, migration execution, settings change, commit or push occurred.

## Failed, skipped, unverified and review gates

**Failed:** one WebKit forced-document runtime guard, retained above. Normal-user workflows pass, but the complete 14-error attribution is not silently waived. Firefox launch is unavailable and reported UNVERIFIED, not passed. No confirmed Chromium application failure remains in tested scope.

**Skipped:** destructive subject/session deletion; live public registration/email delivery; daily 100-request exhaustion. The API-only suite's standalone browser-workflow skip is covered by separate browser evidence, not rewritten in its source report. Current successful development Auth does not establish production SMTP/email verification/recovery.

**Unverified/manual:** native browser zoom, physical mobile keyboard/safe-area behavior, hardware assistive technology, actual Safari/iOS/Android, Firefox, 154 axe incomplete instances, broad linguistic review, long-duration memory/performance behavior and exhaustive WebKit interrupted-request classification. WebKit 27.2 is an engine test, not Safari hardware certification. These limit acceptance; request explicit review before calling cross-browser/accessibility verification complete.

Raw initial harness failures remain available: performance frame parser and hard-document observer, overly strict 32px jump-to-bottom assertion, Markdown/DM accessibility findings, WebKit scrollbar-width equality and initial menu-selector mismatch and public-theme class assumption (the app correctly uses scoped data-theme). Only corrected final reports count in the table. No rule or application authorization request was removed to obtain a pass.

## Changed files and rollback

STAGE9_CHANGED_FILES.json inventories every Stage 9 changed/created file, hashes and verified rollback paths. Nine existing application files changed; three existing tests changed; no application file was added or deleted. The three design/audit/plan documents append this checkpoint. New Stage 9 scripts and evidence are separately identified.

Rollback only this slice: archive the current evidence; restore the nine changed application files, three changed existing tests and three updated documents from the matching `docs/rollback/stage9/...rollback` entries in the inventory. Verify their SHA256 against STAGE9_START_BASELINE.json. Archive the new `tests/stage9-*.mjs` outside the test root if reverting. Rebuild/restart locally and rerun accepted Auth/ownership/AI/messaging workflows. Do not Git-reset unrelated accepted stages, delete fixtures, reset the database, rewrite history or rerun migrations. No database or dependency rollback is required.

Stop for review. Stage 10, Knowledge Base integration, administration and the separate production-authentication work package are not started.
