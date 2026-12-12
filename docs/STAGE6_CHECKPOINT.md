# Stage 6 — Student–Teacher Messaging checkpoint

5 December 2026. **Implementation and verification complete; stop for review.** This is development acceptance evidence, not production email or physical-device certification. No Stage 7 or Knowledge Base integration begun.

## Implemented experience

The four existing messaging routes now compose one role-aware MessagingWorkspace with shared ConversationInbox and MessageTranscript. Existing paths, conversation IDs, deep links and browser Back behavior are retained. At 1280px and above, the existing global sidebar is followed by a 320px conversation list and the selected thread/selection prompt. Below that breakpoint, inbox and conversation routes show one pane; the conversation has an explicit Back action. No duplicate visible application sidebar was added.

Inbox rows show authorized participant names, real subject context, the latest persisted message, actual relative timestamps, real unread counts and active-conversation state. Local NFC-aware search covers names, subjects and loaded previews; All/Unread filters operate only on the owned conversation set. Unknown count/preview reads remain explicitly unavailable rather than becoming a fabricated zero or empty preview. Loading, query failure, empty collections, no unread rows and no search matches are distinct. Refresh/retry is functional.

The transcript uses escaped plain text, distinct incoming/outgoing surfaces, real timestamps, local-date separators and consecutive-sender grouping within five minutes on the same local day. Long names, subjects and English/Thai/Myanmar messages wrap within their containers. Reading earlier messages preserves position; Jump to latest is available. No message HTML or auto-linked unsafe content is executed.

The existing auto-growing composer is reused, including the 4,000-character limit, Enter/Shift+Enter, Thai/Myanmar IME protection, safe-area support and accessible labels. A synchronous in-flight guard prevents duplicate submits. Stable client message IDs survive explicit retries; uncertain writes reconcile by exact ID, conversation, sender and content. Only acknowledged persisted data is merged into the transcript. A failed acknowledgment says “Send not confirmed,” retains the draft and does not falsely claim that no server write happened. Drafts/unresolved IDs use existing bounded owner/session-scoped memory under a DM namespace; no new localStorage/cookie/URL persistence or backend draft storage.

## Realtime and ownership

- Owned inbox queries use explicit student_id/teacher_id filters plus existing RLS. Nested profile projections contain only id/full_name. Search/filtering never queries arbitrary users or another account's messages.
- Metadata is paginated in 500-row reads; preview and unread queries run in four workers. Last-message reads are limit(1); unread reads are exact HEAD counts excluding the current sender. The existing per-conversation read pattern is retained rather than adding a backend aggregation API. Large-inbox latency was not benchmarked as a performance improvement.
- Inbox subscribes to the existing conversations/direct_messages publication, with coalesced refresh, visibility/focus/network catch-up and periodic refresh. Message subscribers remain conversation-filtered and merge by persisted ID.
- Transcript catch-up keeps 500-row pagination, reconnect snapshots and the existing 15-second fallback. Read updates remain recipient-only and is_read=false-filtered; successful reads and messages refresh inbox/global teacher counts. Read flags are used for unread navigation, **not displayed as read receipts**.
- Selected-conversation metadata must match the trusted participant before the transcript subscription activates. State/lifetime guards prevent stale data or late sends from crossing account/conversation boundaries.
- A transient getUser/network failure previously cleared the trusted profile without a network-return revalidation path, which could strand a reconnecting view. useUser now revalidates through getUser and the permitted profile SELECT on online/focus, with a transient-failure retry. It remains fail-closed on error; no cached profile, fake session, JWT decoding shortcut or Auth policy change was introduced. Unit and injected browser recovery tests prove the failure/authoritative-recovery sequence.

## Timestamp investigation

Stored ISO/timestamptz values are untouched. The previous formatTime already used the runtime's default timezone; en-US controlled presentation, not an explicit timezone conversion. The original historical discrepancy lacks a correlated stored value/browser timezone, so its individual cause remains unverified. Do not claim a database timestamp defect was established or repaired.

