# EduChat Stage 1/2 checkpoint

3 December 2026. **Implementation checkpoint reached; final verification remains BLOCKED.** No later redesign stage or Knowledge Base integration was started. Do not treat this report as deployment or complete browser-acceptance approval.

## Implemented scope and changed files

The complete source inventory is [STAGE1_2_CHANGED_FILES.json](STAGE1_2_CHANGED_FILES.json), compared against the manifest captured before this work. There are 25 changed existing source files and 16 new source files. Earlier security changes already in the workspace are excluded from this scope comparison.

- Shared UI: semantic light/dark tokens, contrast, button/icon-button, labeled fields, card links, badge, native dialog/drawer, confirmation, menu, tooltip, notifications, states, skeleton, avatar and navigation foundations.
- Authentication forms: field names, autocomplete and accessible alerts; generic authentication errors retained.
- Teacher subject detail: trusted-role/owner gating for editing affordances and callbacks; other teachers get a read-only notice. Existing server authorization is unchanged.
- Existing dashboard/history/inbox/subject cards: actual named navigation links with sibling actions.
- Shared messaging: composer, safe message component and presentational layout slots. Both DM routes use the shared layout; the later two-pane inbox integration is not implemented yet.
- Mobile source fixes: explicit `min-w-0` boundaries, textarea flex sizing, wrapping of unbroken content, bounded bubbles, safe-area composer, scroll containment and visual-viewport height handling. Generic desktop dashboard header is omitted on conversation routes; compact mobile navigation remains. Reduced-motion preference also controls scripted scrolling.
- Search inputs now have explicit unique IDs/names and associated labels. Shared input/textarea IDs are generated when omitted.
- Tests: UI semantic/contrast/composer regressions; test-only PostgreSQL subscription-readiness helper, regression and focused Realtime acceptance. Offline component fixture/export has no credentials or database connections.

No dependencies were added. Package manifests, migration files, API routes, auth/server-Supabase code and application Realtime hook match the pre-change manifest. The protected-file results are in the inventory. No migrations were executed or history edited; no knowledge records were written, no commits/pushes performed.

## Original four browser failures

| Original failure | Targeted Stage 1 result | Evidence and limit |
| --- | --- | --- |
| C21: other-owner editing controls | PASS | Teacher B direct URL to Teacher A fixture is read-only; Add/Edit/Delete absent. Server restrictions unchanged. |
| C22: labels and clickable nonsemantic cards | PASS, targeted | Actual keyboard Tab reached a named metric link. Field associations and sibling link/action structure pass regression. Latest raw-search ID/name addition is source-checked; final rendered warning sweep is pending. |
| C23: dialog/drawer keyboard behavior | PASS | Native Chrome: initial focus, Tab/Shift+Tab wrap, Escape, trigger restoration and inert background; 390px drawer also passed. |
| C24: contrast | PASS, targeted | Stage 1 actual CSS pairs recorded; both Stage 2 semantic themes pass normal-text and control-outline regressions. Full rendered-page WCAG certification is not claimed. |

Detailed observations: [STAGE1_BROWSER_RETEST.txt](STAGE1_BROWSER_RETEST.txt). [Before/after and foundation screenshots](screenshots/stage1-2/index.html). Original baseline images remain intact.

## Latest verification

| Check | Result |
| --- | --- |
| `npm run lint` | PASS, exit 0, latest source |
| `npx tsc --noEmit` | PASS, exit 0, latest source |
| `npm test` | PASS, 30/30, latest source; includes disposable PostgreSQL migration/security regressions, no live migration |
| Production Webpack build, Stage 1 and initial Stage 2 | PASS before final mobile/viewport/search refinements |
| Latest-source isolated production build | BLOCKED: Google Fonts DNS access (`ENOTFOUND fonts.googleapis.com`, Geist and Geist Mono). No environment files were copied into the isolated build. Current app/build was left intact. |
| Initial Stage 2 live API suite | 29 PASS, 1 FAIL, 4 SKIPPED; preserved in STAGE2_INITIAL_API_RESULTS.json |
| Focused Realtime follow-up | 10/10 PASS in STAGE2_REALTIME_RETEST.json |
| Latest full API suite after test-readiness fix | NOT RERUN; initial failure remains visible rather than overwritten as a success |
| Offline component browser check | PASS, targeted: menu End/Enter selected Second; confirmation initially focused Cancel, Escape restored its trigger; dark scope and notification rendered; untrusted markup remained visible text |

The initial Realtime event timed out after an early websocket join. The installed SDK supports waiting for PostgreSQL readiness. Only the acceptance subscription helper was corrected to wait for it; production subscriptions were not rewritten. The follow-up verified recipient events, duplicate rejection, read status, unrelated-account isolation and reconnect snapshot. A focused pass does not retroactively turn the initial full suite green.

## Mobile overflow and accessibility limits

| CSS width | Document/container `clientWidth` versus `scrollWidth` |
| --- | --- |
| 320 | BLOCKED — numeric measurement not obtained |
| 390 | BLOCKED — numeric measurement not obtained; offline composer visual review captured |
| 768 | BLOCKED — numeric measurement not obtained |
| 1024 | BLOCKED — numeric measurement not obtained |
| 1440 | BLOCKED — numeric measurement not obtained |

The baseline teacher screenshot shows apparent clipping. Intrinsic width constraints are a source-level explanation addressed by the changes, not a completed runtime diagnosis. Do not mark the application overflow defect closed until measured on the latest build. No global horizontal-overflow hiding was added to mask defects. The offline fixture's mobile grid was also corrected after visual review.

Chrome displayed its DevTools self-XSS warning when the read-only width diagnostic was pasted. The warning was not bypassed; user takeover was requested. The latest app build also remains unavailable for browser retest. Real mobile keyboard resizing, safe-area behavior, screen reader output, complete dialog/menu/tooltip state coverage and all-page console/network/Issues checks remain pending. An emulated screenshot cannot prove keyboard behavior or numerical absence of overflow.

## Knowledge preservation

The Stage 2 live suite verified identical before/after data and the original MD5 baselines, totaling **351/351**:

| Table | Count | Original content hash |
| --- | ---: | --- |
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

Evidence: `knowledgeBefore` and `knowledgeAfter` in STAGE2_INITIAL_API_RESULTS.json. Subsequent focused acceptance touched dedicated synthetic conversation/message fixtures only. Subsequent frontend work made no database writes. A new final live hash query after the last source edit was not executed; this report does not invent one.

## Remaining work and checkpoint handoff

Finish latest-source production build, full authenticated API/browser retest, and numeric five-width checks before signing off. Preserve the existing four skipped cases: public registration/email round trip, complete visual/browser workflows, live daily quota saturation and destructive deletion. Their safe plans remain in UI_REDESIGN_PLAN.md; do not spend quota or delete fixtures merely to remove a skip.

After the review checkpoint, later teacher redesign should preserve actual counts, prioritize existing subject/information/inbox actions, limit onboarding to appropriate empty states, use responsive management rows/cards and the five existing category filters, and integrate consistent confirmation dialogs. Later messaging work should populate the desktop navigation slot from existing authorized data while keeping mobile single-pane routing. Full page layouts, rich AI presentation and global dark mode remain unfinished by design. No unsupported metrics, online/typing/delivery statuses or Knowledge Base integration were added.

Automatic approval review did not execute the temporary preview-server restart because the reviewer hit a usage limit. This was a review-capacity failure, not an unsafe-action rejection. The rejected action was not retried through another permission route. A credential-free offline export allowed limited component checks; latest-application verification still requires restored capacity and browser takeover for the security warning.
