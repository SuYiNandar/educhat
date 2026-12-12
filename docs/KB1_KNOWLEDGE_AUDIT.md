# KB-1 knowledge audit

## Owner-catalog closure — 6 December 2026

**This update supersedes the initial API-only catalog uncertainty below.** All860 supplied rows have been reviewed;728 scoped comparisons pass with0 failures. Current7 tables/38 columns/20 constraints/14 indexes/7 policies/4 function hashes and their queried privileges match the corrected target. No user-defined trigger exists in those7 selected tables. Knowledge counts/hashes and sequence values match the original baseline.

Migration-history relation absence is confirmed, but execution versions and the original005 receipt remain UNVERIFIED. Future-object defaults remain broad; current sequence ACLs/schema USAGE/role flags were not queried. No whole-database security claim is made. See [owner reconciliation](KB1_OWNER_CATALOG_RECONCILIATION.md), [comparison JSON](KB1_CATALOG_COMPARISON.json) and [review-only structural SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql). No SQL migration was executed.

Standalone KB-2 retrieval is safe under the verified existing SELECT boundaries and is authorized by the later KB-2-only request after this closure; schema/API/persistence/RPC changes remain unapproved. Earlier pending-owner statements describe the initial API-only investigation and are superseded by this section.

5 December 2026, Asia/Bangkok. **Read-only data audit complete; fresh owner-only catalog verification remains UNVERIFIED.** This report does not establish institutional truth or authorize integration.

## Evidence and limits

- `KB1_LIVE_INSPECTION.json`: fresh approved-project SELECTs, canonical hashes, role reads and metadata-access results.
- `KB1_LIVE_OPENAPI.json`: fresh PostgREST metadata, including declared types, required columns, PK/FK descriptions. This is API schema-cache evidence, not an exhaustive live PostgreSQL catalog export.
- `KB1_DATA_FINDINGS.json`: category/entry inventory, actual English source text for review, translation lengths, keyword relationships and collision groups. No student messages or credentials were inspected.
- `KB1_HISTORICAL_CATALOG.json`: relevant rows from the actual owner preflight captured **2026-12-02T17:01:45.739643+00:00**, before the security patch. Its old permissive ACLs must not be represented as current permissions.
- Migrations 003 and 005 describe the imported structure and intended security target; the earlier recovery outcome reports target conditions satisfied without a verified migration receipt. None was rerun or marked successful here.
- `KB1_READ_ONLY_CATALOG.sql` is a prepared, unexecuted owner inspection. No direct PostgreSQL connection is configured. API attempts to inspect `pg_catalog` and `information_schema` both returned HTTP 406 / `PGRST106`.

## Preservation baseline

| Table | Rows | Original matching canonical MD5 |
| --- | ---: | --- |
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

These are **351 records, 40 knowledge entries and 120 nonempty answer fields**, not 351 independent answers. Hashing follows the original ordered PostgreSQL `jsonb::text` aggregation, calculated locally from the fresh complete table reads. The end-of-audit check is recorded separately. MD5 is retained for compatibility with the original preservation baseline, not advertised as tamper-proof provenance.

## Observed structure

Fresh OpenAPI metadata agrees with the imported columns below. Required columns are listed; identity generation and CHECK/index definitions have historical SQL evidence and still need fresh owner confirmation.

| Table | Columns and API-declared types | Required columns |
| --- | --- | --- |
| categories | `category_id` int32 PK; `category_name` varchar(100); `description` text | category_id, category_name |
| knowledge_entries | `entry_id` int32 PK; `category_id` int32 FK; `title` varchar(150); `answer_en`, `answer_th`, `answer_mm` text; `related_office` varchar(150); `status` text, default active | entry_id, category_id, title, answer_en |
| keywords | `keyword_id` int32 PK; `entry_id` int32 FK; `keyword_text` varchar(255); `language_code` text | all four |

Historical SQL: integer keys are identity BY DEFAULT; category names have a unique constraint; entry titles and keyword phrases do not have uniqueness constraints. Status is CHECK-constrained to `active`/`inactive` but nullable. Language code is required and CHECK-constrained to `en`/`th`/`mm`. A CHECK does not make nullable status mandatory. No additional publication status is supported by the inspected definition.

Relationships: `categories.category_id → knowledge_entries.category_id → keywords.entry_id`. Fresh ID comparisons find **zero orphans**. Nested keyword→entry→category reads succeed for all four synthetic actors, corroborating live relationship availability. Historical foreign keys use default NO ACTION, not cascading knowledge deletion.

Historical indexes: three PK indexes, category-name unique index, `idx_knowledge_category(category_id)` and `idx_keywords_entry(entry_id)`. There is no observed keyword-text/search or vector index in that export. No fresh index-definition assertion is made until the owner query returns. At 40 entries/303 keywords, a bounded in-memory keyword baseline does not justify new search infrastructure or indexes yet.

## Categories and coverage

Every expected category exists with **five entries**:

