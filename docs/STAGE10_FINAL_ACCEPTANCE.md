# Stage 10 — Final UI acceptance

5 December 2026 (Asia/Bangkok). **Development UI, tested functionality, security regressions and original knowledge preservation PASS. Production authentication and overall production release readiness are BLOCKED.** Stop for owner review; no next phase has begun.

## Executive summary

All 13 existing routes remain supported. Final production build `1ZCdKxFs8aLHFPo54vxfN` uses the existing architecture and approved design system. Three narrowly scoped semantic corrections were made: a named group for landing language chips, mounted-only menu ID references, and a named group for preformatted code. No layout redesign, new feature, backend contract or security setting was introduced.

Stage 9 prerequisites were investigated before final acceptance: its 14 WebKit messages now correlate with controlled document replacement/cancelled prefetches, and normal WebKit navigation remains clean. Unsupported semantic labels and dangling menu references are corrected. Ordinary-page contrast incompletes were manually reviewed; the final code-block probe exposed and corrected an additional generic-label issue. Raw failed/initial results remain preserved.

## Separate verdicts

| Area | Verdict | Supporting reason |
| --- | --- | --- |
| Development UI acceptance | **PASS** | Existing UI scope passes new final-stage executions and final-build affected-route/renderer/keyboard/theme checks; environmental and production gates remain explicit. |
| Functional acceptance | **PASS** | Existing student/teacher/Auth/AI/messaging workflows, persistence, ownership and retry cases pass. Deferred features are not claimed. |
| Security regression acceptance | **PASS** | 71 local regressions plus 30 live API cases verify tested role/owner/isolation/replay/quota controls; protected code unchanged. Fresh exhaustive catalog confirmation is separately UNVERIFIED. |
| Database preservation | **PASS** | Fresh before/after 351-row canonical hashes match all three originals; no knowledge or migration changes. |
| Production authentication readiness | **BLOCKED** | Auto-confirm is currently enabled; production SMTP/delivered verification/recovery and redirects are not accepted. Recovery UI is not implemented. |
| Overall production release readiness | **BLOCKED** | Production authentication gates, owner catalog/history verification and explicitly unverified environment acceptance remain. Nothing deployed. |

## Actual new Stage 10 executions

These are per-suite overlapping assertions, not unique-user journeys. No historical stage counts are added and there is no cumulative pass total. Final-build browser/renderer checks are repeated after the last code-block role correction. Other live cases were newly executed earlier in Stage 10 on `jLKieasLc-igiRsTLsfMC`; their server, data, Auth, provider and teacher implementations remain byte-identical. Build applicability is explicit in STAGE10_VERIFICATION.json, not silently relabelled.

