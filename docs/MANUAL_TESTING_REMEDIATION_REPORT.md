# Manual-testing remediation checkpoint

**Stage 4.1 development remediation: PASS for acceptance review. Historical Auth cause confirmed; production email flows remain unverified and separately gated.** Stop for review; Stage 5 and Knowledge Base integration have not begun. See [issue ledger](MANUAL_TESTING_ISSUES.md) for every finding, root cause, status and approval gate.

## Changes

1. Student chat immediately renders a local pending user bubble and clears the composer. The bubble explicitly says persistence is awaiting confirmation; it is never inserted into the database independently. The existing API still persists the user/assistant pair atomically. On acknowledgment it disappears and persisted messages merge by ID; on failure the draft is restored and marked unconfirmed. Explicit same-message retry retains the existing request ID. A synchronous submit guard prevents overlapping client sends.
2. Removed transcript typing dots. The existing composer provides one live “Generating reply…” status; the send button's pending affordance remains. Scrolling follows the pending message without new animations or fake streaming. No transcript redesign or markdown renderer was introduced.
3. Gemini system instructions distinguish grounded answers, missing/conflicting information and explicit teacher requests. Trusted product capabilities include existing subject selection, saved chats and teacher messaging, without invented university facts or unsupported statuses. The existing response JSON and needsTeacher boolean contract are unchanged. An internal explicit-contact marker is stripped before persistence, like the existing missing-data marker. Old stored messages/flags are not rewritten.
4. Registration has a synchronous in-flight submit guard. Generic provider error mapping and all Auth policy/settings remain unchanged.
5. The prior metadata synchronization fix is retained and reverified. No duplicate session is created when reopening/continuing.

## Evidence

| Suite | Passed | Failed | Blocked | Skipped | Unverified |
|---|---:|---:|---:|---:|---:|
| All-route/shell browser sweep | 191 | 0 | 0 | 1 | 1 |
| Pending, retry and intercepted signup browser | 5 | 0 | 0 | 0 | 0 |
| Live authenticated grounded/capability/Thai browser | 3 | 0 | 0 | 0 | 0 |
| Title synchronization and resume browser | 5 | 0 | 0 | 0 | 0 |
| Live provider policy cases, synthetic context | 8 | 0 | 0 | 0 | 0 |
| Regression suite | 45 | 0 | 0 | 0 | 0 |
| Full live API acceptance | 30 | 0 | 0 | 4 | — |

These are separate suites with overlapping assertions, not unique-user counts. ESLint zero warnings, TypeScript, production Webpack build and whitespace checks pass. The full 13-route sweep covers 320/390/768/1024/1440px, with 185 route layout measurements plus five long multilingual pending-bubble measurements, zero horizontal document/container overflow, workspace light/dark, collapsed navigation and keyboard checks. API evidence includes ownership/isolation, request-ID replay and collisions, atomic persistence, rate limits and Realtime messaging. Tests retain dedicated synthetic fixtures; no records were deleted.

The prior prompt passed six of eight provider cases; capability failed and Myanmar numeric formatting initially failed the ASCII-only assertion. The corrected prompt passed eight of eight with Myanmar digit normalization. These are limited samples: fluent native-speaker quality across arbitrary prompts is unverified. The original reported English handoff error did not recur in the baseline opening-time sample; historical flags were not silently reclassified.

During browser-harness development, incomplete mock message timestamps caused a reconciliation fixture error; the real API always returns timestamps. An authenticated registration redirect and Next.js route-announcer timing also required test corrections. Initial reports are retained. Final reports above are direct full runs, not relabeled prior failures. No live signup was sent to exhaust Auth limits; the historical provider email-rate-limit trigger is now confirmed by the user-supplied dashboard Auth evidence; the intercepted 429 UI test separately verifies frontend mapping.

## Preservation, scope and privacy

Fresh before/after read-only checks match all **351** original records: categories 8 (`703e6715e1a16797c4e697e318824921`), knowledge_entries 40 (`c9b475c59a09792a2d817252682aa781`), keywords 303 (`6afe565a9ea425b195280bde28b4a308`). No Knowledge Base integration, database schema/migration, RLS, Auth policy or API contract changes. Credentials remained in private local configuration; no passwords, keys, HARs or browser storage snapshots were emitted. Screenshots show masked password fields only.

