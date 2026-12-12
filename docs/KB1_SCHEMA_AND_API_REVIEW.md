# KB-1 schema and API review

## Owner-catalog closure — 6 December 2026

**This update supersedes the initial API-only catalog uncertainty below.** All860 supplied rows have been reviewed;728 scoped comparisons pass with0 failures. Current7 tables/38 columns/20 constraints/14 indexes/7 policies/4 function hashes and their queried privileges match the corrected target. No user-defined trigger exists in those7 selected tables. Knowledge counts/hashes and sequence values match the original baseline.

Migration-history relation absence is confirmed, but execution versions and the original005 receipt remain UNVERIFIED. Future-object defaults remain broad; current sequence ACLs/schema USAGE/role flags were not queried. No whole-database security claim is made. See [owner reconciliation](KB1_OWNER_CATALOG_RECONCILIATION.md), [comparison JSON](KB1_CATALOG_COMPARISON.json) and [review-only structural SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql). No SQL migration was executed.

Standalone KB-2 retrieval is safe under the verified existing SELECT boundaries and is authorized by the later KB-2-only request after this closure; schema/API/persistence/RPC changes remain unapproved. Earlier pending-owner statements describe the initial API-only investigation and are superseded by this section.

**Design proposal, not an approved migration or implemented API.** No SQL DDL, RLS, privilege or application contract changes were executed.

## Current constraint that prevents honest campus persistence

Fresh API metadata declares `ai_chat_sessions.subject_id` a **required UUID foreign key to subjects.id**. The actual handler requires a UUID `subjectId`; the current transcript loads `subjects(*)` and expects a real Subject. `ai_messages` and `ai_chat_requests` reference that common session. The request ledger requires student/session/message/attempt/status and caches the atomic response.

`conversations.subject_id` is nullable in the separate human messaging model. That does **not** permit AI campus sessions: those conversations require a real teacher participant and use different messages, policies and semantics.

The current session RLS target checks owner and trusted student role; the NOT NULL/FK constraints enforce an actual subject. Do not describe it as an enrollment or tenant model. Historical session deletion cascades to AI messages/requests; usage events survive session deletion and cascade on account deletion. Fresh exact constraint/ACL confirmation remains owner-pending.

## Options evaluated

| Option | Consequence | Recommendation |
| --- | --- | --- |
| Fake Campus subject | Misrepresents ownership and academic data; violates the requested boundary. | Reject. |
| Reuse arbitrary subject session | Pollutes teacher context, history and handoff; cannot provide scope isolation. | Reject. |
| Use human conversation with NULL subject | Requires a teacher, wrong authorization/message model. | Reject. |
| Make subject_id nullable without a discriminator | Ambiguous routing/authorization and fragile old clients. | Reject. |
| Stateless campus replies | Cannot preserve requested history, replay/atomic persistence or current ledger FK guarantees without further design. | Only a separately authorized prototype; not the target product. |
| Separate campus sessions/messages/requests | Strong physical separation, but duplicates ledger/security and requires shared global request-ID/quotas across two stores. | Alternative if owner requires physical separation; larger security/testing surface. |
| Shared AI sessions with explicit scope | Preserves one ledger, one student budget and atomic message model; requires careful compatibility guards. | **Recommended, subject to explicit approval.** |

## Proposed database change package

1. Add a session discriminator, e.g. `scope` with subject/campus values, defaulting existing/new legacy inserts to subject. Preserve all existing IDs and original column values.
2. Permit NULL subject_id **only for campus** with the logical invariant `(subject scope AND subject_id IS NOT NULL) OR (campus scope AND subject_id IS NULL)`. No fake subject and no unrelated existing subject reuse.
3. Keep student ownership and trusted-role RLS for both scopes. Review insert column privileges explicitly; give no authenticated direct message writes or session UPDATE privilege. Do not let teachers acquire student transcript access.
4. Retain the common request/usage ledgers and global request→student locking order, 90-second leases, six/minute and 100/rolling-day limits. Completion must revalidate owner/role and expected stored scope. Preserve legacy function signatures and subject replay response shape; design versioned campus wrappers/private shared atomic core only after exact live definitions are confirmed.
5. Add a message-source relation keyed by assistant message and knowledge entry, with ordering/language, actual used snapshot/fingerprint and actual retrieval time. Message deletion may cascade to its provenance; knowledge references should restrict accidental original-entry deletion. No change to the three original knowledge tables is required for retrieval or this relation.
6. Persist user turn, assistant turn, title, source references and cached replay response in **one database transaction**. Saving messages then making a separate HTTP call to save citations is not atomic. A citation failure must roll back the complete operation.
7. Expose only approved citation metadata through owner-scoped projections/DTOs. Withhold raw snapshot/debug columns from authenticated column grants. Creation/completion remains trusted server work with hardened, least-privilege routines, empty search_path, qualified names and revoked PUBLIC execution.

