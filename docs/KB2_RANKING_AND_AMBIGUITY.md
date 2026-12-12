# KB-2 ranking and ambiguity

Frozen version: source hashes in `tests/fixtures/knowledge/acceptance-policy.json`. Weights calibrated on development only; original development failure evidence retained. Scores are heuristic evidence weights, not factual confidence or probability.

## Formula

Normalize each keyword and group shared phrases globally across all language tags. Per entry, deduplicate the normalized phrase; prefer the requested/inferred answer-language keyword, then lowest keyword ID. Repetition in a query never adds evidence. Titles may match as normalized phrases; do not duplicate a keyword with the same normalized title.

For each evidence item:

- Exact normalized whole-query keyword: `300 + min(40, 2 × normalized Unicode code-point length)`.
- Contained full keyword phrase: `200 + min(40, 2 × length)`.
- Contained title phrase: same `200 + specificity`.
- Partial keyword: at least two unique segmented words overlap and coverage ≥ 0.5; `min(140, 100 + 10 × overlap + floor(10 × coverage))`.

`score = strongest evidence + min(24, 8 × additional distinct phrases) + min(12, 3 × title-token overlap not already covered by strongest phrase) + language alignment (2 or 0) − shared strongest-phrase penalty (8 or 0)`.

This keeps partial evidence below full phrases and rewards bounded specificity and distinct context. English stopwords are excluded from token overlap; Thai/Myanmar generic question words are not comprehensively excluded, a demonstrated limitation. Narrow development-derived software-library and cooking-recipe exclusions are explicit lexical guards, not a general out-of-domain classifier.

Discard score below 90. Sort by descending score, then ascending actual entry ID for stable presentation only. A top-two gap ≤ 8 returns `ambiguous`, with plausible candidates within that gap (at least three capacity, default three; caller limit bounded 1–10). Otherwise return the top candidate and alternatives (default combined top three). ID tie-breaking never converts tied evidence into a decisive answer. Returned candidates preserve actual data; entries without any available answer are rejected by repository validation.

The minimum score is not a semantic answerability check: a supported keyword in an unsupported question can still match. Four held-out false positives demonstrate that weakness. A later separately evaluated revision needs stronger concept/facet coverage or abstention, with newly held-out negative questions; do not patch the current frozen engine against these same test labels and claim independent success.

## Actual collision findings

The twelve KB-1 groups include repeated normalized phrases tagged across languages. Preserve all twelve fixtures rather than claiming twelve unique phrases. Shared evidence is computed across language tags, so a phrase can have more candidates than one language-specific collision pair.

| Group | Keyword / query language | Expected plausible entry IDs | Result |
| --- | --- | --- | --- |
| collision-1 | enrollment / en | 6, 32 | PASS: ambiguous; all expected IDs retained |
| collision-2 | academic documents / en | 6, 10 | PASS: ambiguous; all expected IDs retained |
| collision-3 | receipt / en | 7, 33 | PASS: ambiguous; all expected IDs retained |
| collision-4 | assignment clarification / en | 19, 31 | PASS: ambiguous; all expected IDs retained |
| collision-5 | technical support / en | 20, 30, 34 | PASS: ambiguous; all expected IDs retained |
| collision-6 | ลงทะเบียนเรียน / th | 6, 32 | PASS: ambiguous; all expected IDs retained |
| collision-7 | ค่าเทอม / th | 7, 33 | PASS: ambiguous; all expected IDs retained |
| collision-8 | IT support / en | 30, 34 | PASS: ambiguous; all expected IDs retained |
| collision-9 | ฝ่ายสนับสนุนด้านเทคนิค / th | 30, 34 | PASS: ambiguous; all expected IDs retained |
| collision-10 | IT support / th | 30, 34 | PASS: ambiguous; all expected IDs retained |
| collision-11 | technical support / mm | 20, 30, 34 | PASS: ambiguous; all expected IDs retained |
| collision-12 | IT support / mm | 30, 34 | PASS: ambiguous; all expected IDs retained |

All twelve passed in development and held-out evaluation. Across all labeled held-out ambiguity cases: 18/18. This validates tested collisions, not universal ambiguity detection. Specific context is measured separately through natural questions; four expected-decisive questions remained ambiguous, and one Myanmar deadline question selected an incorrect entry. Full failures are in `KB2_EVALUATION_HELDOUT.json`.
