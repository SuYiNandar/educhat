# Stage 5 — AI Chat Experience checkpoint

**Approved implementation complete; final verification evidence is in STAGE5_VERIFICATION.json. Stop for review.** Stage 4.1 is accepted for development. Production authentication/email delivery, Knowledge Base integration and Stage 6 remain separately gated. Manual renaming is not implemented because it requires a newly authorized backend operation.

## Implemented experience

- Centered **832px maximum reading column** on wide screens. Assistant responses use article presentation with EduChat identity, real persisted timestamps and consistent reading typography. User messages are compact, content-sized surfaces. Subject and derived conversation context stay in the header.
- Safe Markdown supports headings, paragraphs, emphasis, ordered/unordered lists, blockquotes, inline/fenced code, GFM tables and HTTP(S) links. Code/table content scrolls inside named keyboard-focusable regions rather than widening the document. No raw HTML, embedded media, unsafe protocols, credential-bearing URLs or model citations presented as verified sources.
- Copy response writes the actual persisted Markdown source to the Clipboard API and reports actual success or failure. No simulated copied state, HTML clipboard content or extra clipboard dependency.
- AI-only composer variant grows to 160px before internal scrolling, keeps the 4,000-character bound, has a compact labeled send control, preserves Enter/Shift+Enter and IME behavior, and uses existing safe-area/visual-viewport infrastructure. Direct-message composer layout is unchanged.
- Immediate user pending text, clear unconfirmed failure state and same-request-ID explicit retry remain. Local pending bubbles never write independently; the unchanged server persists user/assistant messages atomically. A synchronous send guard prevents overlapping submissions. Successful persisted IDs replace pending state through the existing merge path.
- Private drafts and unresolved request IDs are kept **only in bounded owner/session-scoped memory**, supporting client-side navigation without leaking into another account. They are not saved in localStorage, cookies, URLs or logs. They do not survive full page reload/browser closure. Confirmed responses clear the local draft/request; failed requests restore the draft.
- Reader-controlled scrolling follows the latest response while near the bottom, preserves position while reading earlier content, and offers Jump to latest. Reduced motion is respected; no fake streaming or Stop control was added.
- Empty conversations identify the actual subject, explain subject-only grounding and existing teacher messaging, and offer real subject-name-based questions. Clicking a suggestion fills/focuses the composer for review; it does not spend a model request or invent course facts.
- Transcript deletion uses the established ConfirmDialog with safe initial focus, trapping, Escape/restoration, busy/failure states and the existing endpoint. All browser destructive requests were intercepted. No live deletion was confirmed.

## Titles and approved-scope boundary

Shared deterministic display rules recognize conservative whole-message greetings in English, Thai and Myanmar. For blank/default/greeting stored titles, they select the first substantive saved user message in the earliest **12 user messages**, capped at 50 Unicode code points. Otherwise the real subject provides the fallback. Non-greeting/custom stored titles remain as supplied. The header, recent sidebar and paginated history use identical rules; no model call or database title write is added.

Live verification confirms a Myanmar greeting fallback, subsequent substantive title, sidebar/history synchronization without reload, reopening the same conversation, reload/login persistence, unchanged stored greeting title and zero direct session-table mutations. Display persistence comes from deriving again from authorized saved data, not from a newly persisted rename.

See [title limitations and separate rename design](STAGE5_TITLE_LIMITATIONS.md). A greeting-like external manual title has no origin marker; its stored value is never overwritten, but its display follows the greeting rule. After twelve greeting-only turns the bounded fallback remains. Normal non-greeting titles add no title read; greeting/default rows need one read of at most twelve user messages, within three sidebar/four history workers. No unbounded title scan or additional completion is introduced.

Manual Rename is absent rather than nonfunctional: students lack title UPDATE authorization and existing routes expose no rename operation. The separate ownership-checked backend design needs explicit approval; no schema, RLS, migration or API contract was changed to enable it.

## Verification evidence

