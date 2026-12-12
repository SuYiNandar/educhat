# KB-1 architecture recommendation

## Owner-catalog closure — 6 December 2026

**This update supersedes the initial API-only catalog uncertainty below.** All860 supplied rows have been reviewed;728 scoped comparisons pass with0 failures. Current7 tables/38 columns/20 constraints/14 indexes/7 policies/4 function hashes and their queried privileges match the corrected target. No user-defined trigger exists in those7 selected tables. Knowledge counts/hashes and sequence values match the original baseline.

Migration-history relation absence is confirmed, but execution versions and the original005 receipt remain UNVERIFIED. Future-object defaults remain broad; current sequence ACLs/schema USAGE/role flags were not queried. No whole-database security claim is made. See [owner reconciliation](KB1_OWNER_CATALOG_RECONCILIATION.md), [comparison JSON](KB1_CATALOG_COMPARISON.json) and [review-only structural SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql). No SQL migration was executed.

Standalone KB-2 retrieval is safe under the verified existing SELECT boundaries and is authorized by the later KB-2-only request after this closure; schema/API/persistence/RPC changes remain unapproved. Earlier pending-owner statements describe the initial API-only investigation and are superseded by this section.

**Proposal only. No retrieval, provider, persistence or UI integration has been implemented.** KB-2 requires explicit approval. Database/RLS/new API proposals below require a separate approval before execution.

## Existing pipeline to preserve

The actual subject flow is:

1. `POST /api/chat-sessions` authenticates through `getIdentity`, requires a trusted student role and a UUID `subjectId`, then creates an owned subject-bound session.
2. `POST /api/chat` validates sessionId/requestId UUIDs and a trimmed 1–4000-character message; the streamed JSON body is capped at 32768 bytes.
3. The session is read through the authenticated Supabase client with owner filtering. `claim_ai_request` enforces trusted role/ownership, global request locking before per-student budget locking, payload/session replay identity, attempt leases and shared limits.
4. Subject context uses that session's subject only, up to 100 information rows (101 detects overflow), maximum 48000 context characters. The latest 20 history messages are ordered back into chronology; provider history has a separate 32000-character budget.
5. Gemini treats reference/history/user content as untrusted and trusted product capabilities separately. It uses up to three attempts and configured model candidates, a 45-second provider deadline, bounded per-call timeout/backoff and sanitized errors. Output is nonempty and at most 12000 characters; generation is not streaming.
6. Service-only `finish_ai_request` locks/revalidates the pending attempt, current student role and session ownership. It atomically writes the user/assistant pair, session title/update and cached replay response. The lease is 90 seconds. Usage events enforce six claims per rolling minute and 100 per rolling day, including failed attempts as currently implemented.
7. The browser reconciles persisted IDs with a local pending message, retains retry IDs/drafts, and emits `educhat:history-changed` after success. History and sidebar refresh; teacher handoff uses the selected subject's actual teacher.

Code evidence: `src/app/api/chat*/`, `src/lib/auth/authorization.ts`, `src/lib/api/validation.ts`, `src/lib/gemini.ts`, `src/hooks/useShellData.ts`, `src/lib/student/`, student chat page and migration 005's guarded functions. Current deployed definitions cannot be freshly inspected through the available API; preserve the accepted recovery evidence and obtain owner catalog hashes before migration work.

The server prompt/history is bounded. The current subject transcript UI still fetches all messages in one owned session; do not copy that unbounded query into a new campus transcript. Any shared pagination refactor is a separately tested change, not KB-1 work.

## Recommended scope separation

Use **two explicit assistant contexts**, retaining the subject flow and introducing campus flow only after its contract/persistence approval. Stored session scope is authoritative; client text, query parameters, model output and keywords cannot change it.

```mermaid
flowchart TD
  U[Authenticated student and validated message] --> S[Load owned session and stored scope]
  S --> Q[Shared claim, replay and student quota gate]
  Q --> B{Stored scope}
  B -->|subject| T[Only selected subject and teacher information]
  B -->|campus| K[Active campus entries and keyword evidence]
  T --> G[Scoped trusted instructions and untrusted reference data]
  K --> D[Evidence sufficiency and ambiguity decision]
  D --> G
  G --> P[Existing bounded Gemini transport or safe fallback]
  P --> F[Atomic scoped completion and provenance]
  F --> V[Validated response DTO and existing pending reconciliation]
```

A campus session must never read private conversations or search unrelated subject information. A subject session must never silently become a campus session. An ambiguous request may offer a functional navigation choice or ask a clarification; it must not create another session, send a message, or change context without an authorized user action.

## Explainable keyword baseline for KB-2

Start with a small server-only repository and pure retrieval logic, not embeddings or an external search service. Read explicit approved fields from the existing three tables, require `status = 'active'`, check relationships and enforce expected bounded dataset sizes. Distinguish repository errors from a successful search with no evidence. Do not concatenate user input into SQL or REST filter syntax.

Comparison design:

