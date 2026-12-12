# Final eligibility-only attempt — BLOCKED

2026-12-06. Single final attempt completed, failed and rolled back; no further optimization cycle. Original ranker remains byte-for-byte unchanged. The test-only candidate separated `{ranking, decision, reason}` so abstaining did not remove relevant candidates. All previous failures and both rejected candidates were reviewed; no failed question or expected entry ID was hardcoded into the implementation.

Development fixtures were used before evaluation only: 296 cases; original ranking top-3 242/244, final-decision top-3 241/244, negative rejection 23/30 → 30/30. Source and fresh-fixture hashes plus the original thresholds were then frozen in `tests/fixtures/knowledge/final-policy.json`. The original held-out set was post-freeze regression evidence only. No threshold lowering or eligibility-conditioned denominator was used.

Fresh 81-case set: 36 natural EN/TH/MM, 12 generated code-switch, 3 typo-positive and 30 unsupported questions. Positive denominator **51 throughout both layers**, negatives **30 throughout**; no expected-ambiguous questions in this fresh set (N/A, not passed). All 18 original ambiguities and 12 collision groups were checked separately on the unchanged 204-case compatibility set. Fresh questions were authored before development evaluation and never evaluated for tuning. Same AI authored code/questions: mechanical separation, not independent human/native-speaker validation. Full question labels, sources/hashes, failures and per-layer metrics are in existing `KB2_VERIFICATION.json → finalEligibilityAttempt`.

| Fresh metric | Original ranking | Final decision | Unchanged final-decision requirement |
| --- | --- | --- | --- |
| Ranked top-1 | 48/51 (94.12%) | 40/51 (78.43%) | descriptive |
| Decisive correct top-1 | 47/51 (92.16%) | 39/51 (76.47%) | ≥80%: FAIL |
| Top-3 recall | 48/51 (94.12%) | 40/51 (78.43%) | ≥90%: FAIL |
| MRR | 0.941176 | 0.784314 | 51 positive queries |
| Unsupported rejection | 10/30 (33.33%) | 28/30 (93.33%) | ≥90%: PASS |
| False positives | 20/30 | 2/30 | measured |
| English decisive accuracy | 12/15 | 12/15 | ≥75%: PASS |
| Thai decisive accuracy | 11/12 | 11/12 | ≥75%: PASS |
| Myanmar decisive accuracy | 12/12 | 10/12 | ≥75%: PASS |
| Mixed decisive accuracy | 12/12 | 6/12 | ≥75%: FAIL |
| Determinism / unchanged rankings | 81/81 | 81/81 | PASS |

| Original compatibility metric | Original ranking | Final decision |
| --- | --- | --- |
| Ranked top-1 | 152/161 | 137/161 |
| Decisive correct top-1 | 149/161 | 134/161 |
| Top-3 | 153/161 | 138/161 (85.71%, below 90%) |
| MRR | 0.947205 | 0.854037 |
| Unsupported rejection | 21/25 | 24/25 |
| English / Thai / Myanmar / mixed decisive accuracy | 38/44 / 35/39 / 37/39 / 39/39 | 35/44 / 34/39 / 26/39 / 39/39 |
| Original ambiguity / collision groups | 18/18 / 12/12 | 18/18 / 12/12 |
| Unchanged rankings / determinism | 204/204 | 204/204 |

All fresh and compatibility rows remain in denominators, including original seven typo misses and fresh three typo misses. `no_match` after eligibility contributes zero positive recall; preserved internal rankings are never counted as successful final answers. Scores are not probabilities. Unchanged ambiguities remain clarification results, not authorization to answer.

Candidate checks were topic anchors, bounded weighted coverage (minimum 0.6; known-term weight `1+ln((N+1)/(df+1))`, unknown weight 1), monetary-source support for cost requests, explicit insurance evidence and rejection of specific calendar requests against undated content. Ambiguities bypassed eligibility unchanged as required. The checks did improve negatives, but incorrectly rejected eight correctly ranked fresh positives (six mixed-language, two Myanmar); a lexical gate cannot reliably distinguish unsupported concepts from grammatical context here. Do not fix against this now-exposed evaluation set or conceal the final-decision regression with good ranking metrics.

Local Node 24, actual 40-entry/303-keyword dataset: fresh p50 7.454 ms / p95 11.592 ms, compatibility p95 11.315 ms for rank-plus-decision CPU time. No load/SLO claim. Repository loaded once per run; pure ranking/eligibility made no DB writes or provider calls.

Rollback: no original module was changed; temporary eligibility source was removed and archived only as `tests/fixtures/knowledge/rejected-final-eligibility.txt`. Five isolated eligibility unit probes PASS; all 100 regressions PASS; TypeScript and production build PASS; ESLint zero errors, three existing warnings, new files zero warnings. Passing probes verify layer mechanics, not accuracy. Original hashes for all 351 knowledge records match on fresh read-only before/after checks. No original knowledge answers are duplicated in test fixtures, no app/provider/API integration, new infrastructure or dependency.

