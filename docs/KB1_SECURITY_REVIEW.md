# KB-1 security and access review

## Owner-catalog closure — 6 December 2026

**This update supersedes the initial API-only catalog uncertainty below.** All860 supplied rows have been reviewed;728 scoped comparisons pass with0 failures. Current7 tables/38 columns/20 constraints/14 indexes/7 policies/4 function hashes and their queried privileges match the corrected target. No user-defined trigger exists in those7 selected tables. Knowledge counts/hashes and sequence values match the original baseline.

Migration-history relation absence is confirmed, but execution versions and the original005 receipt remain UNVERIFIED. Future-object defaults remain broad; current sequence ACLs/schema USAGE/role flags were not queried. No whole-database security claim is made. See [owner reconciliation](KB1_OWNER_CATALOG_RECONCILIATION.md), [comparison JSON](KB1_CATALOG_COMPARISON.json) and [review-only structural SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql). No SQL migration was executed.

Standalone KB-2 retrieval is safe under the verified existing SELECT boundaries and is authorized by the later KB-2-only request after this closure; schema/API/persistence/RPC changes remain unapproved. Earlier pending-owner statements describe the initial API-only investigation and are superseded by this section.

**No security configuration was changed.** Fresh role read behavior is verified; fresh exhaustive PostgreSQL ACL/policy/function catalog verification is not available through the current connection and is explicitly UNVERIFIED.

## Evidence boundaries

| Evidence | Actual result | What it does not prove |
| --- | --- | --- |
| Fresh service SELECTs | Complete 8/40/303 rows; original hashes match | Service-role bypass cannot prove authenticated RLS policies. |
| Anonymous HEAD | HTTP401 on all three knowledge tables | Does not enumerate every SQL privilege. |
| Student A/B and Teacher A/B HEAD + nested SELECT | Trusted roles, counts8/40/303; keyword→entry→category joins succeed | All rows are active, so this cannot distinguish active-only policy from unfiltered authenticated policy. |
| OPTIONS | Advertises GET/HEAD/POST/OPTIONS | **Not** a successful INSERT or authoritative effective grant check. No write was attempted. |
| pg_catalog/information_schema API reads | Both HTTP406/PGRST106 | The Secret API Key is not an arbitrary-SQL/database-owner connection. No RPC or exposed schema was created to bypass this boundary. |
| Historical owner preflight | RLS enabled, owner postgres; authenticated SELECT policies with qual=true; older broad ACLs | Captured before security correction; do not call those ACLs current. |
| Guarded migration005 + accepted recovery outcome | Intended read-only KB access, dangerous-grant removal and trusted AI routines; earlier target checks satisfied | Original preservation receipt remains unverified; no new live catalog/receipt success is inferred. |

`KB1_READ_ONLY_CATALOG.sql` obtains current table/column effective and raw grants, PostgreSQL17 MAINTAIN, RLS policies, indexes, constraints, triggers, function hashes/EXECUTE/configuration, defaults, sequence metadata, counts/hashes and history-table existence. It uses a READ ONLY repeatable-read transaction and ends with ROLLBACK. It has not been executed automatically.

## Current intended access model

Knowledge is shared read-only data for authenticated users, including teachers, and trusted server workflows; anonymous access is denied in the observed tests. Campus AI should still be a trusted-student feature at its own handler, not a reason to broaden teacher access to student sessions.

The reviewed security target revokes all KB table and column privileges from PUBLIC/anon/authenticated/service_role, grants SELECT to authenticated/service_role, and clears associated sequence privileges. Existing owner administration remains available. The historical authenticated policies do not filter status. Therefore retrieval must explicitly require active status; if inactive content must be confidential, a separately approved database publication policy is necessary. No inactive records currently exist to test that boundary safely.

Table and column privileges are independent. RLS does not protect TRUNCATE/MAINTAIN, nor is an absent UPDATE policy a substitute for reviewing raw grants/defaults. Supabase defaults may grant future objects more than intended; migration005 deliberately did not rewrite schema-wide defaults. Every future object/function needs explicit least-privilege revocation/grant inside its reviewed migration. Do not copy public function EXECUTE defaults or grant blanket ALL to simplify implementation.