These are proposed fields/constraints, not claims that they already exist. Exact names, signatures, SQL, constraints, migration number and grants need a separately reviewed specification. No numbered migration file is created. Do not rerun 005 or rewrite its unverified receipt/history. Current migration history must be inspected, not assumed.

### Citation correctness

Use real integer entry IDs, not UUID assumptions. Validate each source against the selected active row/language and server retrieval set. Database completion can compare the actual source text to the expected retrieval snapshot and abort on drift. A source hash is evidence of content identity, not permission to bypass current status/access validation.

The model does not assign record IDs or provenance timestamps. Store the actual snapshot used; current record ID alone is insufficient when future data maintenance changes an answer. Public display is internal-reference attribution, not a fabricated URL or university endorsement. Do not use chat created_at as knowledge updated_at.

Adding source/freshness columns to the original knowledge tables would alter the protected whole-row hashes. Any future provenance maintenance should be separately approved and consider a sidecar relation; do not silently rebaseline the 351 records.

## Proposed API boundaries

Existing public contracts remain unchanged in KB-1. Proposed future routes, **all student-authenticated and approval-dependent**:

| Route | Purpose and guard |
| --- | --- |
| `POST /api/campus/chat-sessions` | Create an owned campus session; no subjectId fabrication. Server determines scope. |
| `POST /api/campus/chat` | Accept validated sessionId/requestId/message; read actual owner/scope, claim shared budget, retrieve, generate/fallback and complete atomically. |
| Campus transcript/history projection | Bounded cursor-based own-session messages and whitelisted source metadata; exact route/direct-RLS design needs approval. |
| Campus session deletion, if approved | Explicit owner and campus scope; destructive live submissions remain outside acceptance without separate authorization. |

Preserve subject `POST /api/chat-sessions`, `POST /api/chat` and current deletion response semantics for existing subject sessions. Add stored-scope guards internally so the subject generator cannot process campus context and vice versa. New campus response/source/fallback fields are a **new API contract proposal**, not permission to change existing responses.

Prefer the existing three-field chat request initially. If a requested-language field or other generation-affecting option is later added, update idempotency identity/fingerprint accordingly: the same request ID must not be replayed with a different effective request. Scope is derived from the stored session, not trusted from request JSON.

Campus fallback must distinguish insufficient/conflicting/stale evidence from provider/database failure and explicit contact intent. Do not map every missing campus answer to legacy needsTeacher. Verified related-office text is not an account ID or implemented office-messaging endpoint.

## Compatibility work required before first campus row

Audit all subject assumptions in session types, recent-chat projections, history pagination, title fallback, links, transcript props, deletion and handoff. Scope-aware links must use the stored authorized session data. Old clients querying all sessions otherwise route campus IDs to a subject-only page.

Deploy an approved compatibility reader before enabling campus writes. Default subject scope preserves existing inserts, but by itself does not make old history/sidebar rendering compatible with NULL campus subjects. New campus greeting fallbacks can say Campus Assistant; do not rename existing stored titles.

## Migration and rollback strategy

1. Obtain fresh owner catalog output and explicit schema/API/RLS approval. Resolve the original receipt/history uncertainty by inspection, not by marking migration 005 successful.
2. Take read-only knowledge baselines and an authorized snapshot of existing application IDs/original-column projections. A new scope column changes whole-row JSON shape; compare original projections rather than falsely claiming the entire extended row hash is unchanged.
3. Rehearse the proposed migration against a representative isolated copy. Validate existing/fresh installation behavior, locks, owner constraints, default grants and all replay/role-revocation/concurrency tests.
4. Use a guarded transactional, additive change. Explicitly revoke broad table/column/sequence/function defaults, including PostgreSQL17 MAINTAIN and column REFERENCES, then grant only reviewed operations. Check postconditions and original knowledge hashes before commit.
5. Deploy compatible readers, then enable separately approved campus writes. No knowledge row/ID/content maintenance is bundled.
6. On failure, disable new campus creation/generation and roll back to the **compatible** application version while retaining campus rows and evidence. Do not revert to an old client that treats every session as subject-bound.
7. A destructive schema rollback is only possible after proving no campus/evidence rows need retention, or after a separately approved preservation procedure. Never delete campus history, assign fake subjects, reset the database or drop data to force the old NOT NULL model.