**MVP recommendation for separate approval:** deterministic category → FAQ title → explicit entry selection → stored multilingual answer, active-status revalidation, truthful language fallback and an undated-content notice. Use existing 8 categories/40 entries; optional literal title filtering is discovery only. No automatic free-text answer selection or AI confidence claim. This is a proposal, not an implemented UI or new API. Stop before KB-3; native/human review and existing production/manual limitations remain open.

Reproduce the archived candidate with `node tests/kb2-final-evaluate.mjs evaluation` / `compatibility` using the existing private acceptance configuration and authorized network access. These intentionally exit nonzero on unmet gates, preserve original engine-source hashes and never call Gemini. Raw reports are embedded in `finalEligibilityAttempt`, with test fixture hashes for repeatability. Earlier rejected results remain in `latestRemediation` and their existing JSONs.

---

## Original KB-2 evaluation (preserved below)

# KB-2 evaluation report

2026-12-06. **Overall retrieval accuracy acceptance: FAIL. KB-3 readiness: BLOCKED.** The implementation remains disconnected from the application.

## Dataset and evaluation conditions

Database source: approved project `student-support-assistant` (`botfwrnpemrhopjjqcjn`), fresh authenticated Student A read through the production repository. All 40 entries, 303 keywords and 120 populated answer fields verified; all eight categories represented by all-entry queries:

| Category | Entries |
| --- | --- |
| campus_info | 5 |
| office_info | 5 |
| regulations | 5 |
| assignment_info | 5 |
| exam_info | 5 |
| technical_support | 5 |
| contact_routing | 5 |
| announcements | 5 |

| Set | Questions | Composition / use |
| --- | --- | --- |
| Development | 272 | 240 exact/context queries (40 entries × 3 languages × 2), 12 real collisions, 20 negatives; calibration allowed |
| Frozen held-out | 204 | 120 natural queries (40 × 3), 40 mixed, 25 unsupported, 7 typos, 12 real collisions; no tuning after evaluation |
| Post-evaluation robustness | 13 | Long/oversized/empty, Unicode formatting, malicious text and undated-announcement probes; engineering checks only |

Unit fixtures add inactive/null/unpublished records, missing translations, malformed records, capacity/truncation and database failures entirely in memory. No live knowledge fixtures were inserted. Questions/expected IDs are stored; university answer text is fetched in memory and is not duplicated into TypeScript/JSON/prompts. Snapshot data hashes identify source records without storing answers.

All labels/questions are machine-authored, grounded in actual records/keyword IDs. No native-language or external blind human review occurred. The held-out file and four engine source files were hash-frozen before first held-out evaluation; thresholds were declared then. Two typo-case language labels were corrected before evaluation, with questions/expected IDs unchanged. The same AI authored code and test labels: mechanical separation reduces tuning leakage but is not independent human validation. Collision cases intentionally repeat development invariants and should not be treated as novel generalization. Mixed queries are generated combinations, not a representative real-world corpus.

The initial development result (217/230 decisive correct) exposed partial phrases outranking full matches. After development-only calibration, 227/230 decisive matches and 230/230 top-3; 22/22 ambiguities, 20/20 negatives, 12/12 collisions, 272/272 deterministic. Initial results are retained. No source or threshold tuning followed held-out evaluation. `heldoutEvaluated:false` inside the frozen policy is its **pre-run snapshot**, not a claim that the run did not occur; the timestamped held-out results record the actual completed evaluation.

## Frozen held-out metrics

| Metric | Actual | Predeclared floor | Verdict |
| --- | --- | --- | --- |
| Ranked top-1 | 152/161 = 94.41% | descriptive; stricter decisive metric below | MEASURED |
| Decisive correct top-1 | 149/161 = 92.55% | 80% | PASS |
| Top-3 recall | 153/161 = 95.03% | 90% | PASS |
| Mean reciprocal rank | 0.947205 over 161 positives | descriptive | MEASURED |
| Unsupported rejection | 21/25 = 84% | 90% | **FAIL** |
| False-positive retrieval | 4/25 = 16% | reciprocal of rejection target | **FAIL** |
| Ambiguity detection | 18/18 | 90% | PASS |
| Collision groups | 12/12 | 90% | PASS |
| Determinism, reversed dataset order | 204/204 | 100% | PASS |

Positive denominator includes 160 natural/mixed questions plus seven typos, excluding six questions labeled ambiguous. Unsupported denominator includes 25 negative questions. Ambiguity denominator includes six natural/mixed queries plus twelve collisions. Ranked top-1 counts correct first candidates even if the engine abstained as ambiguous; decisive top-1 additionally requires `matched`. The original evaluator names the latter `metrics.top1`; `KB2_EVALUATION_SUMMARY.json` provides the explicit naming distinction without altering the frozen original run.

