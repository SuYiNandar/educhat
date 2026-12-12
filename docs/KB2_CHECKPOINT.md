# Final bounded KB-2 attempt — BLOCKED, rollback complete

2026-12-06, Asia/Bangkok. **The one final attempt failed acceptance and has been rolled back. No further optimization cycle was started. Original retrieval/ranking and all four production-library source hashes remain unchanged. KB-3 has not begun.**

A small standalone post-ranking decision kept the original candidates, scores, ordering and ambiguity results while checking topic evidence, undated calendar requests, unsupported attributes and lightweight question/source coverage. No original engine rewrite, candidate removal, new infrastructure or dependency. Both previous rejected candidates and all sixteen original failures were reviewed first.

Development: 296 cases; decision top-3 241/244 and unsupported rejection 30/30. Then source, fresh fixtures and unchanged acceptance thresholds were frozen. No tuning occurred after final evaluation. Fresh set: 81 questions, comprising 36 natural EN/TH/MM, 12 generated mixed-language, 3 typos and 30 unsupported queries. Same-AI authorship is disclosed: mechanically separate, not independent human/native-speaker review. Original 204 cases were used separately for compatibility, including all 18 ambiguity invariants.

| Criterion | Ranking / final decision | Verdict |
| --- | --- | --- |
| Original ranking preserved | 81/81 fresh, 204/204 compatibility | PASS |
| Original ambiguity cases | 18/18 preserved; all 12 collision groups | PASS |
| Fresh unsupported rejection | 10/30 → 28/30 (93.33%), floor 90% | PASS |
| Fresh decisive top-1 | 47/51 → 39/51 (76.47%), floor 80% | **FAIL** |
| Fresh top-3 | 48/51 → 40/51 (78.43%), floor 90% | **FAIL** |
| Fresh mixed-language decisions | 6/12 (50%), floor 75% | **FAIL** |
| Original compatibility decision top-3 / Myanmar | 138/161 (85.71%) / 26/39 (66.67%) | **FAIL** |

Ranking success does not substitute for final-decision acceptance. No denominator was narrowed to eligible or successful questions. All failures and separate layer metrics are retained in `finalEligibilityAttempt` of `KB2_VERIFICATION.json`. Original/earlier remediation evidence remains historical there; it is not overwritten or labeled passed. Lexical sufficiency still over-rejects valid mixed-language context despite leaving useful rankings intact.

Rollback is complete: candidate `eligibility.ts` was removed from source and retained only as `tests/fixtures/knowledge/rejected-final-eligibility.txt`. Existing repository, engine, normalization, types and all app/migration files match their starting hashes. The original engine retains its documented limitations; no fix is claimed shipped.

Final restored-code checks: **100 regression tests PASS**, 0 FAIL/0 SKIPPED; includes five new isolated eligibility probes and four older rejected-candidate probes, which do not imply accuracy acceptance. Candidate and final TypeScript PASS; ESLint zero errors with three pre-existing Stage 9.1 warnings, new files zero warnings; production build PASS. No API/provider rerun claimed because no application/API/provider change shipped. Fresh read-only before/after checks confirm **351/351 records, all three original hashes and 120 populated multilingual answers unchanged**. No database/security/Auth/API changes, Gemini integration, deployment, commit or push.

**Practical reduced-scope MVP recommendation, approval required:** authenticated category-based FAQ selection using the existing eight categories and forty active entries. User chooses a category and an actual FAQ title, then sees that entry's stored answer in their selected language with truthful fallback and undated-content notice. A literal title filter may aid discovery but must not automatically claim an answer to arbitrary free text. Revalidate active status on selection. No campus AI generation, semantic confidence, new schemas or infrastructure. This alternative is proposed only, not implemented.

Stop for review. Native-speaker/independent human verification and existing production/manual limitations remain unverified. Details: `KB2_EVALUATION_REPORT.md`, `KB2_VERIFICATION.json`, `KB2_CHANGED_FILES.json`.

---

## Original KB-2 checkpoint (preserved below)

# KB-2 checkpoint — standalone campus retrieval

2026-12-06, Asia/Bangkok. **IMPLEMENTED AND VERIFIED WITH A FAILED ACCURACY GATE. STOPPED BEFORE KB-3.**

## Authorization and prerequisites

KB-1 owner catalog reconciliation completed before source implementation. All nine KB-1 deliverables were reviewed/updated against supplied owner evidence; original documents and raw output retained. 860 rows reconciled, 728 comparisons pass. Existing read-only access is safe within verified boundaries. Migration history remains absent/unverifiable, original 005 receipt unresolved, broad future default ACLs documented. No migration/policy/ACL change was necessary or executed for standalone retrieval.

The later explicit KB-2 authorization permits this independent implementation; it does not approve the KB-1 future schema/API draft or any KB-3 integration. Accepted Stage 10 development implementation and later Stage 9.1 fixes were preserved; previous production/manual limitations are not closed by KB-2.

## Separate verdicts

| Area | Verdict | Evidence / limitation |
| --- | --- | --- |
| Retrieval functionality | PASS, tested standalone | Typed outcomes, bounded active-only repository, deterministic explainable ranking and language fallback; 19 retrieval tests within 91 total |
| Multilingual accuracy | MEASURED WITH LIMITATIONS; overall quality gate FAIL | Ranked top-1 152/161, decisive correct 149/161; all language floors met, but unsupported rejection 21/25 (84%) below required 90%; machine-authored labels, native review UNVERIFIED |
| Ambiguity handling | PASS for tested cases | 18/18 ambiguities and all 12 actual collision groups; four expected-decisive questions over-abstained |
| Security | PASS within tested boundaries | 36 live repository/access checks, no public route or generation integration; no claim of universal prompt-injection prevention |
| Database preservation | PASS | Before/after original hashes, 8 categories + 40 entries + 303 keywords; all 120 answer fields populated |
| KB-3 readiness | BLOCKED | Unsupported false positives, independent/native evaluation and separate integration approval outstanding |