All actions above are future proposals; none was executed during this audit.

## Concrete owner-reconciled contract — 6 December 2026

The authoritative scoped comparison is `KB1_OWNER_CATALOG_RECONCILIATION.md`. The live NOT NULL subject UUID and FK are confirmed. The structural expansion SQL is `KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql`, **for review only, not executed and not apply-ready**. It adds no campus write RPC; legacy finish rejects campus scope after locking the session. The shared claim/quota RPC is unchanged.

### Required future campus writer (specification only)

Proposed service-only `create_campus_ai_session(p_student uuid)` must be called only after server getIdentity confirms student role, with user.id supplied by the server, never request JSON. It revalidates the current profile role and creates a campus row with NULL subject. It must not be enabled before compatible readers are deployed. Alternatively an authenticated creation RPC requires a separately reviewed rollout gate; no client INSERT(scope) grant is proposed.

Proposed service-only `finish_campus_ai_request(p_request uuid,p_attempt uuid,p_text text,p_sources jsonb,p_answer_kind text)` must:

1. Lock the request, then current owner profile, then owned campus session in the established order. Verify pending attempt, trusted student role,90-second lease, nonempty bounded text and stored campus scope.
2. Accept only a bounded server-selected list (proposed cap3; a resource cap, not a confidence threshold). Validate positive real entry IDs, supported language, active status and exact answer/title/category/office snapshot against the selected source under share locks. Reject duplicates and drift. Source payload is server-only; model/client identifiers are never authoritative.
3. Insert user and assistant messages, source rows/snapshots and checksum, update title/time, and cache the complete response in ai_chat_requests in one transaction. Any failure rolls everything back. The snapshot checksum is not authorization or proof that model claims are correct.
4. Keep private source_snapshot/checksum fields off authenticated column grants; expose only approved citation fields through owner-scoped projections. Stored retrieval time is actual server retrieval metadata, never publication/verification time.
5. Return campus response `{scope:'campus',content,needsTeacher:false,userMessage,assistantMessage,sources,answerKind}`. answerKind distinguishes grounded/no_data/ambiguous/conflict/stale/out_of_scope/greeting/capability. Sources are actual internal references, without invented external URLs or updatedAt. Completed retries return exactly the cached response.

A private shared atomic implementation with subject/campus wrappers is an alternative to avoid duplicated validation. It is **not** implemented by the structural draft; the legacy guard must not be removed to fake campus support. Its exact SQL/signatures need KB-3/persistence approval and concurrency tests first.

### Proposed public contracts

- `POST /api/campus/chat-sessions`: authenticated student, empty body; returns whitelisted owned campus session metadata. Reject supplied studentId/subjectId/scope.
- `POST /api/campus/chat`: strict `{sessionId,requestId,message}` only; same UUID,1–4000-character and32KiB body limits. Reject client sources, scope and identity fields. Load actual owner/scope before shared claim; never invoke Gemini before rate/replay gating. No language parameter is added; explicit language request remains in the message until a separately reviewed payload-identity change.
- Approved campus transcript read: owner/student/campus validation, stable `(created_at,id)` cursor, bounded20-message page plus whitelisted source metadata. Exact transport path remains a contract decision before implementation.
- Existing subject create/chat response contracts remain unchanged. Existing generic owned-session DELETE can be reused for both scopes with its existing authorization/response; this supersedes the earlier optional separate campus-delete endpoint suggestion. No destructive live test is authorized.

Current source uses subject-only recent/history links and assumes a real Subject in the transcript. Add scope-aware projections, links and fallback labels before enabling new rows. Keep old-client rollback blocked once campus records exist unless a compatible reader remains available. No mutation of original knowledge rows or migrations001–005 is proposed.
