# Final UI rollback guide

No rollback was executed. Never reset the whole worktree to Git HEAD: it predates accepted security and UI work. Never reset the database, rerun migrations, rewrite migration history, weaken grants/RLS/Auth settings or delete retained fixtures to revert presentation.

## Default: revert only the Stage 10 semantic slice

1. Archive the current Stage 10 source, reports and screenshots in a private local review directory.
2. Verify the five pre-stage copies against `STAGE10_START_BASELINE.json` and the rollback entries in `STAGE10_CHANGED_FILES.json`.
3. Restore only:

| Current file | Verified pre-Stage 10 copy |
| --- | --- |
| `src/app/page.tsx` | `docs/rollback/stage10/src/app/page.tsx.rollback` |
| `src/components/ui/DropdownMenu.tsx` | `docs/rollback/stage10/src/components/ui/DropdownMenu.tsx.rollback` |
| `src/components/chat/AiMarkdown.tsx` | `docs/rollback/stage10/src/components/chat/AiMarkdown.tsx.rollback` |
| `docs/DESIGN_SYSTEM.md` | `docs/rollback/stage10/docs/DESIGN_SYSTEM.md.rollback` |
| `docs/UI_REDESIGN_PLAN.md` | `docs/rollback/stage10/docs/UI_REDESIGN_PLAN.md.rollback` |

4. Archive the newly created `tests/stage10-*.mjs` outside the test/source roots if restoring the prior test baseline. Keep evidence and the incident record. No existing test file or dependency manifest needs restoration for this slice.
5. Run `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build -- --webpack`. Restart only the verified local workspace server; rerun accepted Auth/role, ownership, AI persistence/title/resume and Realtime messaging workflows.
6. Record that this rollback restores the known unsupported landing language label dangling closed-menu relationships and generic labelled code blocks. Retest and obtain review; do not silently call the previous accessibility state equivalent.

The `.rollback` suffix keeps copies outside TypeScript/Next routes. No database or dependency rollback is required for Stage 10.

## Earlier accepted UI slices

Use the corresponding checkpoint, start manifest, changed-file inventory and rollback manifest. `STAGE10_ROLLBACK_AUDIT.json` verifies referenced historical copies without restoring them. Counts there are references, not necessarily unique files.

Reverse dependency order for a deliberately approved wider rollback is Stage 9 → Stage 8 → Stage 7 → Stage 6.1 → Stage 6 → Stage 5.1 → Stage 5 → Stage 4.1/title-sync → Stage 4 → Stage 3 → Stage 1/2. This is a review sequence, not an instruction to execute a broad rollback. Restore only paths listed for the chosen slice. New modules/tests must be archived outside compilation/test roots before checking an older version: unused source still typechecks.

Stage 5 introduced `react-markdown`/`remark-gfm`; if reverting before that boundary, restore the matching package manifests/lockfile and source together, then install from the approved lockfile. Never leave imports for removed dependencies. Later slices do not require dependency changes.

Earlier UI rollback can reintroduce known usability, accessibility and recovery defects. Prefer the latest accepted compatible checkpoint; do not bypass current security restrictions to make obsolete client writes work. Preserve the existing hardened server/migration target. Any security or backend compatibility repair requires separate owner review.

## Database and operational boundaries

- Knowledge data is never part of a UI rollback. Preserve all 351 original records, IDs, relationships and hashes.
- Migration 005's failed preservation incident and unverified receipt remain historical facts. No success marker or migration-history rewrite is a rollback step.
- Synthetic records, request IDs, messages and usage effects from acceptance remain retained. Do not erase them to reset a quota or reproduce a screenshot.
- Production SMTP, confirmation, redirect and recovery settings were not changed and require no rollback here. Do not disable verification/rate limits as a recovery shortcut.
- This stage does not deploy. Any future deployment/release and its operational rollback must be explicitly authorized and use the separate readiness gates.
