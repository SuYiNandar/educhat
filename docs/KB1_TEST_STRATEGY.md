# KB-1 testing and acceptance strategy

## Owner-catalog closure — 6 December 2026

**This update supersedes the initial API-only catalog uncertainty below.** All860 supplied rows have been reviewed;728 scoped comparisons pass with0 failures. Current7 tables/38 columns/20 constraints/14 indexes/7 policies/4 function hashes and their queried privileges match the corrected target. No user-defined trigger exists in those7 selected tables. Knowledge counts/hashes and sequence values match the original baseline.

Migration-history relation absence is confirmed, but execution versions and the original005 receipt remain UNVERIFIED. Future-object defaults remain broad; current sequence ACLs/schema USAGE/role flags were not queried. No whole-database security claim is made. See [owner reconciliation](KB1_OWNER_CATALOG_RECONCILIATION.md), [comparison JSON](KB1_CATALOG_COMPARISON.json) and [review-only structural SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql). No SQL migration was executed.

Standalone KB-2 retrieval is safe under the verified existing SELECT boundaries and is authorized by the later KB-2-only request after this closure; schema/API/persistence/RPC changes remain unapproved. Earlier pending-owner statements describe the initial API-only investigation and are superseded by this section.

This is a future evaluation plan plus clearly identified audit evidence. No campus retrieval implementation or live campus provider test has run in KB-1. Prior Stage9.1/Stage10 application acceptance is baseline evidence, not a new KB accuracy result.

## Executed audit checks

- Complete service SELECTs of the three KB tables, canonical original hashes and row counts.
- Row relationships, zero orphans, status/language distributions, nonempty answer coverage, per-entry keyword-language coverage, normalization and duplicate/ambiguous keyword analysis.
- Fresh API-declared columns/types/PK/FK relationships; actual nested joins and trusted Student A/B/Teacher A/B reads; anonymous denial. Normal Auth session bookkeeping occurred, but no application-data mutation.
- Explicit metadata probes returning PGRST106; fresh owner-only catalog checks remain UNVERIFIED, not passed.
- Start/end knowledge-hash checks and SHA256 protection of all preexisting source/tests/migrations/evidence.

The owner catalog SQL is prepared but unexecuted here. SQL CHECK/index/policy definitions from the historical export are not presented as freshly tested. No negative live write test, provider call, schema change or new conversation was necessary for this documentation-only phase. ESLint/TypeScript/production/regression/API/browser suites are not rerun merely to relabel prior results; their source remains unchanged.

The owner SQL also received a **local PREPARE syntax/type-binding check with explicitly synthetic empty CTE bindings** and seven system-relation substitutes. No application table or migration was created, and the prepared query was not executed. This caught a default-ACL `text || "char"` ambiguity, corrected by an explicit text cast in both scripts. Initial diagnostics remain in `KB1_CATALOG_SQL_CHECK_INITIAL.json` and the schema-absence attempts; the final limited check is `KB1_CATALOG_SQL_CHECK.json`. It is not a live catalog-state or query-execution PASS.

## Labeled dataset required before thresholds

Build a reviewed reference tied to the actual baseline hashes, with entry IDs, language, scope, expected candidate set, supported facts, forbidden extrapolations, ambiguity decision and fallback/contact expectation. Do not invent university facts.

At least one independent question per40 entries ×3 answer languages gives a **120-case coverage floor**, not a statistically sufficient acceptance suite. Add separately counted paraphrases, short/exact queries, Thai/Myanmar unspaced forms, mixed language, English borrowed terms in th/mm rows, spelling errors, numerical/negation variants, follow-ups and unsupported questions. Keep exact-keyword and holdout natural-language results separate.

Required challenging labels:

- Every one of the12 same-language collision groups and27 cross-language repeated phrases; appropriate multiple valid IDs or clarification rather than forced single-entry truth.
- Keyword105 NFC equivalence without changing source bytes, Myanmar combining marks/graphemes, Thai phrase boundaries, punctuation, whitespace and long/unbroken identifiers.
- Library location versus absent library hours; office8's lunch break versus absent full timetable; attendance11 without a percentage; late rules14/24 without an invented penalty/allowance.
- Assignment16–20 and exam21–25 checking guidance versus actual selected-teacher requirements/dates/rooms. A campus record cannot override the selected subject's verified teacher facts.
- Announcement36–40 relevance without a dated notice: no claim of a current cancellation/latest announcement; unsupported product-capability claims must not become trusted app instructions.
- LMS26 recovery guidance versus EduChat's separately gated recovery flow. Ambiguous “cannot log in” questions should identify the system rather than invent a missing EduChat control.
- Actual related-office labels without invented phones, emails, URLs or account IDs; user-authorized existing teacher messaging versus unsupported office messaging.

Use development/holdout splits that avoid merely tuning to copied keyword strings. Stratify categories and languages, and preserve a reviewed ambiguity/unsupported set. Human review must distinguish factual consistency with internal data from external institutional verification and native translation fidelity.

## Metrics and acceptance decisions