| Suite | Passed | Failed | Blocked | Skipped | Unverified | Evidence |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| All 13 routes / shell / ownership / keyboard | 191 | 0 | 0 | 1 | 1 | `STAGE10_ROUTES_BROWSER.json` |
| All 13 routes / System resolution / five widths | 131 | 0 | 0 | 0 | 0 | `STAGE10_SYSTEM_BROWSER.json` |
| Ordinary axe and reduced-height aggregate | 1 | 0 | 0 | 0 | 0 | `STAGE10_AUDIT_AFTER.json` |
| Corrected semantic menus/language group | 6 | 0 | 0 | 0 | 0 | `STAGE10_SEMANTICS.json` |
| Manual rendered contrast / overlays | 2 | 0 | 0 | 0 | 0 | `STAGE10_ACCESSIBILITY_REVIEW.json` |
| Markdown / two code blocks / readable tables | 42 | 0 | 0 | 0 | 0 | `STAGE10_MARKDOWN_BROWSER.json` |
| Reading position / Unicode / keyboard interactions | 6 | 0 | 0 | 0 | 0 | `STAGE10_INTERACTIONS.json` |
| Real persisted response Copy | 1 | 0 | 0 | 0 | 0 | `STAGE10_LIVE_COPY.json` |
| Public/Auth controls / four role logins | 54 | 0 | 0 | 0 | 0 | `STAGE10_PUBLIC_BROWSER.json` |
| Public client-link / Back / System theme | 3 | 0 | 0 | 0 | 0 | `STAGE10_THEME_BROWSER.json` |
| Student discovery/history/paging/error flows | 16 | 0 | 0 | 1 | 1 | `STAGE10_STUDENT_RESULTS.json` |
| Long history / confirmations | 11 | 0 | 0 | 0 | 0 | `STAGE10_HISTORY_LONG_RESULTS.json` |
| Teacher live management / fixtures / ownership | 38 | 0 | 0 | 0 | 0 | `STAGE10_TEACHER_BROWSER.json` |
| Teacher pending/error dialogs | 4 | 0 | 0 | 0 | 0 | `STAGE10_DIALOG_BROWSER.json` |
| Long messaging / IME / recovery fixtures | 18 | 0 | 0 | 0 | 0 | `STAGE10_MESSAGING_FIXTURES.json` |
| Actual Realtime / unread / reconnect / retry / isolation | 10 | 0 | 0 | 0 | 0 | `STAGE10_LIVE_MESSAGING.json` |
| Actual AI title / resume / cross-account isolation | 7 | 0 | 0 | 0 | 0 | `STAGE10_AI_RESUME_BROWSER.json` |
| Pending / retry / intercepted registration429 | 5 | 0 | 0 | 0 | 0 | `STAGE10_AI_PENDING_BROWSER.json` |
| Visible actual AI layout aggregate | 1 | 0 | 0 | 0 | 0 | `STAGE10_AI_LAYOUT_AFTER.json` |
| Actual live factual languages / capability / follow-up | 6 | 0 | 0 | 0 | 0 | `STAGE10_LIVE_LANGUAGES.json` |
| Realtime lifecycle / bounded performance | 3 | 0 | 0 | 0 | 0 | `STAGE10_PERFORMANCE_AFTER.json` |
| WebKit route matrix / cancellation classification | 55 | 0 | 0 | 0 | 0 | `STAGE10_WEBKIT_BOUNDARIES.json` |
| WebKit normal desktop/mobile workflows | 2 | 0 | 0 | 0 | 0 | `STAGE10_WEBKIT_RUNTIME.json` |
| Live provider representative cases | 11 | 0 | 0 | 0 | 0 | `STAGE10_PROVIDER_CASES.json` |
| Authenticated API acceptance | 30 | 0 | 0 | 4 | 0 | `STAGE10_API_RESULTS.json` |
| Actual repeated teacher handoff reuse | 1 | 0 | 0 | 0 | 0 | `STAGE10_HANDOFF_BROWSER.json` |

ESLint, TypeScript, production build and all 71 regression tests pass on final source; dependency audit reports 0 vulnerabilities. HTTP smoke checks return expected 200 public,307 protected redirects and 401 JSON API denials. Private values are compared in memory against client chunks/evidence/logs; no values are printed. Final source has no credential or API-contract change.

## Student and teacher acceptance

The student journey covers landing/registration validation, actual existing-account login, real subject browsing/search, pending-safe subject selection, new subject-bound sessions, grounded questions and contextual follow-up, English/Thai/Myanmar answers, safe Markdown/tables/code, real persisted-response copying, greeting fallback/title synchronization, history/recents reopening, same-session continuation, teacher handoff, direct messaging, unread/search/filter state, refresh, logout/login and saved access.

The teacher journey covers role routing, real owned dashboard metrics, new retained subject creation, all five information categories, owned creation/editing, search/filtering, read-only non-owner presentation, actual denied direct writes, inbox/replies, Realtime/unread synchronization, offline recovery, persistence and session lifecycle. Destructive UI successes are intercepted; no retained live record is deleted.

Known new retained fixtures: {'subjects': 2, 'subject_info': 6, 'ai_chat_sessions': 4, 'ai_messages': 18, 'conversations': 1, 'direct_messages': 8}. Detailed IDs and metadata are in STAGE10_FIXTURE_INVENTORY.json. Restricted ledger/usage test effects remain retained without broadening server privileges to enumerate private metadata. Legacy test-message prefixes may contain Stage 6 names because accepted suites are reused; timestamps/IDs identify new executions.

## Responsive, accessibility and visual review

All 13 routes are measured at 320/390/768/1024/1440px in Light/Dark; System is additionally measured under both media schemes for 130 route/width cases. Final route sweep records 185 measurements and 65 extra reduced-height/landscape samples; unintended horizontal document/container overflow is 0px. Wide tables/code keep intentional internal scrolling. AI states retain one shell/header/composer, with no nested sidebar or clipped primary composer.

