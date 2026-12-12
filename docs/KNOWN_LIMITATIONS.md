# EduChat known limitations — final UI baseline

5 December 2026. Statuses distinguish an implemented feature's limits from a confirmed defect or an unexecuted acceptance case. The current executed results and six verdicts are in `STAGE10_FINAL_ACCEPTANCE.md` and `STAGE10_VERIFICATION.json`.

## Release gates

| Item | Status | Required next evidence/action |
| --- | --- | --- |
| Production SMTP and sending domain | BLOCKED | Separate owner-approved setup and verified delivery. Last owner evidence: custom SMTP OFF and 2 emails/hour; current management configuration not accessible here. |
| Production email confirmation | BLOCKED | Current public settings report auto-confirm enabled. Production verification policy and delivery require explicit owner approval; development login success does not close this gate. |
| Delivered registration email/confirmation journey | UNVERIFIED | Controlled owned inbox, actual delivery/link exchange, invalid/expired/reused-link cases. No email was sent in this stage. |
| Password recovery | BLOCKED | Current app has no recovery request/reset UI or completed recovery callback journey. Separate scope and end-to-end delivery are required. |
| Production site URL/redirect allowlist | UNVERIFIED | Owner review of actual production origins and callback configuration. Local callback/routing tests are not production configuration evidence. |
| Fresh live catalog/history confirmation | UNVERIFIED pending owner results | Run `STAGE10_DATABASE_READONLY_VERIFICATION.sql`. Current application Secret API Key cannot inspect catalogs. Source hashes and effective authorization tests are separate evidence. |

The historical December 4 signup/recovery 429 cause is confirmed Supabase Auth email rate limiting. Configuration at the exact historical times remains unknown. Do not reopen it as an unidentified frontend defect or disable protections to make signup pass.

## Environment and accessibility limits

- Firefox's existing test binary does not launch in this runtime (profile-folder error); it is UNVERIFIED. No browser sandbox/security bypass is used. WebKit engine tests are not actual Safari/iOS/Android certification.
- Native Chrome UI control is unavailable to the computer-use interface (`cgWindowNotFound`). Both native-zoom probes left viewport metrics unchanged. Native browser-chrome zoom remains UNVERIFIED; 200% CSS text sizing and 320px reflow are separately tested.
- Physical iOS/Android keyboards, hardware safe areas and hardware screen readers/assistive technology remain UNVERIFIED. Viewport resizing, semantics, axe and keyboard tests do not certify physical-device behavior or full WCAG compliance.
- Axe's original incomplete results are retained. Stage 10 corrects the unsupported language-container label, closed-menu ID references and the labelled code-block group. Current contrast incompletes receive targeted manual color/overlay review; that does not certify every possible state, browser or assistive configuration.
- Transparent metric-card navigation links and two-line preview clamping can make axe unable to infer a background. The targeted review records the real colors, confirms transparent overlays and preserves full conversation access; no production error handling or axe rule was disabled.
- Stage 9's WebKit raw runtime guard failed. Stage 10 reproduces all 14 messages during controlled document replacement, alongside cancelled prefetches; classified unexpected errors are zero. Normal user-navigation checks are separate. Raw failures are preserved; no application error suppression was added.

## Product and data limits

- Campus Knowledge Base retrieval is not integrated. The351 original rows are preserved, not consumed as a newly connected campus assistant. Missing campus information may still route toward the subject teacher; this is the approved current scope.
- Previously saved messages, stored titles and handoff flags are not retrospectively rewritten. Historical test conversations can retain earlier decisions; current-response tests are separate.
- AI quality/grounding/injection checks are representative samples. They do not prove comprehensive injection resistance, institutional correctness for arbitrary questions, or native-speaker quality across all English/Thai/Myanmar responses.
- AI is non-streaming. No fake streaming, Stop, citations, online/typing/delivery status, enrollment/progress, admin portal, voice, media or uploads are supported.
- Greeting-aware titles are derived from a bounded first 12 saved user messages and 50-code-point display limit. Stored titles are not rewritten; manual Rename is deferred and needs backend authorization/contract scope.
- Copy response is implemented. Individual Copy code remains a documented frontend feasibility assessment, not an existing control.
- Draft/request state survives client navigation in bounded owner/session-scoped memory. Full reload/browser closure loses unsent drafts; saved messages remain durable. No private draft storage was added to localStorage/cookies.
- Session creation has no backend idempotency token. Pending double activation is blocked; uncertain creation acknowledgment still calls for checking history before deliberate retry. No automatic duplicate retry was introduced.
- Conversation history retains bounded per-page preview reads and a bounded worker pool. Inbox preview/unread reads and thread catch-up retain their existing patterns. No aggregation backend or speculative performance architecture was added.
- Dedicated synthetic subjects/information/sessions/messages and request/usage test effects are retained. Counts may increase between screenshots. They are actual authorized records, not fabricated analytics; no cleanup or deletion is performed to beautify evidence.

## Intentionally skipped live scenarios

Successful destructive submissions, actual public signup/email delivery and exhausting the daily 100-request quota are skipped. Destructive UI states use intercepted fixtures; local SQL/security regressions use disposable databases. The full API-only suite's browser-workflow skip is retained verbatim and supplemented by separate real-browser suites.

## Historical database incident

Migration 005's target was independently verified by the owner as `TARGET_SATISFIED_RECEIPT_UNVERIFIED`. Its original temporary preservation receipt is still unverified; no migration success/history entry is invented. Do not rerun 005, create 006, reset sequences or delete retained data. Existing broad Supabase default ACLs remain a future-object review concern: explicitly revoke/grant least privilege for every separately approved new object, including function EXECUTE and PostgreSQL 17 maintenance privileges. No privilege change is performed here.

## Performance limits

Local request/timing, CLS, heap, DOM/listener and subscription observations are bounded samples. Initial-document LCP is not authenticated SPA-route LCP. No forced-GC/long soak, dedicated React commit profiler, production load test, memory-leak absence or production speed certification is claimed. Existing Auth checks and recovery polling remain enabled.

Stop for owner review. Production authentication, environmental acceptance and Campus Knowledge Base work are separate packages; none begins automatically.