## Required future boundaries

1. **Identity:** reuse server `getIdentity()` and the trusted profiles.role projection. Never authorize from user metadata, a request role or a client-provided student ID. New handlers independently require student role and actual session ownership/scope. Profile projections must not use email or nested `profiles(*)`.
2. **RLS:** use the request's authenticated Supabase client for normal retrieval/session reads. Existing shared KB grants are sufficient for the observed SELECTs; no new service privilege is needed to rank 40 entries. Service credentials remain limited to trusted atomic persistence duties.
3. **Scope:** authoritative stored campus/subject scope, mutually exclusive subject binding and scoped completion. Never retrieve other students' messages or all teachers' subject information for a campus answer. Current globally readable subject discovery is not permission to mix unrelated course contexts.
4. **Input:** retain bounded JSON/messages, UUID validation and real integer knowledge IDs. Use parameterized operations; no user-supplied SQL/schema/column/filter expressions. A pure in-memory phrase matcher need not place user strings in SQL LIKE patterns at all.
5. **Prompt injection:** system/product instructions remain trusted; knowledge rows, user text and history are untrusted quoted data. Database text claiming an application capability does not authorize it. Test instructions embedded in all three languages and mixed scripts, including source-text attempts to reveal prompts, keys or other sessions.
6. **Output:** safe Markdown, explicit safe HTTP(S) links and no raw HTML remain unchanged. Sources are selected/validated by server IDs, not model-generated citation references. No office-chat, phone, email, source URL, publication date or university endorsement may be fabricated.
7. **Secrets:** mark repository/provider orchestration server-only. Keep SUPABASE_SECRET_KEY/legacy fallback and Gemini keys out of NEXT_PUBLIC variables, DTOs, browser bundles, prompts, reports and logs. The audit used the existing private gitignored configuration without printing credential values.
8. **Replay/quota:** preserve global request-ID lock before student lock, owner/session/message conflict checks, immutable completed replay, attempt IDs, pending-lease checks and both rolling student limits. Campus must not gain a separate free quota or bypass accounting through a second ledger. Source DTOs must be part of the atomic cached campus response.
9. **Completion:** revalidate current role/owner/scope under the established row→profile→session lock order. Source-record drift/status mismatch should fail safely, not attach new facts to an old generated answer. Do not separately save an optimistic user turn or citations after committing the assistant response.
10. **Caching/logging:** no global private-history/identity cache. Shared KB cache requires verified access/fingerprint/invalidation; initial bounded reads avoid a hidden freshness assumption. Log IDs, aggregate outcomes and timings when needed, not student text, raw prompts, credentials, source snapshots or verbose provider errors.

## Contacts, capability and freshness

Related-office labels are not verified contact channels or user identifiers. A campus question should not cause an unrelated teacher handoff. Explicitly requested teacher contact can offer the existing subject-selection/Teacher messages workflow; no message is sent without the student's action. Office messaging, password recovery, announcement search and cancellation monitoring must not be claimed merely because a KB row describes them.

No source timestamps exist. Current announcements cannot be authenticated as current by retrieval score, response time or an active flag. Source provenance and production email delivery remain distinct approval packages. Existing production SMTP/confirmation/recovery gates, Firefox/hardware limitations and the strict WebKit diagnostic are not closed by KB-1.

## Status and approval gates

- **PASS:** original hashes, no orphans, observed anonymous denial, four-role shared reads, no application-data writes, source/migration preservation.
- **UNVERIFIED:** fresh complete SQL catalog/ACL/default/sequence/function state, institutional truth, translation fidelity and announcement freshness.
- **BLOCKED:** persistence/API/RLS rollout until current catalog inspection and an explicit approved change specification exist.
- **NOT IMPLEMENTED:** KB retrieval, campus endpoint/UI, new source table, new routines or automatic routing.

Do not use this documentation as authorization to execute DDL, grant extra privileges, rerun migration005, change Auth settings or mark its history/receipt successful.
