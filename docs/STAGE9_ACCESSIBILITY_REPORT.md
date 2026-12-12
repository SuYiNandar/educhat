# Stage 9 accessibility evidence

Review checkpoint: 5 December 2026 (Asia/Bangkok). Target: WCAG 2.2 AA; this is an engineering assessment, not a complete conformance certification.

## Confirmed findings and fixes

- Long, independently scrolling AI and direct-message transcripts lacked reliable keyboard entry. The long-DM fixture exposed axe `scrollable-region-focusable`, even though ordinary short-page scans passed. Both transcripts are now named, focusable regions with visible inset focus outlines. PageDown and reading-position preservation are browser-tested.
- Multiple Markdown tables used identical named region landmarks. The wide-table fixture exposed axe `landmark-unique`. Each table remains a labelled keyboard-focusable group within its named transcript, preserving semantic table/th/td markup and contained horizontal scrolling. No axe rule was disabled.
- History links could be 21px high; inbox All/Unread controls were 36px high. These primary row/filter controls now have at least 44px height. Jump-to-latest and teacher-handoff controls receive the same touch-target height. This does not claim that every inline text link must be 44px square.
- A long AI draft at 844×390 left only 40px of transcript. Input growth now respects the visual viewport, leaving 115px in the measured case; desktop growth remains capped at 160px and direct-message input at 112px.

## Final automated and keyboard coverage

- 52 ordinary-page axe scans: all 13 routes, light/dark, 390/1440px. Zero reported violations. The raw scans also retain 154 incomplete node/rule instances (4 aria-prohibited-attr, 106 aria-valid-attr-value, 44 color-contrast); these require manual review and are not counted as passes. The broad browser sample contains 86 rendered contrast pairs, minimum 5.62:1, but does not close every axe incomplete result.
- Three additional state scans: full-title dialog, mobile drawer and long direct-message transcript. Zero reported violations.
- Two additional Markdown stress scans, light/dark: zero reported violations. Total: 57 final axe scans. Ordinary scans alone missed both stress-state findings; retain that distinction.
- Broad Chromium route suite covers field labels, accessible names, focus visibility, modal trapping, Escape dismissal/restoration, teacher owner/read-only controls, keyboard navigation, themes and responsive layouts.
- Dedicated interaction checks cover transcript keyboard scrolling, unchanged reading position while pending/acknowledging responses, latest-message navigation, exact Unicode selection and real clipboard copying, full-title access and mobile drawer focus. Clipboard contents in evidence are equality results only.
- Markdown suite: 42 assertions, semantic/readable ordinary and wide tables, contained scrolling, safe links/sanitization, code presentation/copy and keyboard interaction. Messaging fixture suite: 18 assertions, multilingual layout, date grouping, IME, limits, errors/recovery and bounded composers.
- Reduced-motion contexts, Light/Dark/System behavior and persistence remain covered. Contrast regression tests cover semantic token pairs and control outlines; browser checks cover sampled rendered text. Neither proves every possible state has been reviewed by a human.

## Reflow and mobile limits

All 13 routes are tested at 320/390/768/1024/1440px. Additional reduced-height/landscape measurements and 200% CSS root text sizing pass the checked bounds. Intentional table/code scrolling remains inside its own container.

The native Chrome zoom shortcut probe did not change the browser viewport or zoom metrics in this runtime. Native browser-chrome 200% zoom is therefore UNVERIFIED. CSS text sizing and 320px reflow are separate passing checks, not a substitute claim. Simulated visual-viewport resizing is not physical keyboard verification.

Physical VoiceOver/NVDA/TalkBack operation, actual mobile keyboard/safe-area hardware, platform font rendering and broad native-speaker linguistic review remain UNVERIFIED. Accessible names/semantics and axe results are useful evidence, not proof of hardware screen-reader compatibility. Firefox launch availability and WebKit engine coverage are documented in the checkpoint; neither constitutes Safari/iOS/Android certification.

Raw evidence: STAGE9_AUDIT_AFTER.json, STAGE9_INTERACTIONS.json, STAGE9_MARKDOWN_BROWSER.json, STAGE9_MESSAGING_FIXTURES.json, STAGE9_ROUTES_BROWSER.json and STAGE9_NATIVE_ZOOM_PROBE.json. Initial failures are retained separately and excluded from final passing totals.