| Category | IDs | Actual coverage and boundary |
| --- | --- | --- |
| campus_info | 1–5 | Locations/facilities and directions to check classroom information. Library location exists; library opening hours do not. |
| office_info | 6–10 | Office location/routing, document requests, general weekday hours and a stated lunch break. No verified phone/email/URL or complete opening/closing timetable. |
| regulations | 11–15 | General attendance, dress, ID, late submission and absence guidance. No attendance percentage, exact penalty or authoritative policy document. |
| assignment_info | 16–20 | How to find teacher-required submission methods/deadlines/formats; clarification and upload troubleshooting. These are not a particular course's actual requirements. |
| exam_info | 21–25 | Where to check timetables/rooms, permitted-item caveats and contact guidance. No actual exam dates, individualized rooms or fixed late-arrival allowance. |
| technical_support | 26–30 | General LMS/portal troubleshooting and IT routing. Institutional LMS password-reset advice does not establish an implemented EduChat recovery UI. |
| contact_routing | 31–35 | Course teacher, registrar, finance and IT labels. No office account IDs, contact endpoints or authorization to send messages automatically. |
| announcements | 36–40 | Where to check announcements and generic claims about display, search, summaries and explanations. **No dated announcement/event record or freshness evidence.** |

The actual English inventory is in `KB1_DATA_FINDINGS.json`; examples here describe the stored material, not independently verified university facts. Titles are technical identifiers such as `library_location`, rather than curated multilingual display titles.

## Multilingual and keyword findings

- All 40 entries are currently `active`; none is inactive, NULL-status or outside the two documented status values.
- English, Thai and Myanmar fields are nonempty for all 40 entries. Every entry also has at least one keyword in each stored language. This is **structural completeness**, not translation-fidelity or native-language-quality acceptance.
- Keywords: **145 en, 79 th, 79 mm**. Database Myanmar uses **`mm`**, while an internal BCP-47/`Intl.Segmenter` locale should map to **`my`** without renaming columns or changing records.
- **12 exact same-language keyword groups point to multiple entries**; NFC/case/whitespace comparison finds the same 12 groups and no same-entry duplicate groups. Full IDs/texts are preserved in the findings JSON.
- Examples: `technical support`→20/30/34; `IT support`→30/34; `enrollment`→6/32; `academic documents`→6/10; `receipt`→7/33; `assignment clarification`→19/31. Similar Thai/Myanmar collisions also occur. First-match retrieval would discard legitimate alternatives.
- **27 normalized phrases repeat across language tags**. Deduplicate by entry ID; duplicated language-tag evidence must not create artificial confidence.
- **34 tagged keywords lack the corresponding script: 2 th and 32 mm.** They include English technical/borrowed terms. They are not automatically data errors and were not “corrected.” A strict detected-language filter would miss useful matches.
- Keyword **105** differs under NFC. Normalize an in-memory comparison copy only. Original bytes and all hashes remain intact. Do not strip Myanmar/Thai combining marks or silently apply compatibility folding.
- Current Node supports `Intl.Segmenter` locales en/th/my; this is feasibility evidence, not proof that segmentation solves all Thai/Myanmar matching.

## Source, office and freshness limitations

All 40 entries have related-office text, with **18 distinct labels**, including combined labels and abstract values such as `University System`, `Announcement Database` and `Chatbot`. These are free text, not foreign keys to verified offices, teacher accounts or communication channels.

There is no inspected source URL/document reference, publication timestamp, expiry, valid-from/to, last-updated or last-verified column in these three tables. Do not substitute chat timestamps or retrieval time for source freshness. Entries 37–40 also describe capabilities that are not established by the current application. Trusted application capabilities must override such untrusted source claims.

Consequences:

1. An announcement-related keyword match is not evidence of a current notice, cancellation or deadline. Return supported checking guidance or an honest freshness limitation.
2. Grounding can establish consistency with the internal dataset; it cannot establish official university endorsement or contemporary factual accuracy.
3. Adding provenance columns directly to these tables would change the original whole-row hash even if values were NULL. Consider a separately approved sidecar provenance design later; do not alter the protected baseline implicitly.
4. Data corrections, verified source references and freshness maintenance require a separate reviewed operation. No content, keyword, status or translation was changed in KB-1.

## Access observations

Anonymous HEAD reads returned **401** for all three tables. Student A/B and Teacher A/B each read counts **8/40/303** with trusted profile roles and successful nested relationships. The service credential performed the full baseline SELECTs.

OPTIONS advertises `GET, HEAD, POST, OPTIONS`; this is **not proof of an INSERT grant or successful write**. No INSERT/UPDATE/DELETE/TRUNCATE/MAINTAIN attempt was made. Fresh exact policies, column/table privileges and defaults remain owner-query dependent. The historical SELECT policies allow authenticated reads with `qual=true`; the intended patch grants SELECT only to authenticated/service_role and removes dangerous operations. Neither a historical preflight nor an OPTIONS header substitutes for current catalog verification.