57 final axe scans report zero violations. Ordinary scans retain 46 contrast incomplete instances with targeted rendered-color/transparent-overlay follow-up; two Markdown scans retain four clipped-content contrast items with measured solid pairs and separately tested keyboard panning. These are manual follow-ups, not deleted axe findings or a full WCAG claim. Final ordinary/menu/code semantic checks have no unresolved prohibited-label/ID-reference finding in tested states. Keyboard trapping, Escape/restoration, named controls, visible focus, reading position, IME and Unicode selection/copy pass.

Native zoom could not be exercised through the unavailable native Chrome window interface; viewport metrics stayed unchanged.200% CSS root text sizing and 320px reflow are separately passing cases. Firefox launch and physical mobile/assistive hardware remain UNVERIFIED. Real engine tests do not certify Safari/iOS/Android. See KNOWN_LIMITATIONS.md.

The gallery contains 588 native PNG captures, including52 consistent before/final-build pairs. Comparison pairs use the same900px viewport height and 2x device scale at 390/1440px across all 13 routes/themes. Other groups retain their explicitly labelled test sizes. Historical baseline and incident images remain hash-identical; synthetic counts/messages can differ because fixtures are retained, not erased. All captured images are unedited; gallery previews alone scale them.

## Performance and stability

New bounded local measurement:85 client data requests during32-second thread idle,12 observed topic joins,0 duplicate active topics, two active thread topics and 0 thread topics after overview/logout, and 0 settled post-logout table polls. Current CLS sample is 0; heap/listener/node values fluctuate. This is not production performance, route LCP, leak absence or exhaustive rerender profiling. The prior158→80 Stage 9 comparison is historical, not added to this new count or advertised as a new causal speedup. Auth validation and recovery polling remain enabled.

## Security and database preservation

Fresh read-only before/after checks match categories 8 (`703e6715e1a16797c4e697e318824921`), knowledge_entries 40 (`c9b475c59a09792a2d817252682aa781`), keywords 303 (`6afe565a9ea425b195280bde28b4a308`):351 original records, IDs, relationships and multilingual content preserved.

Migrations001–005, API handlers/contracts, Supabase clients, Auth/provider/security/data-hook implementations and dependencies match the stage-start hashes. Only three existing application files and two design documents change. Original incident and preexisting evidence are unchanged. Effective RLS/role/session/ownership/replay/quota controls are tested; fresh full catalog/history verification remains owner-pending. No migration execution/history rewrite, knowledge write, settings change, reset, deletion, deployment, commit or push occurred.

## Failed, blocked, skipped and unverified distinctions

- Final accepted assertions:0 failed and 0 blocked. Two initial harness executions failed: wrong AI Send button name, and a history paging mock incorrectly matching the valid3-row sidebar query. Corrected affected suites pass; initial execution exit codes and partial reports remain in STAGE10_EXECUTIONS.json/STAGE10_RERUNS.json. Four history screenshot prefixes were corrected only after original hashes verified. Restricted admin metadata reads were denied as designed; ordinary authorized roles supplied the inventory without new grants.
- The raw WebKit diagnostic retains54 passes/1 failed generic runtime guard. The final classified run has55 passes, recording all 14 cancellation events and zero unexpected errors. No production error handler or browser security restriction was disabled.
- Production authentication/release gates are BLOCKED. Fresh catalog/history, native Firefox/zoom/device/assistive acceptance and broad linguistic/long-duration performance claims remain UNVERIFIED.
- Successful live destructive submissions, actual public signup/email delivery and daily 100-request exhaustion are intentionally skipped. The API-only browser skip is retained and supplemented by separate browser evidence.

## Deliverables, rollback and next gate

STAGE10_CHANGED_FILES.json inventories all changes and verified rollback paths. DESIGN_SYSTEM.md and UI_REDESIGN_PLAN.md now describe implemented state rather than an outstanding proposal. FINAL_UI_ACCEPTANCE_MATRIX.md maps every completed stage/remediation to current evidence. RELEASE_READINESS_REPORT.md separates development from production. FINAL_ROLLBACK_GUIDE.md restores only the selected UI slice; no database rollback is required. Referenced historical rollback copies were hash-checked without restoring them.

Archive evidence before any rerun. Reproduction uses the existing private gitignored acceptance configuration and temporary trusted Playwright/browser installation: run lint, TypeScript, npm test/build/audit, then tests/stage10-acceptance.mjs. Normal execution approvals still apply; never print environment values or disable browser security. Owner-only catalog verification is a separate read-only SQL step.

Stop for explicit review. No Campus Knowledge Base integration, admin portal, production-authentication implementation or next development phase begins here.