The new messaging formatter consistently uses the browser's resolved timezone and locale. Conversation Details identifies that timezone. Known `2026-12-05T03:00:00Z` fixtures render **10:00 AM in Asia/Bangkok** and **03:00 AM in UTC** in the tested en-US browser contexts. Local date-boundary/grouping tests also pass. This demonstrates intended presentation without manually adding hours, changing stored data or forcing Bangkok time for remote users. Users should check browser/OS timezone when local expectations differ.

## Verification

Final build `FfVPu6XKnQ2jIqb0HKDM5`: **274 browser assertions passed, 0 failed, 0 blocked** across the listed overlapping suites. Actual incoming/outgoing/inbox/timestamp contrast was sampled in both themes (minimum 6.29:1).

| Suite | Passed | Failed | Blocked | Skipped | Unverified |
|---|---:|---:|---:|---:|---:|
| All-route/shell browser sweep | 191 | 0 | 0 | 1 | 1 |
| Actual separate student/teacher messaging | 10 | 0 | 0 | 0 | 0 |
| Actual rendered message/inbox contrast | 2 | 0 | 0 | 0 | 0 |
| Browser-only messaging/error/timezone fixtures | 16 | 0 | 0 | 0 | 0 |
| Accepted AI table/title/code regression browser suite | 42 | 0 | 0 | 0 | 0 |
| Actual AI title/resume/isolation regression | 7 | 0 | 0 | 0 | 0 |
| AI pending/retry/signup-mapping browser fixtures | 5 | 0 | 0 | 0 | 0 |
| Actual saved AI-to-teacher handoff, repeated same destination | 1 | 0 | 0 | 0 | 0 |
| Regression suite | 59 | 0 | 0 | 0 | 0 |
| Full authenticated API acceptance | 30 | 0 | 0 | 4 | — |

Assertions overlap; totals are not unique user journeys. API acceptance preceded the final client-only name-wrapping/identity-recovery rebuild; all backend/API/auth-server/migration bytes match the start manifest. Current-build live browser tests exercise the actual direct-message operations and recovery paths. The 13-route sweep covers 320/390/768/1024/1440px, light workspace routes, dark workspace routes, system preference/persistence, desktop collapsed navigation, keyboard/drawer/ownership and reduced-height/long-text cases. There are 185 route measurements plus ten messaging stress measurements with zero unintended document/container horizontal overflow. The 42 AI readability checks preserve the accepted wide-table behavior; zero overflow is not used as a substitute for readable content.

ESLint zero warnings, TypeScript, all 59 regressions, production Webpack build and dependency audit pass. No dependencies changed. New regressions cover owner-bound inbox queries/search, unavailable versus zero/empty data, permitted profile fields, exact-ID lost-write reconciliation, timezone/date/grouping and fail-closed identity recovery. The profile SELECT guard now also checks centralized string projections; redundant old query count assumptions were updated without permitting forbidden fields.

The actual browser messaging run uses separate authorized Student A and Teacher A contexts. It verifies a received Realtime frame, real preview/unread increment, recipient read clearing and the global badge against its authorized HEAD result, teacher reply, literal HTML text safety, offline missed-message recovery without page reload, lost acknowledgment, synchronous double submit, explicit same-ID retry, persisted deep links/Back and Student B/Teacher B denial. These are live-account checks; synthetic messages are retained.

Browser-only fixtures use intercepted responses for long names/content, grouping/date boundaries, unknown counts, empty/search/error states and transient identity failures. They are **not** evidence of backend access authorization. Known timezone values are compared in separate Bangkok and UTC browser contexts. No fixture message write or fake read-update is forwarded to the database. Real isolation/write authorization is verified separately by the live/API suites.

Initial evidence is preserved: incoming author labels lacked wrapping and caused internal horizontal overflow under long-name fixtures; the fix adds wrapping at that boundary. An offline run exposed missing identity recovery, which is now explicitly revalidated. The broad harness initially assumed a single Loading region and failed at wide two-pane routes; it now waits for all independent loaders. Earlier results are not relabeled as passes. Final screenshots wait for inbox and transcript loading to finish.

