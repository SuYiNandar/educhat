# KB-2 normalization specification

Historical specification for deferred automatic retrieval. The original implementation is now preserved at `tests/fixtures/knowledge/deferred-normalize.txt`, outside production code; the tests below continue to exercise that archived candidate. This specification does not describe guided Campus Assistant selection.

Implementation: `src/lib/knowledge/normalize.ts`. Tests: `tests/knowledge.test.mjs` and labeled fixtures under `tests/fixtures/knowledge/`.

1. Reject non-string input and more than 4,000 JavaScript UTF-16 code units before normalization. No silent truncation. Empty/punctuation-only input returns `no_match`.
2. Apply Unicode NFC, English-locale lowercasing, zero-width-space to ordinary space, punctuation/symbol runs to spaces, whitespace collapse and trimming.
3. Preserve meaningful Thai/Myanmar combining marks, ZWJ and ZWNJ. Do not apply NFKC, transliteration, diacritic stripping or unverified Zawgyi conversion.
4. Use `Intl.Segmenter` word segmentation (`en`, or combined `my`/`th` for relevant scripts), unique tokens and a small explicit English stopword set. Thai/Myanmar do not rely solely on whitespace. Runtime ICU versions can affect segmentation; ordering is deterministic under the evaluated Node 24/ICU environment, not a promise across all future ICU releases.
5. English/Latin phrases require Latin/numeric boundaries, handling preceding combining marks, preventing `art` inside `department`. Cross-script loanword adjacency is allowed. Thai/Myanmar contiguous phrases require grapheme boundaries; partial matches additionally use segmented words. This is lexical matching, not semantic intent recognition or a comprehensive linguistic tokenizer.
6. Answer-language precedence: recognized `options.requestedLanguage` → bounded explicit language-request patterns in the message → `options.contextLanguage` → dominant script → English for no detected script. Script-count ties are stable (Myanmar, Thai, English). Explicit preference overrides script. `my`, `my-MM` and `mm` map to stored `mm`; `en-*`/`th-*` map to their supported roots. Unsupported preferences fall through.
7. Recognized English requests use answer/reply/respond/explain in English/Thai/Myanmar/Burmese; small Thai/Myanmar patterns are explicit in source. This is not exhaustive language-intent comprehension. Select actual preferred answer if nonempty, else English, Thai, Myanmar in that order; return actual `answerLanguage` and `translationFallback` without translation or false labeling. `requestedLanguage` records an explicit preference, not inferred script.

No fuzzy matching, stemming, synonym dictionary, embeddings or external translation. All seven held-out typos missed; documented failures are retained. Myanmar/Thai natural phrasing and synonym quality require native review. Machine-authored tests are not native-language certification. Mixed-script positive tests are generated combinations and easier than arbitrary real-world mixed language.

Robustness probes cover long but bounded input, oversized input, formatting, empty/punctuation-only questions and malicious text. They were added after held-out evaluation, are engineering probes, and are not independent accuracy evidence. No normalization/ranking source was tuned after the frozen held-out run.
