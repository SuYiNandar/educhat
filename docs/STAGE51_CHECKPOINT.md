# Stage 5.1 — targeted readability correction

5 December 2026. **PASS for targeted acceptance review; stop here.** This correction supersedes the earlier assumption that zero document overflow alone established Markdown table usability. The original Stage 5 reports are retained as historical evidence.

## Root cause and rendering fix

The outer Markdown wrapper applied overflow-wrap:anywhere. Tables inherited that break strategy and used w-full, allowing the auto table algorithm to shrink wide-table columns into narrow character stacks. The baseline measured wide columns as small as **33.1px at 320px** and **39.3px at 1440px**, with cells up to **717px/617px** tall, despite zero document overflow.

Tables now use intrinsic max-content width with a full-container minimum; table/cells explicitly restore normal word breaking. Cells retain a **160px minimum**, 384px maximum constraint, 12px horizontal/8px vertical padding and 14px text. The outer named, keyboard-focusable region contains horizontal scrolling. Semantic table/thead/tbody/tr/th/td and column-header scopes remain intact. No overflow is hidden at the document to conceal clipping.

Actual fixtures after the fix: ordinary table columns are at least **160px**, with at most **57px** cell height. The wide fixture has columns at least **301.9px**, a **5984.7px** intrinsic table width and maximum **37px** cell height. Its width intentionally exceeds the viewport: users can pan/scroll to later columns without crushed text. All document widths remain equal to the tested viewport. English, Thai and Myanmar text is preserved and readable rather than forcibly broken into individual characters.

## Other targeted polish

- A 44px named Conversation details control opens the existing accessible Modal with the full title and subject. Both wrap within the dialog; Escape and focus restoration pass at every width/theme. Stored/display title rules are unchanged. No Rename action or backend operation was added.
- Placeholder is now “Ask about this subject…”; the actual subject remains in the header/details. No draft, IME, limit or request-reconciliation code changed.
- Transcript gap tokens reduced from 28/36px to 20/24px. Assistant identity/body/control spacing tightened while retaining 44px copy targets and the existing 1.8 reading line height.
- Fenced code retains preformatted whitespace and internal horizontal scroll, with a 14px code font and no inline-code padding/background nesting. Named focusable regions retain explicit focus outlines; ArrowRight scrolling passes in both themes.

## Copy code feasibility

Individual Copy code controls are feasible without schema, API or dependency changes: a small frontend code-block component could retain a pre/code ref, copy that block's text through the existing Clipboard API approach and announce actual success/failure. It should preserve indentation/newlines, have a specific accessible name, keep its button outside the scrolling code area and handle permission denial without false success. Raw HTML must stay disabled. This was an assessment request; no additional Copy code controls were introduced. Existing Copy response is unchanged. No backend approval is needed for that frontend design, but implementation remains a separate scope decision.

## Verification

| Check | Passed | Failed | Blocked | Skipped / limitations |
|---|---:|---:|---:|---|
| Targeted actual-browser readability/accessibility | 42 | 0 | 0 | Desktop Chrome; physical mobile/AT hardware unverified |
| Existing regression suite | 51 | 0 | 0 | Includes actual renderer XSS/safe URL and prior pending/retry tests |
| Live API acceptance | 30 | 0 | 0 | Four existing intentional skips retained |
| Live-provider grounding/language/handoff cases | 8 | 0 | 0 | Samples do not prove all possible model outputs |

ESLint zero warnings, TypeScript and the production Webpack build pass. Tests run against the current Stage 5.1 build. The targeted browser suite covers ordinary and 18-column stress tables in **both themes at 320, 390, 768, 1024 and 1440px**, checks minimum column width, bounded cell height, font/padding, normal wrapping, actual contained scrolling, document width and table semantics. Keyboard checks verify table/code scrolling and visible focus, plus title-modal dismissal/restoration. Unsafe HTML/images and unsafe links remain blocked. These readability assertions extend, rather than replace, overflow checks.

Before and after use identical browser-only multilingual fixtures and viewports at **device scale factor 2**, saved at full native resolution without image resizing. Both leftmost and last columns are captured, along with code and complete-title states. See screenshots/stage51/index.html. Baseline measurements are observations of the confirmed defect, not falsely labeled passing readability tests.

This targeted checkpoint did not repeat the full 13-route/five-width browser sweep: earlier Stage 5 evidence remains historical. API acceptance checks authorized application routes/security again. No unrelated layouts or route contracts changed. Physical keyboard/safe-area behavior and screen-reader hardware remain unverified; native markup/keyboard checks are not a complete accessibility certification. Live signup/email, daily-100 quota exhaustion and destructive submissions remain intentional skips.

## Data, security and rollback

Fresh read-only before/after checks preserve **351/351 original records and hashes**:

- categories 8: `703e6715e1a16797c4e697e318824921`
- knowledge_entries 40: `c9b475c59a09792a2d817252682aa781`
- keywords 303: `6afe565a9ea425b195280bde28b4a308`

No schemas, migrations, RLS, Auth/SMTP settings, API contracts, Gemini behavior, session/draft/retry logic or knowledge content changed. No records were deleted. Existing synthetic API fixtures are retained. All preexisting source bytes except the four targeted presentation files match STAGE51_START_BASELINE.json. Dependencies are unchanged.

For rollback, archive the four current presentation files and restore their verified `.rollback` copies under docs/rollback/stage51/ to their original paths. Hashes must match STAGE51_START_BASELINE.json. Rebuild and rerun the accepted tests; keep the known pre-fix table limitation visible if reverting. Do not reset Git, the database or migration history. No backend rollback is needed.

Stage 6, Knowledge Base integration, manual renaming and production-authentication configuration remain unstarted. No commit or push was performed.