| Query group | Ranked top-1 | Decisive correct top-1 |
| --- | --- | --- |
| en | 39/44 (88.64%) | 38/44 (86.36%) |
| th | 37/39 (94.87%) | 35/39 (89.74%) |
| mm | 37/39 (94.87%) | 37/39 (94.87%) |
| mixed | 39/39 (100.00%) | 39/39 (100.00%) |

Language rows are disjoint: mixed cases counted only as mixed; denominators include their language's typos and exclude expected ambiguities. Every decisive language group exceeds the predeclared 75% floor. This is **machine-labeled metric success with native linguistic quality UNVERIFIED**, not a multilingual production-quality certification. Myanmar library synonym success can arise from generic question-word overlap; the unsupported basketball query exposes the same risk.

## Incorrect decisions and limitations

| Case | Query | Expected | Actual |
| --- | --- | --- | --- |
| heldout-17-mm | အလုပ်တင်ရမယ့် နောက်ဆုံးရက်ကိုဘယ်လိုသိနိုင်လဲ | matched [17] | matched [16, 29] |
| heldout-18-th | การส่งงานต้องใช้รูปแบบไฟล์ใด | matched [18] | ambiguous [16, 18] |
| heldout-29-th | ปัญหาอัปโหลดไฟล์ต้องติดต่อฝ่ายไหน | matched [29] | ambiguous [29, 20] |
| heldout-35-en | I need help with an attendance issue in class. | matched [35] | ambiguous [35, 11] |
| heldout-35-th | ปัญหาการเข้าเรียนควรแจ้งใคร | matched [35] | ambiguous [35, 11] |
| heldout-unsupported-1 | How much is the student parking fee? | no_match [] | matched [5] |
| heldout-unsupported-2 | What scholarship deadline applies to doctoral students? | no_match [] | matched [17] |
| heldout-unsupported-3 | What are the exact library opening hours tomorrow? | no_match [] | matched [8, 1] |
| heldout-unsupported-19 | ဘတ်စကက်ဘောကွင်း ဘယ်မှာရှိလဲ | no_match [] | matched [1] |
| heldout-typo-0 | libary | matched [1] | no_match [] |
| heldout-typo-1 | registar office | matched [6] | no_match [] |
| heldout-typo-2 | finace office | matched [7] | no_match [] |
| heldout-typo-3 | exm timetable | matched [21] | no_match [] |
| heldout-typo-4 | passwrod reset | matched [26] | no_match [] |
| heldout-typo-5 | หองสมุด | matched [1] | no_match [] |
| heldout-typo-6 | စာမေးပွဲအချိန်ဇယာ | matched [21] | no_match [] |

All seven typos miss: no typo tolerance was implemented. Four unsupported questions false-match broad keywords (parking fee, scholarship deadline, tomorrow's library hours and Myanmar basketball location). Four expected-decisive questions abstain as ambiguous (three still rank the correct candidate first); one Myanmar deadline query chooses another topic. The false matches can return irrelevant stored content despite accurate language selection; freshness flags do not repair relevance. Do not integrate this candidate into live generation.

## Performance and request cost

Node 24 local CPU, 40-entry/303-keyword in-memory dataset; each question timed once, first included, reverse-order determinism run excluded from timing. Held-out 204 queries: p50 **4.459 ms**, p95 **7.510 ms**, max **30.071 ms**. Authenticated cold repository load **671.356 ms**, five GET requests (Auth, own role, categories, active entries, eligible keywords). Pure subsequent ranking on this batch snapshot makes no further database calls; production wrapper has no cache and repeats the five-request load per valid invocation. These are local observed samples, not a production SLO or concurrent-load benchmark.

Robustness 13/13 expected decisions, 13/13 determinism; p95 **68.378 ms**, including long inputs. These probes were authored after the held-out failures and do not supersede the failed accuracy gate. No model/provider calls participate in retrieval evaluation.

## Rerun commands

`node --test tests/knowledge.test.mjs`; `node tests/kb2-repository-live.mjs`; `node tests/kb2-evaluate.mjs development`; `node tests/kb2-evaluate.mjs heldout`; `node tests/kb2-evaluate.mjs robustness`.

Live commands require the existing gitignored acceptance configuration and network approval. Never print credentials. The held-out command intentionally exits nonzero on this frozen failed gate; preserve original reports before rerunning and do not treat it as an infrastructure failure. `node tests/kb2-api.mjs` exercises the existing subject pipeline, creates dedicated synthetic application fixtures and retains them; it is not a read-only catalog script. Do not rerun it merely to improve retrieval scores.

Next quality revision requires separately reviewed negative/concept coverage, explicit abstention evaluation, new independent holdout and native English/Thai/Myanmar review. Do not lower the failed threshold or add hardcoded university answers.
