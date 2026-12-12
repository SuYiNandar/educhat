# Manual-testing issue ledger

4 December 2026. Manual observations take precedence over an automated pass count. This checkpoint does not authorize Stage 5 or Knowledge Base integration.

| # | Finding | Classification | Final status | Reproduction and evidence |
|---|---|---|---|---|
| 1 | Registration rate limit | Confirmed Supabase Auth email-rate-limit configuration/operations issue; frontend defect not established | **Confirmed; production work deferred** | User-confirmed December 4 dashboard Auth logs show /signup 429 at 03:08:30 and 03:10:18, and /recover 429 at 03:08:59, each email rate limit exceeded. Current development authentication passes; historical confirmation/SMTP/quota settings remain unverified. |
| 2 | Recent title stale after first response | Synchronization bug | **Already Fixed and Verified** | Earlier pre-fix run reproduced saved response plus stale title. Current production build passes immediate sidebar refresh, history invalidation and correct title/preview without reload. |
| 3 | Resume saved conversations | Functional verification / navigation | **Already Fixed and Verified** | Current real browser opens from history, loads previous messages and continues the same session; recent link is checked without reload. Existing full route/shell runner verifies navigation from recents. One create request in the full create/reopen/continue flow; zero creates in the additional live AI continuation test. |
| 4 | Submitted text waits in composer | UX defect | **Fixed** | Before screenshot: composer retains text, no pending bubble. Now text immediately moves to a clearly unsaved bubble; composer clears; failed acknowledgment restores the draft; explicit retry reuses its request ID and reconciles by persisted IDs. Atomic backend persistence unchanged. |
| 5 | Unnecessary teacher handoff | Prompt decision defect / model variability | **Fixed** | Original prompt mandates teacher referral for missing information; boolean UI follows the persisted marker. Exact historical English false-positive cannot be attributed without its original response. New synthetic and actual browser 09:30 answers have needsTeacher=false and no associated teacher button. Missing/conflicting data and explicit teacher requests remain distinguishable. |
| 6 | Assistant denies known messaging capability | Prompt capability omission | **Fixed** | Old live-provider capability case failed. Current provider and live browser accurately explain Teacher messages and Chat with Teacher without an uncertainty marker. Product facts are separate from institutional reference data. |
| 7 | Repetition, apologies, multilingual tone | Prompt quality defect / ongoing linguistic QA | **Fixed** (bounded policy remediation) | Prompt now requests direct grounded answers, no routine follow-ups/excess apologies, latest-message language and natural Myanmar. English/Thai/Myanmar provider samples pass factual/marker checks. Naturalness across all prompts is not proven; native-speaker review remains unverified, not a claimed automated pass. |
| 8 | Duplicated response indicators | UX/accessibility defect | **Fixed** | Before: three typing dots plus composer generation status. Now no transcript dots; a single live response status remains in composer. Unsaved-bubble text is a persistence label, not fake streaming; disabled Send retains its action spinner. |
| 9 | “hi”/“hello” titles; renaming | UX enhancement / planned feature | **Pending Approval** | Current database finish function assigns first 50 message characters when title is New Chat. This deterministically creates greeting titles. No rename endpoint or UI exists. Proposal and impact below; no implementation. |
| 10 | Library questions route to subject teacher | Knowledge Base/routing planned feature | **Deferred** | Synthetic missing-library case reproduces unavailable context and needsTeacher=true. This is a subject-only assistant; no campus source/routing exists. Prompt avoids claiming teacher is a campus authority, but existing boolean handoff remains. KB/routing work needs separate approval. |

## Registration investigation — historical cause confirmed

The project owner completed the dashboard investigation and supplied the following confirmed Auth log evidence for **December 4, 2026**, retaining dashboard-displayed timestamps:

| Dashboard time | Endpoint | HTTP | Error |
|---|---|---:|---|
| 03:08:30 | POST /signup | 429 | email rate limit exceeded |
| 03:08:59 | POST /recover | 429 | email rate limit exceeded |
| 03:10:18 | POST /signup | 429 | email rate limit exceeded |

**Confirmed root cause: Supabase Auth email rate limiting.** A frontend defect has not been established. The current generic frontend error mapping correctly presents a provider rejection without exposing account existence. The in-flight submit guard is defensive hardening, not evidence that duplicate frontend requests caused the incident.

Times are dashboard-displayed values: their timezone was not supplied, so they are not converted or assumed to be UTC or Asia/Bangkok. The source is the user's completed dashboard/log investigation; these historical logs were not independently fetched by the agent. Original pre-investigation documentation is preserved under `history/stage41/`.

