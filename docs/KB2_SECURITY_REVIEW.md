# KB-2 security review

2026-12-06. **PASS within tested standalone boundaries. Retrieval quality gate remains failed.**

## Verified basis

KB-1 owner-level reconciliation completed before implementation: 860 supplied catalog rows compared through 728 exact assertions, no failed assertions. See `KB1_OWNER_CATALOG_RECONCILIATION.md`, raw owner output, parsed evidence and comparison JSON. Current table/column ACLs, selected function definitions, constraints, policies and indexes matched the corrected security reference. This is selected catalog evidence, not a new whole-database or role-membership audit.

Migration-history relation is absent. Applied migration order and the original 005 preservation receipt remain unverified; no migration was rerun/stamped. Current read access and implemented checks are independently evidenced, so this uncertainty does not require executing structural changes for KB-2. KB-1's future scope/provenance SQL remains review-only. Sequence ACLs, schema-wide role flags and out-of-scope triggers are not newly verified here.

Existing knowledge SELECT is permitted to authenticated/service roles, denied anonymously; no dangerous current table privileges were found in scoped owner evidence. Broad defaults for **future** tables/functions remain a documented risk: explicit least-privilege grants/revocations are required for each future object, including PostgreSQL 17 MAINTAIN. No database object/default privilege was changed. Authenticated KB policies allow all rows: inactive data is excluded by this repository, not protected as confidential from every existing authenticated database client.

## Implementation boundaries and evidence

- `server-only` engine/repository; no privileged client construction, environment reads or new dependency. Existing request-scoped user client is passed by caller.
- Auth `getUser` plus trusted own database role before meaningful knowledge reads. Anonymous, null/untrusted roles and a Secret-key client without a user identity fail closed.
- Fixed table/column names, equality status filter and eligible-ID keyword list. User query text never enters SQL/PostgREST filters or identifier selection; ranking happens locally.
- Only read methods used. All four synthetic role integrations observed five GETs per load; no domain writes in repository integration. Existing subject API acceptance separately creates authorized synthetic fixtures without changing retained records or knowledge.
- Inactive/null/unpublished fixtures, missing translation fallback, duplicate/broken IDs, truncation and DB error fixtures are isolated in memory. Errors return fixed reasons; raw SDK messages are not returned.
- Four authenticated accounts receive the same authorized shared 40-entry/303-keyword dataset; outputs contain no private student/teacher records. Only own `profiles.role` is read for authorization.
- Anonymous direct table HEAD requests denied for all three knowledge tables. A service key is not treated as a signed-in user.
- Malicious SQL/HTML/prompt-like strings remain query text; no dynamic SQL, execution, raw HTML rendering or provider prompt is created. This does not prove a future Gemini integration is injection-proof. Future code must treat stored content as untrusted evidence and preserve strict instruction boundaries.
- There is no new public endpoint and no current app import. Existing subject quotas, request IDs, replay locks, atomic persistence and access checks are untouched and regression/API-tested.
- `generationEvidence` strips scores/debug data but remains server-side preparation only. It is not authorization, sanitization for arbitrary HTML or an approved public response contract.

Live repository integration: **36 PASS / 0 FAIL**. Existing API acceptance: **29 PASS / 0 FAIL / 0 BLOCKED / 6 SKIPPED**, including relevant provider, persistence, replay, rate-limit and Realtime checks. Full unit/local migration regressions: **91 PASS / 0 FAIL**; local migration tests use isolated PGlite, not live migrations.

## Preservation and remaining limitations

Fresh before/after read-only checks reproduce original hashes for all 351 records and all 120 populated multilingual answers. Hash computation reproduces PostgreSQL JSONB canonical record serialization and original ordered MD5 comparison using local PGlite; live operations are SELECT only. No knowledge payload copies appear in evaluation fixtures.

No source present at KB-2 start, migration, existing test, package file or dependency lock was modified (see preservation evidence). Existing grants/functions/policies were not re-fetched through owner SQL after KB-2; no DDL/ACL operation occurred, and access behavior is freshly tested. Do not claim a fresh exhaustive post-KB2 catalog proof from those facts.

No cache, so no indefinite stale cache exposure. Multi-read/in-flight publication races remain until a separately approved atomic completion design. Shared live active-only confidentiality policy is not changed. Native language quality, full production SMTP/email verification, hardware accessibility and earlier release gates are outside this library verification. Unsupported question false positives **block live generation integration** even though no authorization defect was found in tested cases.
