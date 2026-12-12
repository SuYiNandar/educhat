# KB-1 owner catalog reconciliation — 6 December 2026

Source: complete supplied owner inspection captured **2026-12-05 15:57:07.283074 UTC** (22:57:07 Bangkok), PostgreSQL17.12, postgres owner, transaction read_only=on. All **860 result rows** were read. Raw evidence is preserved byte-for-byte in `KB1_OWNER_CATALOG_RESULT.txt`; parsed evidence and transport notes are separate.

Four function config fragments contain over-escaped quotes in the pasted Markdown. Only those fragments were normalized to parse JSON, with original/repaired strings and line numbers retained. All four complete function-definition MD5s independently match the corrected repository reference, corroborating the empty search_path. No missing routine body or permission was invented.

## Separate verdicts

| Area | Verdict | Exact scope |
| --- | --- | --- |
| Knowledge integrity | PASS |8 categories,40 entries,303 keywords; all original hashes match;0 orphans; sequence last values8/40/303, increment/cache1. |
| Database catalog | PASS — inspected scope |7 tables,38 column definitions,20 validated constraints,14 ready/valid indexes,7 policies,4 named routines; no user-defined triggers in these7 tables. |
| Security configuration | PASS current objects; future-default risk |168 effective table and456 column checks match intended restrictions. Routines' EXECUTE/owner/definer/search_path match. Sequence privileges, schema USAGE and role flags were not selected, so are not newly verified. |
| Migration history | Absence confirmed; execution provenance UNVERIFIED |`supabase_migrations.schema_migrations` is absent. This does not prove which migrations ran or verify the original005 receipt. No history is created or rewritten. |
| Architecture | READY FOR REVIEW, not deployment |Explicit scope/common ledger fits actual schema. Structural SQL draft and API/atomic-writer contract require independent approval and isolated rehearsal. |
| KB-2 | READY FOR EXPLICIT APPROVAL — standalone retrieval only |Current read-only access/schema/data are verified sufficiently; unknown execution history does not change current SELECT semantics. No schema/API/RPC/persistence/Gemini/UI change is needed. |

`KB1_CATALOG_COMPARISON.json` records **728 passing scoped comparisons,0 failures**, including completeness checks; these are metadata comparisons, not end-to-end tests. No statement claims exhaustive verification of the whole database.

## Current verified configuration

All seven relations are postgres-owned ordinary tables, RLS enabled, FORCE RLS disabled. Knowledge IDs are integer identities BY DEFAULT; categories.category_name is unique. Title and keyword text are not unique. Status permits active/inactive and is nullable; language requires en/th/mm. Knowledge FK deletion is NO ACTION. AI student/session FKs cascade as recorded; usage survives session deletion because no session FK exists there.

Current table-level grants:

- Knowledge: SELECT only to authenticated/service_role; no anon table privilege and no dangerous table operations for any API role.
- ai_chat_sessions: authenticated SELECT/DELETE; INSERT only on id/student_id/subject_id/title. No authenticated UPDATE and no direct service-role table grant.
- ai_messages: authenticated SELECT only; all writes go through trusted completion.
- ai_chat_requests: service-role SELECT on request_id/attempt_id/status and UPDATE on status only; no whole-table grant.
- ai_usage_events: no direct API-role table or column privileges in the inspected matrix.

Knowledge policies are authenticated SELECT with qual=true, **not active-only**. Future inactive entries would remain readable to authenticated users under this policy. Retrieval must filter active; confidential unpublished content would need separately approved RLS changes. Existing data is entirely active, so no current inactive record was exposed by the audit.

Session policies require own student_id and trusted student role. Message reads follow owned sessions. Request/usage tables have no API row policy and no broad grants. Empty trigger results mean no non-internal trigger in the seven selected tables, not no triggers anywhere: auth.users signup and direct-message conversation-touch triggers were outside the query.

Routine full definition hashes:

| Routine | MD5 | Execution |
| --- | --- | --- |
| current_app_role() |388f6c32e4d42e825701390ff590e198 |authenticated |
| can_view_profile(uuid) |f0f055d71006820fa7c4e267429d1163 |authenticated |
| claim_ai_request(uuid,uuid,text,uuid) |2c82cd345f0bfe01d72b2dab09cba874 |authenticated |
| finish_ai_request(uuid,uuid,text,boolean) |7bcd528da21fd1471e8800ac18b73cec |service_role |

All are postgres-owned SECURITY DEFINER, empty search_path, no anon execution. Exact hashes agree with the corrected definitions in migration005/reference, including fail-closed student checks, global request locking, safe conflict handling, six/minute and100/rolling-day shared usage,90-second attempts and atomic validated completion. No function or policy change was applied.

## Discrepancies and limitations

1. Prior API-only catalog uncertainty is now closed for the selected objects. The OPTIONS POST advertisement was not evidence of INSERT authorization: exact current grants show read-only knowledge access.
2. **Future defaults remain unsafe if trusted blindly.** postgres/public table defaults grant TRUNCATE/REFERENCES/TRIGGER/MAINTAIN to all three API roles. supabase_admin/public defaults grant broad table DML/dangerous privileges, function EXECUTE and sequence access to API roles. No schema-wide default rewrite is authorized here.
3. The output has no global default-ACL rows. Absence of PUBLIC from schema-specific function ACL rows does not prove a new function lacks the built-in global PUBLIC EXECUTE default; schema defaults are additive. Explicit revocation is mandatory for each future function/table/column/sequence, independent of creator.
4. Four config fragments require documented transport normalization; source hashes and raw evidence remain unchanged. This is an export-format issue, not an observed database drift.
5. Current sequence **values** are verified; current sequence **ACLs** were not queried. Nor were schema-USAGE privileges, role flags, other tables/functions, history rows or the old preservation receipt. Do not promote those to PASS.
6. No unexpected current object discrepancy was found in the compared projection. No source or privilege repair is indicated merely because migration-history storage is absent.

## Concrete change package for review only

See `KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql`. It is outside the migrations directory, unnumbered, unexecuted, and ends ROLLBACK. It proposes conditional subject/campus scope, a private-source/whitelisted-metadata relation, explicit grants/RLS, verified function/hash/data preconditions, and a fail-closed subject-only guard in legacy completion. No authenticated scope INSERT grant or campus-create/finish RPC is enabled by this structural draft.

The mandatory atomic campus writer is specified in `KB1_SCHEMA_AND_API_REVIEW.md` but not implemented or claimed ready. It must persist source evidence and cached response in the same transaction as both turns. Never activate a generic campus finish path without that writer. Compatible history/recents clients must precede any campus writes; rollback must retain those clients and all retained rows.

This proposal changes no original knowledge table, key, field, source content or sequence. A separate approved migration number, deployment receipt/history procedure, staging tests and owner review are required before promotion to executable migration. Do not rerun005, stamp its success, create fake campus subjects, or infer KB-3 approval.