### Current configuration, distinct from historical configuration

User-verified current dashboard screenshots show signup ON, Confirm email OFF, Email provider enabled, Custom SMTP OFF, email limit **2/hour**, signup/sign-in limit **30 requests per 5 minutes per IP**. The prior public settings inspection independently exposed mailer_autoconfirm=true. None of these settings was changed by this task.

**Configuration at the exact failure times is unverified.** In particular, do not assume today's Confirm email OFF setting, SMTP choice or numeric quotas applied to those historical events. The logs establish an email-rate-limit rejection; they do not establish the complete historical configuration or why an email-send path was requested during signup. The recover event independently confirms an email-sending endpoint was also rejected.

Student C existed and was created and confirmed at **03:13** (dashboard time) and subsequently passed student authentication/application workflows, as manually verified by the user. This is accepted user-reported development evidence, not a new automated test or proof that a confirmation email was delivered. Successful login with confirmation OFF does **not** establish production signup confirmation or password-recovery email delivery.

The exact historical cause is no longer a Stage 4.1 blocker. Production SMTP, verification and email-flow readiness remain a separately approved work package: [production authentication plan](PRODUCTION_AUTH_WORK_PACKAGE.md). Do not disable rate limits or verification, resend repeatedly to exhaust quotas, or infer a production readiness pass from current development login.

Official references: [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits), [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Auth audit logs](https://supabase.com/docs/guides/auth/audit-logs).

## Refresh-token and logout-session warning review

Current AccountMenu calls signOut() without a scope; the installed SDK defaults to **global**. That intentionally revokes refresh tokens for other sessions of the same account. Concurrent browser/SDK acceptance runs against a shared synthetic account can therefore encounter stale revoked tokens. SDK getUser without any session returns AuthSessionMissingError; that alone is not evidence of a broken authenticated flow. The installed SDK treats recognized already-signed-out conditions as a successful sign-out. No scopes, cookie handling, error suppression or security settings were changed.

Fresh targeted verification (`STAGE41_SESSION_REVIEW.json`) passed **5/5**: valid login/refresh/identity, local logout, deliberate revoked-token rejection, repeated logout/empty-session handling, and real browser logout/second-tab denial/relogin. Deliberate refresh after revocation returned HTTP 400 `refresh_token_not_found`; signed-out getUser returned HTTP 400 `AuthSessionMissingError`. No refresh loop or normal-flow application defect reproduced.

**Classification:** expected artifacts in the controlled revoked/empty-session scenarios; no confirmed reproducible application defect. The original additional warnings were not supplied with codes, timestamps and request/session context, so their individual attribution remains unverified. A repeat during a fresh valid session, a refresh loop, retained protected access or a stuck logout would require reopening investigation. Do not dismiss every future warning as harmless or change global/local logout semantics without a deliberate decision.

References: [sign-out scope](https://supabase.com/docs/guides/auth/signout), [SSR refresh guidance](https://supabase.com/docs/guides/auth/server-side/advanced-guide), [Auth error codes](https://supabase.com/docs/guides/auth/debugging/error-codes).

## Title proposal — approval required

Use a deterministic greeting-aware display fallback such as “{Subject} · New conversation” until a substantive question is saved. Prefer a concise first substantive question over a greeting. Do not introduce another model call solely for titles. Offer accessible manual Rename with length validation, pending/error states and metadata refresh.

The existing title column can hold renamed titles: a schema change is not inherently necessary. Durable automatic behavior currently lives in `finish_ai_request`, so changing it would require a separately approved guarded database-function change/migration. Alternatively a display-only fallback can avoid a schema/API change but will not alter the stored title or select a later substantive question. Durable manual renaming requires an authorized server operation (for example a separately approved PATCH route), student ownership validation and consistent recents/history invalidation. That is an API contract addition and is not approved here. No endpoint, database function or title record was modified.

## Decision gates

- Stage 4.1 development remediation: PASS for review; historical signup diagnosis is confirmed.
- Production authentication: separate unapproved work package; current development configuration is not a production email-delivery acceptance.
- Pending approval: greeting-aware title behavior and manual renaming, after choosing display-only versus durable scope.
- Deferred: campus Knowledge Base/routing. Do not add general campus endpoints, embeddings or retrieval.
- Unverified: physical mobile keyboard/safe-area and screen-reader hardware; native-speaker assessment of broad Myanmar/Thai naturalness; production signup confirmation/recovery email delivery and destructive submissions.