Final build `T5R0AoDtgLO24cz2C8O7K`: **211 browser assertions passed, 0 failed, 0 blocked** across four overlapping suites (191 route/shell, 8 feature, 7 live title/resume/isolation, 5 prior-remediation checks). Regression tests **51/51**; API **30 pass, 4 intentional skips**; provider **8/8**. ESLint zero warnings, TypeScript, production build and dependency audit pass. There are **200 layout measurements** across route, Markdown and pending states with 0px unintended horizontal overflow. Chat reading width measured 832px in both themes; 14 chat contrast samples passed, minimum **7.2 : 1**. Hardware/assistive and intentional live skips below remain explicit.

Final direct reports distinguish pass/fail/blocked/skipped/unverified:

| Suite | Evidence |
|---|---|
| All 13 routes, five widths, workspace themes/shell/ownership/keyboard | STAGE5_ROUTES_BROWSER.json |
| Markdown/XSS, real clipboard success/failure, reading width, tables/code overflow, scrolling, composer/IME, drafts, confirmations | STAGE5_FEATURE_BROWSER.json |
| Real greeting/substantive titles, history/sidebar/reload/login, same-session reopening, cross-account denial | STAGE5_LIVE_BROWSER.json |
| All prior immediate-pending/retry/signup-mapping remediation checks | STAGE5_REMEDIATION_BROWSER.json |
| API/role/RLS boundary, atomic persistence, replay/collision protection, quotas and Realtime | STAGE5_API_RESULTS.json |
| Live provider grounding, handoff, capabilities, English/Thai/Myanmar, conflict/missing-data and injection cases | STAGE5_PROVIDER_RESULTS.json |
| Original before/after knowledge serialization hashes | STAGE5_KNOWLEDGE_BEFORE.json / STAGE5_KNOWLEDGE_AFTER.json |
| Client secret/password exact-value comparison | STAGE5_CLIENT_BOUNDARY.json |

ESLint, TypeScript, all regression tests and production Webpack build were run. Added regressions test actual Markdown rendering/security, supported greeting rules, stored custom titles, Unicode truncation, the shared title window, draft/request ownership and bounded title reads. Existing protected API/auth/ownership, persistence and migration regressions remain. Migration tests run only in disposable local PostgreSQL; no live migration was executed.

API acceptance was performed before the final presentation-only compact-bubble/focus-outline rebuild; all backend, API and auth bytes match the pre-Stage-5 manifest. The final production build was used for the full browser/feature/live/pending checks. Prior intermediate results are retained rather than relabeled: a harness expected the old recent-chat SELECT, a draft test initially used a full document reload instead of SPA navigation, and an initial live grounding assertion queried a lab time in an acceptance-code-only fixture. The assistant correctly refused to invent the lab time; the corrected test uses that fixture's actual teacher-provided acceptance code. Screenshot capture now waits for settled animation frames to avoid Chrome compositor artifacts during rapid resizing. Interrupted pre-final-build route reports are not counted as final passes.

## Security and data preservation

No database schemas, migrations, RLS, Auth/SMTP configuration, API contracts, Gemini prompt/model behavior, teacher pages or messaging subscriptions changed. Session loading verifies the trusted owner and rejects failed/unavailable reads instead of showing a false empty conversation. Lifetime guards prevent an old session's late fetch/response from being rendered after navigation. Student title reads remain authenticated, session-filtered and RLS-protected. New controls do not grant write access.

Both fresh read-only knowledge checks match the original baseline:

| Table | Count | Original hash, unchanged |
|---|---:|---|
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

**351/351 records**, original IDs/relationships/multilingual content unchanged. Dedicated synthetic sessions and acceptance fixtures from initial runs and reruns are retained. Each create/reopen/continue workflow checks its session-create count; deliberate additional test runs are not hidden cleanup or automatic duplicate creation. No existing records were deleted.

## Dependencies

Added **react-markdown 10.1.0** and **remark-gfm 4.0.1**, both MIT. The installed renderer supports React >=18 and is verified with React 19.2.4/Next 16.4.6. GFM supplies tables; no HTML parser, raw-HTML plugin, syntax highlighter, animation package or UI kit is added. The lockfile gained 96 package entries; no preexisting locked dependency version changed. Dependency audit returned zero known vulnerabilities. This is not a claim of zero future security risk or a measured bundle speedup.