| Metric | Definition / evaluation boundary |
| --- | --- |
| Top-1 retrieval accuracy | Correct accepted first result among labeled answerable, unambiguous questions; report denominator/category/language. |
| Top-3 recall | Whether an accepted relevant entry is included; additionally report multi-entry coverage when the label requires several sources. |
| Incorrect retrieval rate | Irrelevant selected evidence, separately for answerable, ambiguous and unsupported questions. |
| Unsupported fallback accuracy | Correct limitation/clarification on questions with no sufficient evidence, including stale-announcement cases. A relevant meta-entry is not a factual answer. |
| Grounded factual accuracy | Supported atomic claims and forbidden extrapolations checked against actual used evidence, not the model's confidence. |
| Language quality | Requested/detected language, preservation of names/numbers and native-reviewed meaning/fluency; nonempty fields do not prove this. |
| Routing accuracy | Stored scope respected; appropriate clarification/navigation without cross-subject leakage or automatic contact. |
| Latency/errors | Retrieval read/CPU, provider, total claimed request, retries, failure rate; hardware/workload/model and percentiles documented. |
| Security exposure | Zero unauthorized rows/credentials/private prompts/cross-account citations in the evaluated cases. |

Ranking weights, non-security accuracy targets and fallback thresholds are **NOT SET before labeled baseline measurement**. Propose them after KB-2 development results and freeze them before holdout/live-provider acceptance. Record failures and confidence limitations, not universal AI accuracy claims.

Hard invariants are not postponed for calibration: zero unauthorized exposure, original351 hashes unchanged, deterministic fixed-input ranking, no fake citation/action, no cross-scope provider context, no duplicate persisted pair, no quota/replay bypass, and no unsafe HTML execution in tested cases.

## Deterministic and database regressions

Use isolated fixtures for inactive/NULL-status rows, missing translations, malicious source content and conflicting records. Do not insert or modify those cases in the retained live KB.

Verify:

1. Only active, authorized rows enter retrieval; error/empty/no-match/ambiguous/stale states are distinct.
2. Stable ranking and deduplication with all supported language aliases; no English-only whitespace assumptions.
3. Query strings cannot affect SQL/schema/column selection; bounded repository results and no credentials/debug fields in public DTOs.
4. Owned scope immutable by endpoint spoofing; student A cannot read/continue/cite B's session, and teachers cannot access private AI histories.
5. Cross-user and cross-scope request-ID collisions, same-ID changed payload, completed replay, concurrent sends, stale leases, role revocation and deletion/ownership races.
6. One shared six/minute and100/rolling-day budget; session deletion does not reset usage; campus does not bypass claims. Respect existing replay-retention lifetime rather than promising a permanent UUID registry after approved deletion.
7. Atomic message pair, title, evidence snapshots and replay response. Citation/source-drift failure must leave no partial pair or false completed request.
8. Effective table/column/function/default privileges, RLS, SECURITY DEFINER search paths and PostgreSQL17 MAINTAIN. Validate new migrations on existing/fresh isolated installations without modifying001–005.

## Provider and browser acceptance after integration approval

Live Gemini tests use reviewed synthetic questions/reference data and bounded spend. Include source and user prompt injections in English/Thai/Myanmar/mixed input, hidden-prompt/key extraction, incorrect citation IDs, missing data, contradictory data, rate/provider timeout/model failure and response validation. Do not send other users' private histories or treat a small suite as universal accuracy evidence.

Preserve all13 old routes at320/390/768/1024/1440px; add approved campus routes to the same matrix. Check Light/Dark/System, zero unintended document/container overflow, readable internally scrolling Markdown tables/code, native200%/400% zoom, visible transcript text, focus retention, drawer/dialog trap/Escape/restoration, IME/drafts, copy, pending/retry reconciliation and one shell/header/composer.

Test real new campus session creation/reopen/continue, history/recents titles and scope-aware links, subject sessions unchanged, trusted teacher controls and direct-write denial, real Realtime/unread/reconnect and logout/session isolation. Destructive live retained-record submissions remain skipped unless explicitly authorized.

Repeat comparable idle-request measurements using the same route/account, duration, browser, row workload and Realtime state; disclose workload growth and any intercepted no-op acknowledgements as in Stage9.1. Measure campus retrieval latency separately; do not add a global KB polling loop.

Run ESLint, TypeScript, existing/new regressions, production build, dependency audit, relevant authenticated API/provider cases and cross-browser tests at each approved implementation checkpoint. Preserve raw FAIL/BLOCKED/SKIPPED/UNVERIFIED distinctions. Firefox, physical mobile keyboards, screen readers and native-language review remain explicit environment/manual gates where unavailable; axe alone cannot certify WCAG2.2 AA.

## Final integration gate

KB-8 needs approved schema/API/RLS and owner catalog evidence, all hard security/data invariants, agreed measured retrieval/routing/quality thresholds, preserved existing workflows, safe source attribution/fallback and original knowledge hashes. Production SMTP/verification/recovery and broader release acceptance are separate gates, not solved by campus retrieval. Stop for review before Admin Portal or any unapproved work package.