Current dashboard settings show confirmation OFF, custom SMTP OFF and 2 emails/hour. These current settings must not be projected backward onto the historical failures. The December 4 /signup (03:08:30, 03:10:18) and /recover (03:08:59) 429 email-rate-limit logs confirm the historical cause, with dashboard timezone unspecified. A frontend defect is not established. Student C login/workflows passed user manual testing after creation/confirmation at 03:13. Development success does not prove production confirmation or recovery delivery. No settings were changed.

## Artifacts and rollback

- `MANUAL_TESTING_VERIFICATION.json`: structured issue verdicts and test evidence.
- `MANUAL_TESTING_CHANGED_FILES.json`: complete remediation inventory, excluding previous unrelated worktree changes.
- `screenshots/manual-remediation/index.html`: before/after pending UI, failure/reconciliation, rate-limit mapping, live answers and route screenshots.
- `MANUAL_AUTH_INSPECTION.json`, `MANUAL_BROWSER_BEFORE.json`, `MANUAL_BROWSER_AFTER.json`, `MANUAL_LIVE_AI_BROWSER.json`, `MANUAL_TITLE_SYNC_BROWSER.json`, `MANUAL_AI_BEFORE.json`, `MANUAL_AI_AFTER.json`, `MANUAL_ROUTES_BROWSER.json`, `MANUAL_API_RESULTS.json`, `MANUAL_KNOWLEDGE_BEFORE.json`, `MANUAL_KNOWLEDGE_AFTER.json`.

Rollback only this remediation: stop the local app, archive current files, verify hashes in `MANUAL_TESTING_CHANGED_FILES.json`, then copy the three `.rollback` files under `rollback/manual-remediation/` to the student chat page, `src/lib/gemini.ts` and `src/components/auth/RegisterForm.tsx`. The copies preserve the already-fixed metadata event. No database rollback, record deletion or Git reset is needed. Rebuild and run regressions plus metadata/persistence browser tests. Test-only evidence-path options can remain; do not revert unrelated earlier stages.

## Required next action

Review and accept the Stage 4.1 development checkpoint. The historical Auth blocker is closed by confirmed provider email-rate-limit evidence. Production authentication configuration and end-to-end delivery remain separately gated in PRODUCTION_AUTH_WORK_PACKAGE.md. Review STAGE5_PROPOSAL.md before any Stage 5 work; durable title/rename changes and campus routing still need separate approval. No commit or push was performed.

Screenshot metadata initially retained the old default directory despite saving captures to the new directory. Paths were corrected to the actual files and every original SHA-256 was verified; original metadata is retained. Test outcomes were not changed.


## Stage 4.1 closing review

Targeted session warning diagnostics passed **5/5** on the unchanged application. A deliberately revoked test token returned refresh_token_not_found (400); getUser with no session returned AuthSessionMissingError (400). Fresh valid refresh, repeated logout and real browser logout/second-tab protected-route denial/relogin passed. These controlled warnings are expected test/session artifacts. The original individual warning events lack correlation details, so their exact attribution is unverified; no fresh-session application defect was reproduced. Global logout semantics were inspected and left unchanged.

Fresh read-only `STAGE41_KNOWLEDGE.json` again confirms 351 records and all three original hashes. The new diagnostic script passes ESLint. No application source changed in this closing review, so the existing 45-regression, production-build and broad browser evidence remains the prior verified build, not newly rerun results. Auth-only diagnostic sign-ins/refreshes/logout were performed on synthetic Student A; Student C evidence remains user-reported. No real-user account or application record was edited.

**Final verdict: Stage 4.1 development remediation PASS, ready for user acceptance; production authentication NOT VERIFIED.** Title/rename enhancements remain pending approval; campus routing remains deferred. Native mobile/assistive hardware, native-speaker language quality and live destructive submissions retain their prior limitations. Stage 5 and Knowledge Base integration are not started. Original pre-investigation reports are preserved in history/stage41/.
