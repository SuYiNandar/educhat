# KB-1 reconciled checkpoint — 6 December 2026

**Owner catalog reconciled for the supplied scope; standalone KB-2 retrieval is safe. No schema change is approved or applied.** Use the accepted Stage10 plus later Stage9.1 implementation, not a rollback to an older build. Earlier KB-1 documents/evidence are preserved in `docs/history/kb1-before-owner-catalog/`.

## Separate verdicts

| Area | Verdict | Evidence/limitation |
| --- | --- | --- |
| knowledgeDataIntegrity | **PASS** | Owner count/hash8/40/303 and zero orphans match originals; sequence values8/40/303. |
| databaseCatalogVerification | **PASS_SCOPED** | Complete860-row supplied projection:7 tables,38 columns,20 constraints,14 indexes,7 policies,4 functions;728 comparisons match corrected reference. |
| securityConfigurationVerification | **PASS_CURRENT_OBJECTS_WITH_DEFAULT_ACL_RISK** | 168 table/456 column effective checks and4 routine ACL/config/hash checks match. Future defaults broad; sequence ACL/schema USAGE/role flags not newly verified. |
| migrationHistoryVerification | **ABSENCE_VERIFIED_PROVENANCE_UNVERIFIED** | No supabase_migrations.schema_migrations relation; no execution versions or original005 receipt can be inferred. |
| architectureReadiness | **READY_FOR_REVIEW_NOT_APPLY** | Concrete structural SQL/API/atomic-writer contract supplied; not executed, no numbered migration, staging/complete writer implementation and separate approval still required. |
| kb2Readiness | **SAFE_FOR_STANDALONE_READ_ONLY_IMPLEMENTATION** | Existing schema/SELECT/RLS state sufficient; absent history does not alter read correctness. Latest conditional KB2 request now permits only retrieval/tests, not integration. |

## Verified facts

All860 supplied rows were read. The owner inspection was PostgreSQL17.12/postgres/read_only=on at2026-12-05 15:57:07 UTC.728 scoped comparisons pass,0 fail. Seven tables are postgres-owned, RLS enabled, FORCE RLS off. All selected constraints/indexes/policies match the corrected reference. Four routine definition hashes, EXECUTE permissions and empty search_path match; four pasted config JSON fragments needed logged minimal escaping normalization. Raw evidence is preserved unchanged.

Knowledge remains **8 categories +40 entries +303 keywords =351 records**, with all original hashes and zero orphans:

- categories:703e6715e1a16797c4e697e318824921
- knowledge_entries:c9b475c59a09792a2d817252682aa781
- keywords:6afe565a9ea425b195280bde28b4a308

All40 entries are active;120 populated multilingual answer fields,12 same-language keyword collision groups,27 repeated cross-language phrases and no dated announcement/source-freshness fields. Read access is shared to authenticated users; anonymous knowledge reads are denied. Policies do not hide future inactive rows, so repository status filtering is mandatory and sensitive unpublished data would require separate RLS approval.

## Important limits and discrepancies

Current inspected objects are hardened, but future postgres/supabase_admin defaults include dangerous operations and broad function/sequence access. Defaults are not permission to grant new objects. The absence of schema-specific PUBLIC execution rows does not remove built-in global PUBLIC function EXECUTE. Explicit revocation is required in future reviewed migrations. No default was changed.

The migration-history relation is absent; this confirms no CLI history table, not that005 ran atomically or its receipt is verified. Do not replay005, create artificial history or stamp success. Sequence values are verified, but current sequence ACLs/schema USAGE/role flags and out-of-scope triggers/routines were not queried. No blanket full-database security PASS is claimed.

## Concrete architecture proposal

[Review-only SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql) adds explicit subject/campus scope with conditional subject binding, a source-snapshot relation with whitelisted metadata/RLS, explicit privilege revocation and a fail-closed subject-only legacy completion guard. It is unnumbered, unexecuted and ends ROLLBACK. It enables no campus creation/finish RPC and is **not apply-ready**. The separately reviewed atomic campus writer must save both messages, snapshots and cached response in one transaction. Compatible history/recents readers must precede any campus row; rollback must retain those readers and all data.

Proposed new authenticated student campus creation/chat contracts use server-authoritative scope and the same shared claim/quota ledger. Existing subject contracts and generic owned-session deletion remain compatible. No fake subject, new quota, arbitrary model citation or unrelated teacher handoff is acceptable. Details and mandatory acceptance tests are in the schema/API review and test strategy.

## Nine deliverables

- [Knowledge audit](KB1_KNOWLEDGE_AUDIT.md)
- [Architecture](KB1_ARCHITECTURE.md)
- [Schema/API review](KB1_SCHEMA_AND_API_REVIEW.md)
- [Security review](KB1_SECURITY_REVIEW.md)
- [Implementation plan](KB1_IMPLEMENTATION_PLAN.md)
- [Test strategy](KB1_TEST_STRATEGY.md)
- [Verification](KB1_VERIFICATION.json)
- [Changed-file inventory](KB1_CHANGED_FILES.json)

[Owner reconciliation](KB1_OWNER_CATALOG_RECONCILIATION.md) and [728-case metadata comparison](KB1_CATALOG_COMPARISON.json) are supporting evidence. No application code, migration, policy, grant, Auth setting or knowledge content was changed during KB-1. The latest KB-2 request authorizes standalone retrieval after this safety gate, while KB-3, persistence, Gemini/UI integration and schema changes remain unapproved.