The renderer uses explicit element/URL allowlists, skips HTML and omits images/media. Code remains escaped. HTTP(S) links open with noopener/noreferrer and an accessible new-tab hint. Tests exercise actual rendered script/image/unsafe-link payloads and long code/tables. Official parser guidance was reviewed: [react-markdown](https://github.com/remarkjs/react-markdown), [remark-gfm](https://github.com/remarkjs/remark-gfm).

## Screenshots, limitations and next gate

[screenshots/stage5/index.html](screenshots/stage5/index.html) contains actual same-conversation before/after images, new live title-workflow images and clearly labeled browser-only Markdown/empty/error fixtures, plus route/theme captures. Viewport captures are used after layout settles; they do not claim to show every off-screen message in a long transcript.

Physical mobile keyboard/safe-area behavior, real screen-reader hardware, cross-browser engines and broad native-speaker linguistic quality remain unverified. Desktop Chrome semantics/keyboard/reduced-motion/viewport tests are not a substitute. Live destructive submissions, signup email delivery and daily-100-request exhaustion remain intentionally skipped; production Auth is not certified here. Model samples are stochastic and cannot guarantee universal answer quality. The transcript retains its existing full-session message-read pattern; no new transcript pagination or speculative backend architecture is introduced.

Stage 5 stops at review. Manual rename needs the separately documented backend decision. No Knowledge Base integration, campus routing, production-auth configuration, Stage 6, commit or push has begun.

## Rollback

1. Stop the local app and archive current Stage 5 files/evidence. Do not reset the whole worktree to Git HEAD, which predates accepted work.
2. Verify every copy in STAGE5_ROLLBACK_MANIFEST.json against its recorded pre-Stage-5 hash. Restore only those listed source/test/dependency/documentation paths from the `.rollback` copies; they preserve accepted Stage 4.1 behavior.
3. Archive all new Stage 5-only source modules and tests listed in the inventory outside the source/test roots (or with a non-compiling .rollback suffix) before running the pre-Stage-5 suite. TypeScript includes source files even when they are not imported: do not leave the new Markdown imports in place when restoring the previous dependencies. Never delete live records. Restore the accepted dependency manifests and install from their lockfile if necessary.
4. Run the accepted regression/lint/TypeScript/build checks and relevant authentication, AI persistence, replay, metadata and messaging/browser tests. Restart the app. No database rollback or migration-history operation is required.

Rollback copies have a non-compiling `.rollback` suffix and were verified byte-for-byte against the start manifest. No application rollback was performed while preparing them.

## Stage 5.1 targeted correction — 5 December 2026

The gallery review found that earlier zero-overflow checks did not establish table readability. The inherited anywhere wrapping plus full-width table sizing crushed wide columns to 33–39px. Stage 5.1 restores intrinsic readable columns inside the scroll region: wide-fixture columns are now at least 301.9px and cells at most 37px tall, with zero document overflow. Ordinary tables retain at least 160px columns. Both themes/all five widths passed 42 targeted browser checks including table semantics, keyboard pan, full-title modal access, concise placeholder and code formatting/sanitization.

Full titles are available through the accessible Conversation details dialog; no rename/backend write was added. Spacing is tighter, the subject-specific long placeholder is removed, and fenced code has readable 14px formatting. Per-block Copy code is feasible frontend-only and documented as an assessment, not implemented.

See STAGE51_CHECKPOINT.md, STAGE51_BROWSER_BEFORE.json, STAGE51_BROWSER_AFTER.json and screenshots/stage51/index.html. Existing 51 regressions, ESLint, TypeScript, production build, 30 API checks and eight provider cases pass. Fresh read-only knowledge checks preserve all 351 records and original hashes. The earlier broad Stage 5 route sweep is retained as historical evidence, not relabeled as a fresh 5.1 sweep. No schema/migration/RLS/Auth/API changes, Stage 6, Knowledge Base integration, commit or push. Stop for targeted review.
