# Final UI acceptance matrix

5 December 2026. Every row separates historical implementation evidence from new Stage 10 executions. Prior pass counts are not added to new executions. Superseded failures remain preserved; implementation completion alone is not acceptance.

| Stage | Implemented/protected scope | Historical checkpoint | New Stage 10 evidence | Current disposition / limits |
| --- | --- | --- | --- | --- |
| Phase 1A/security recovery | Trusted roles, restricted profiles/ACLs, atomic AI/replay/quotas; owner-reported corrected target; original005 receipt unverified | PHASE1_IMPLEMENTATION.txt; PHASE1B_ACCEPTANCE.txt;005_RECOVERY_INVESTIGATION.txt | 71 final-source regressions; STAGE10_API_RESULTS.json | PASS tested regression scope; fresh exact catalogs UNVERIFIED |
| Phase 1B | Dedicated-account Auth/API/Realtime baseline; teacher provisioning retained | PHASE1B_FINAL_ACCEPTANCE_REPORT.txt | STAGE10_API_RESULTS.json; STAGE10_PUBLIC_BROWSER.json | PASS; mail/destructive/daily-limit live skips retained |
| Phase 1C | Original four failures: owner controls, labels/names, modal keyboard and contrast | PHASE1C_BROWSER_ACCEPTANCE.txt | STAGE10_ROUTES_BROWSER.json; STAGE10_TEACHER_BROWSER.json; STAGE10_AUDIT_AFTER.json | Original four remediated; hardware/full-WCAG limits separate |
| Stages 1/2 | Browser fixes and semantic design-system foundations | STAGE1_2_CHECKPOINT.md | STAGE10_ROUTES_BROWSER.json; STAGE10_INTERACTIONS.json | PASS tested scope |
| Stage 3 | Shared shell, navigation modes, mobile drawer, themes/recents/unread | STAGE3_CHECKPOINT.md | STAGE10_ROUTES_BROWSER.json; STAGE10_SYSTEM_BROWSER.json | PASS; physical-device limits retained |
| Stage 4 + title remediation | Subject discovery, honest data states, bounded history/previews; metadata event sync | STAGE4_CHECKPOINT.md | STAGE10_STUDENT_RESULTS.json; STAGE10_AI_RESUME_BROWSER.json | PASS; no backend session idempotency/durable drafts added |
| Stage 4.1/manual issues | Immediate pending/retry, correct handoff/capabilities, historical Auth rate cause | MANUAL_TESTING_REMEDIATION_REPORT.md | STAGE10_AI_PENDING_BROWSER.json; STAGE10_LIVE_LANGUAGES.json; STAGE10_PROVIDER_CASES.json | PASS development; production mail BLOCKED; original warning correlation limits preserved |
| Stage 5 | Safe AI transcript, display-title derivation, copy, reader control and drafts | STAGE5_CHECKPOINT.md | STAGE10_MARKDOWN_BROWSER.json; STAGE10_INTERACTIONS.json; STAGE10_LIVE_COPY.json | PASS; manual Rename deferred |
| Stage 5.1 | Readable wide tables/internal pan, full titles and concise composer | STAGE51_CHECKPOINT.md | STAGE10_MARKDOWN_BROWSER.json | PASS ordinary/wide tables; per-block Copy code deferred |
| Stage 6 | Shared messaging, real unread/preview, safe text, retry/Realtime/reconnect | STAGE6_CHECKPOINT.md | STAGE10_LIVE_MESSAGING.json; STAGE10_MESSAGING_FIXTURES.json | PASS; presence/media/read receipts unsupported |
| Stage 6.1 | Long names/composer cap, intentional fixture errors and duplicated-raster investigation | STAGE61_CHECKPOINT.md | STAGE10_AI_LAYOUT_AFTER.json; STAGE10_ROUTES_BROWSER.json; STAGE10_MESSAGING_FIXTURES.json | PASS current DOM; exact old raster trigger unverified, images preserved |
| Stage 7 | Real teacher metrics, owned subjects, five categories/forms and read-only non-owner | STAGE7_CHECKPOINT.md | STAGE10_TEACHER_BROWSER.json; STAGE10_DIALOG_BROWSER.json | PASS; no successful destructive live submission |
| Stage 8 | Public/Auth UI and appearance navigation/back synchronization | STAGE8_CHECKPOINT.md | STAGE10_PUBLIC_BROWSER.json; STAGE10_THEME_BROWSER.json; STAGE10_SEMANTICS.json | PASS development; delivered verification/recovery unverified |
| Stage 9 | Responsive/touch/keyboard/table/composer refinements and measured refresh fanout | STAGE9_CHECKPOINT.md | STAGE10_WEBKIT_BOUNDARIES.json; STAGE10_AUDIT_AFTER.json; STAGE10_ACCESSIBILITY_REVIEW.json | Mandatory tested findings closed; unavailable environments not passed |
| Stage 10 | Final acceptance, three semantic corrections, stage/evidence inventory and release gates | STAGE10_FINAL_ACCEPTANCE.md | STAGE10_VERIFICATION.json; STAGE10_CHANGED_FILES.json | Development/functional/security/data PASS; production BLOCKED |

The original Phase 1C four-failure gate is mapped to current ownership/label/modal/contrast evidence, not ignored because older API checks passed. Stage 9's raw WebKit failure is retained alongside its explicit cancellation classification; generic labels and closed-menu references receive actual fixes and regression checks. Native zoom/Firefox/device/assistive gaps are not relabelled as passes.

## Review method and provenance

STAGE10_REVIEW_INVENTORY.json reads complete top-level report/evidence bytes and parses JSON across286 existing documents. Checkpoints, incident/recovery records, production-auth package, design/audit/plan and final/superseded results were reviewed. Historical inventories/rollback references were hash-checked; original39 baseline and eight flagged Stage 6 images match their recorded hashes. Representative baseline/current images were visually compared and every current route was freshly audited; this is not a claim of human pixel inspection of every historical frame.

Fresh exact live catalog/history confirmation is owner-pending. Existing security-effective tests and unchanged source are not an invented current catalog receipt. No deferred feature, environmental limitation, email delivery or destructive live skip is silently converted to PASS. See KNOWN_LIMITATIONS.md and RELEASE_READINESS_REPORT.md.