- Preserve originals; normalize comparison copies with NFC and reviewed whitespace handling. Case-fold English without removing Thai/Myanmar marks. Do not assume every space or zero-width character is disposable.
- Search phrases across all language tags; use language preference as an explainable feature, not a hard exclusion. Map database mm to internal my.
- Give whole/exact phrase evidence priority. English partial matches require word-aware boundaries; Thai/Myanmar require phrase/grapheme-aware handling and evaluated segmentation, not English `\b` or whitespace tokenization alone.
- Combine distinct matched evidence, deduplicate by entry ID and avoid counting the same phrase repeatedly merely because it has several language tags.
- Return deterministic ordered candidates, matched keyword IDs/phrases, match class, category, actual answer fields/office and a stable tie-break. A stable ID tie-break provides reproducibility, not permission to treat an ambiguous first result as correct.
- Handle the 12 known collision groups explicitly in labels. Multi-result relevance and answer sufficiency are separate decisions. Do not invent percentage confidence or uncalibrated fallback cutoffs.

Initial reads can be bounded per request; 40 entries and 303 keywords do not justify a new search index or dependency. Tune only after labeled measurements. If caching later becomes necessary, cache only authorized shared campus data with an explicit dataset fingerprint/invalidation strategy. Never cache per-student identity, history or subject context globally. No new sidebar polling or Realtime channel is needed for this static audit dataset.

Internal retrieval result concept, not an implemented/public contract:

`entryId, categoryId/name, title, preferredAnswer, answerLanguage, relatedOffice, matchedKeywordIds, matchClass, rankingFeatures, evidenceSufficiency, datasetFingerprint`.

All fields derive from actual data or explicitly named computation. `rankingFeatures` is not factual confidence. No source URL, publication date or verified-office capability is synthesized.

## Grounded generation for KB-3

Keep a campus-specific trusted instruction set alongside the existing subject instruction set; share provider transport only through a tested internal boundary. The current subject prompt intentionally limits facts to teacher data, so simply appending campus rows to it would contradict its scope.

Reference blocks must be serialized as untrusted data, with bounded top candidates and only relevant language answers. Preserve official strings/numbers as stored while acknowledging the dataset's verification limits. Explicit requested language takes precedence; otherwise use the latest turn and conversation context. Missing-language fallback must be identified rather than pretending a stored translation exists.

The flow must distinguish: supported complete answer; partial/missing evidence; unresolved conflict; ambiguous scope; provider/database outage; and explicit contact request. A high keyword match is not evidence that an announcement is current. Rows 37–40 cannot authorize unimplemented product capabilities. Trusted supported-function facts take precedence over source capability prose.

Do not overload legacy `needsTeacher`: it currently exposes a subject-teacher action for both NO_DATA and CONTACT_TEACHER markers. Campus insufficiency must not produce an unrelated teacher button. Proposed campus-specific fallback/contact DTOs need approval; office labels alone are not message recipients or callable contacts.

Keep claim before expensive generation, existing student quotas and retry identities, and an end-to-end deadline compatible with the 90-second lease. Retrieval adds work before the existing 45-second provider window: measure and bound total time rather than increasing leases/timeouts or returning late, partially saved answers.

## Persistence and provenance

Recommended future path: extend the common AI session model with an explicit subject/campus discriminator and a mutually exclusive subject-ID constraint; retain shared messages, request ledger and usage accounting. Add a small message-to-knowledge provenance relation for atomic citation persistence. See `KB1_SCHEMA_AND_API_REVIEW.md` for approval, alternatives and rollback constraints.

KB-2 can be implemented/tested as a pure read-only retrieval package without any migration or exposed campus endpoint. Persistent campus chat cannot be honestly delivered on the current NOT NULL subject model. Resolve and approve that architecture before KB-3 persisted integration and KB-4 navigation.

Source attribution should initially mean **internal knowledge used for this answer**, not externally verified citations. The server chooses IDs from the actual retrieval set; the model cannot invent citation identifiers. Persist the used answer snapshot/language and fingerprint so later maintenance cannot silently change the apparent basis of an old answer. `retrievedAt` is retrieval time, never source freshness. Client DTOs omit raw snapshots, ranking diagnostics and trusted prompts.

## UI and routing boundaries for later stages

KB-4 may reuse AppShell, ChatThreadShell, ChatComposer, safe Markdown, pending reconciliation, copy controls, native-zoom fixes and title/history events. Adapt transcript context props explicitly; do not pass a fabricated Subject to satisfy the existing component type. New routes/actions remain proposals until functional APIs and persistence exist.

Routing precedence: explicit stored context → contextual follow-up → evidence and ambiguity decision. Campus assignment/exam records usually describe where to check information, not actual teacher requirements. Subject-specific questions in campus context should ask which subject or offer existing subject selection. Mixed intent answers may separate supported campus facts from supported selected-subject facts only under an approved scope policy; never query all teachers' materials to fill a gap.

Keep all existing routes, teacher ownership/read-only behavior, Auth redirects, Realtime/unread logic, drafts, replay protection, themes and safe rendering. No Admin Portal, voice input, manual title renaming, fake metrics, fake streaming or paid infrastructure is part of this plan.
