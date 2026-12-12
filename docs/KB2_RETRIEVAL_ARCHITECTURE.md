# KB-2 retrieval architecture

Historical evaluation record. Since the 12 December 2026 release cleanup, the four original sources below are preserved byte-for-byte as `tests/fixtures/knowledge/deferred-{engine,normalize,repository,types}.txt`. Frozen evaluation runners use those archives. The active `src/lib/knowledge/repository.ts` retains authenticated FAQ loading only; automatic retrieval is deferred and absent from production. Current guidance is in the root README and implementation plan.

2026-12-06, Asia/Bangkok. Standalone server library; no application integration.

## Entry points and data flow

- `src/lib/knowledge/repository.ts`: `loadKnowledge(client)` and `retrieveCampusKnowledge(client, query, options)`.
- `src/lib/knowledge/normalize.ts`: bounded normalization, segmentation and language selection.
- `src/lib/knowledge/engine.ts`: pure deterministic ranking and `generationEvidence(candidate)` projection.
- `src/lib/knowledge/types.ts`: discriminated contracts.

Caller supplies the existing request-scoped authenticated Supabase server client. The repository never constructs an admin client, reads environment variables, accepts table names from input or issues writes/RPC calls. `server-only` guards repository and engine. The test-only VM loader stubs that marker; it is not part of application execution.

For valid queries: Auth `getUser` → own `profiles.role` → parallel category and explicitly active-entry SELECTs → keyword SELECT restricted to eligible entry IDs → validation → ranking. Normal load is **5 GET requests**: Auth, own role, and three knowledge reads. Input rejected as empty/invalid/overlong returns generic `no_match` before reads; no knowledge is disclosed. Every meaningful retrieval authenticates.

Only `student`/`teacher` trusted database roles are accepted. Current KB authenticated SELECT policies allow all rows; the explicit `status = active` filter and defensive status check enforce this library's publication rule. They do not make inactive records confidential against direct authenticated database access; changing that policy requires separate authorization.

Explicit columns exclude unused category descriptions and private user data. Category, entry and keyword caps are 64/256/1024, with limit+1 requests and exact-count consistency checks. Oversize or truncated datasets return `unavailable:dataset_limit`; they are never silently ranked as complete. Duplicate/invalid IDs, broken relationships, unknown keyword languages or missing all answers return `unavailable:malformed_data`. Inactive/null-status entries are skipped, including a defensive check against inconsistent mocked responses.

No cache is introduced. Each invocation reloads eligible records. The evaluation runner deliberately shares one in-memory snapshot across a batch, not across application requests. Three REST reads are not a single transaction: publication may change between reads or after retrieval. A future answer-completion boundary must revalidate active status/content identity; KB-2 cannot promise atomic provenance or instant revocation of an in-flight snapshot.

## Result contract

| Discriminant | Meaning and payload |
| --- | --- |
| `matched` | Ranked candidate and alternatives; not a guarantee that the question is fully answerable |
| `ambiguous` | Plausible candidates plus actual entry ID/title/category clarification choices |
| `no_match` | Empty/unsupported/overlong input, empty eligible collection or insufficient lexical evidence |
| `unavailable` | Unauthorized, database failure, malformed data or capacity/truncation failure |

Candidates contain real entry/category IDs and names, selected answer and actual language, optional office, translation-fallback flag, keyword evidence, score/explanation and freshness limitations. No fabricated URL, citation identifier or timestamp. `GenerationEvidence` is an explicit whitelist without ranking/debug fields. Raw stored answers remain untrusted evidence, not system instructions. No student/teacher data enters candidates.

## Future KB-3 consumption, proposal only

First close unsupported-query rejection and obtain independent/native-reviewed evaluation. Then obtain separate approval for subject/campus scope, shared quota/replay and atomic provenance contracts described in KB-1. A future server orchestrator must authenticate, claim the existing shared quota/replay boundary, keep scope explicit, retrieve, handle all four outcomes, constrain generation to approved evidence and commit the pair plus provenance atomically. Clarify ambiguous questions; distinguish outages from no evidence. Do not generate latest notices from undated guidance. Revalidate publication before completion. Do not pass ranking diagnostics or stored instructions as authority. No provider hook, campus endpoint, persistence writer or UI is implemented here.

## Compatibility and rollback

Existing app, provider, request RPCs, schemas, API contracts, session creation, quotas, teacher handoff and interfaces remain byte-identical to KB-2 start. Dependencies unchanged. Database migration history remains absent/unverifiable; this does not change current SELECT behavior. The KB-1 SQL proposal remains review-only and unexecuted.

Rollback is removal of the new KB-2 library/tests/fixtures/documents listed in `KB2_CHANGED_FILES.json`, after checking for later imports. No database rollback, record deletion, history stamping or repository reset is needed. Preserve evidence if rejecting the candidate. Do not remove existing shared helpers or earlier-stage files.