## Implemented scope

New server library: `src/lib/knowledge/{types,normalize,engine,repository}.ts`. Uses existing authenticated Supabase infrastructure; only fixed SELECTs, active entries and eligible keywords, trusted role checks, malformed/truncation handling and generic errors. No privileged client, cache, dependency, endpoint, UI, provider hook, persistence/RPC or quota change. Actual IDs and source answers are preserved; no duplicated hardcoded university answers. Generation-evidence whitelist is preparation only.

NFC, English boundaries and Intl segmentation preserve Thai/Myanmar marks; explicit language preference is honored before context/script inference. No Zawgyi conversion or fuzzy matching. Ranking calibration used development only. Frozen held-out sources and thresholds were not tuned after failures.

## Verification results

| Check | Result |
| --- | --- |
| `npm test` | 91 PASS, 0 FAIL, 0 SKIPPED (includes 19 new retrieval tests; isolated PGlite migration regression only) |
| Repository live integration | 36 PASS, 0 FAIL; four synthetic roles and anonymous/key-only checks |
| Existing live API acceptance | 29 PASS, 0 FAIL, 0 BLOCKED, 6 SKIPPED; existing subject Gemini, persistence, replay, rate limiting and Realtime |
| Development evaluation | 272 queries; 227/230 decisive, 230/230 top-3, 20/20 unsupported, 22/22 ambiguity, 12/12 collision |
| Frozen held-out | 204 queries, **16 failed expected decisions**; acceptance FAIL at unsupported rejection |
| Post-held-out robustness | 13/13 expected decisions and determinism; engineering probes, not replacement holdout |
| ESLint | PASS, 0 errors; 3 pre-existing warnings in Stage 9.1 tests; new KB-2 files pass `--max-warnings 0` |
| TypeScript | PASS, `npx tsc --noEmit` |
| Production build | PASS, `npm run build -- --webpack`; no deployment |
| Dependency audit | PASS, 0 vulnerabilities; package/lock unchanged |
| Existing-file preservation | 4,037/4,037 baseline file hashes unchanged; no missing files |
| Knowledge integrity | 351/351 records and all three original hashes unchanged, fresh before/after reads |

Six API skips: retained profile-role write, retained Auth metadata promotion, public registration/email delivery, visual browser forms, live daily-100 quota exhaustion and destructive deletion. Existing denials/limits are covered by local regressions where applicable; do not call skipped live paths passed. Browser/mobile hardware/screen-reader checks, production mail delivery and native-language review remain UNVERIFIED. No new UI was created and no browser screenshots are required or fabricated for this library-only stage.

Measured CPU ranking p50 4.459 ms / p95 7.510 ms on 204 held-out queries; authenticated cold repository 671.356 ms with five GETs. Long-input robustness p95 68.378 ms. No production-load SLO claim. All measurements and sixteen incorrect examples remain in evaluation reports.

## Preservation

| Table | Count | Original and current ordered JSONB MD5 |
| --- | --- | --- |
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

Before/after JSONs include actual UTC capture instants. Reads were against approved project `botfwrnpemrhopjjqcjn`; comparison used original PostgreSQL JSONB hash semantics locally. No retained knowledge/auth/profile record was modified. Existing API harness created authorized synthetic subject/conversation/message fixtures and retained them. No live migration, history rewrite, security setting, database schema/grant or API contract change. No campus fake subject, vector service, UI, deployment, commit or push.

## Limitations, rollback and next approval

Four unsupported questions matched broad keywords; seven typos missed; one Myanmar deadline query was misclassified; four clear positives were ambiguous. All are retained, not patched against the frozen holdout. Future revision needs stronger answerability/abstention evaluation with new independent negatives and native review before generation integration. Current `matched` is lexical relevance, not factual answerability.

No cache; multi-REST reads are not atomic and in-flight publication can change. Existing authenticated SELECT policy is not active-only. Defaults are broad for future objects. Missing history/receipt and selected-catalog gaps remain documented in KB-1. No additional SQL inspection is invented.

Rollback: use `KB2_CHANGED_FILES.json` to remove only newly created KB-2 source/tests/fixtures after checking no later imports; preserve reports. No DB rollback or deletion is needed. Never reset the existing dirty workspace or remove earlier-stage files. Library is not imported by existing app routes and does not need to be disabled in production.

Recommended next work, **not executed**: review failed retrieval cases, approve a new evaluation/calibration cycle with an independent holdout and native reviewers; then separately approve KB-3 scope, shared quotas/replay, atomic provenance and generation boundaries described in KB-1. Do not begin KB-3 on this failed accuracy checkpoint.

## Evidence

`KB2_RETRIEVAL_ARCHITECTURE.md`, `KB2_NORMALIZATION_SPEC.md`, `KB2_RANKING_AND_AMBIGUITY.md`, `KB2_EVALUATION_REPORT.md`, `KB2_SECURITY_REVIEW.md`, `KB2_VERIFICATION.json`, `KB2_CHANGED_FILES.json`; supporting raw evaluation/API/repository/hash JSONs are retained alongside these documents. `KB2_EVALUATION_SUMMARY.json` distinguishes ranked top-1 from decisive-correct top-1 without modifying frozen evidence.