## Security, data and artifacts

No schemas, migrations, RLS, authentication policies, Supabase/SMTP settings or API contracts changed. Existing teacher management ownership, Gemini requests, atomic AI persistence, replay/rate limits, Markdown sanitization, display-title derivation/full-title access and direct-message permissions remain. No backend-dependent renaming added. Secret/password boundary checks compare values privately against built client chunks; no credentials, HARs or browser storage snapshots are printed or saved.

Fresh read-only checks preserve all **351 original knowledge records and hashes**, IDs, relationships and multilingual content:

| Table | Records | Original hash |
|---|---:|---|
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

See STAGE6_VERIFICATION.json and STAGE6_CHANGED_FILES.json for structured scope/evidence and the complete stage inventory. screenshots/stage6/index.html contains native-resolution student/teacher before-and-after views of the **same conversation**, plus separately labeled fixtures and route captures. Dedicated synthetic conversations can contain additional verification messages after the baseline; no messages were deleted to match an image.

The reused AI live harness initially refreshed its existing Stage 5 raw report/captures. The current run is copied into dedicated Stage 6 evidence and output-path options now prevent that in future. Those refreshed raw files are identified in this stage's inventory and must not be mistaken for immutable original Stage 5 captures. Earlier Stage 5 summary results remain historical.

## Limitations and remaining gates

- Physical mobile keyboard/safe-area behavior and screen-reader hardware remain unverified. Desktop emulation/semantics/keyboard checks are not a full accessibility certificate. Firefox/Safari and broad native-speaker linguistic review were not performed.
- Drafts/replay metadata persist through client-side navigation in memory, not full reload/browser closure. The transcript retains the existing full catch-up snapshots and paginated API reads; no server-side history cursor or inbox aggregation endpoint was introduced.
- Original historical timestamp-warning attribution remains unverified; current known-value/browser-zone behavior passes. Production email confirmation/recovery remains a separate unverified work package.
- Live signup/email delivery, daily-100-request exhaustion and destructive actions remain intentional skips. API visual-form skip is covered separately by browser suites, not silently relabeled.
- No online presence, typing indicators, read receipts, attachments, voice/video calls or message edit/delete controls. Such features require separately approved protocol/storage/authorization/retention decisions and are not part of this implementation.
- No Stage 7, Knowledge Base integration, authentication-setting changes, commit or push. Stop here for review.

## Rollback

Archive current Stage 6 files/evidence. Restore only changed existing files from the hash-verified copies listed in STAGE6_ROLLBACK_MANIFEST.json. Archive new Stage 6 source modules and tests outside the TypeScript/test roots before running the pre-Stage-6 suite, since unused source is still typechecked. No dependency restoration/install is needed: manifests are unchanged. Run accepted lint/type/regression/build and key messaging/AI browser checks, then restart locally. Do not Git-reset unrelated accepted work, reset the database, delete messages or rewrite migration history. No database rollback is required.


## Stage 6.1 follow-up correction — 5 December 2026

Manual review correctly identified unreadable long-name presentation and suspect duplicated AI capture layers despite the earlier passing checks. The original evidence above is retained; consult STAGE61_CHECKPOINT.md, STAGE61_VERIFICATION.json and screenshots/stage61/index.html for the current targeted checkpoint. The old AI full-page captures do not establish a duplicated live DOM. Normal visible Chrome was tested before application changes, after a persisted response, and after reopening; settled replacement captures include the composer. The exact historical raster trigger was not reproduced.

The ordinary long-content fixture warning was an accidental mocked CORS/header omission, not the later explicitly selected 503 fixture. Runtime isolation proves both omission and recovery; production partial-error handling is retained. The original fixture suite passed structural checks but did not adequately constrain name height or assert healthy screenshot count state. Stage 6.1 adds those checks and keeps the initial short-viewport test timing failure as separate evidence. No historical failure is silently relabeled.
