# Stage 5 consolidated proposal — AI conversation presentation

**Planning only. Explicit approval required before implementation.** Stage 4.1 development remediation is ready for acceptance review. Production authentication and Knowledge Base integration remain separate work packages; acceptance of Stage 4.1 does not authorize either or Stage 5.

## Proposed core outcome

Refine the existing subject-based student AI transcript into a readable, accessible conversation workspace using the accepted Stage 1/2 tokens and Stage 3 shell. Preserve real messages, existing routes, session IDs, request IDs, model integration and atomic persistence. No general campus assistant, new sources, invented citations, fake streaming or unsupported statuses.

### Proposed core scope, without API/schema/security changes

- Extract a student-specific AI transcript/message component from the current chat page. Reuse the existing safe ChatMessage foundation where compatible, while preserving teacher/student direct-messaging behavior and component contracts. Distinguish student, assistant, unsaved pending and unconfirmed failed states using actual local/persisted state.
- Improve typography, reading width, paragraph spacing, long text/code wrapping and English/Thai/Myanmar rendering. Use real authors and timestamps; no fabricated delivery or online status. Keep English product labels consistent and respect directionality for message content.
- Retain the corrected immediate pending bubble and single accessible generation status. Reconcile by persisted IDs, keep the same request ID on explicit retry and preserve a failed draft. Never insert the pending bubble as a standalone database message or pretend output is streamed.
- Retain subject context and compact shell header, independent scrolling and responsive composer. Avoid forced autoscroll when the reader is reviewing earlier messages; provide an accessible return-to-latest action when appropriate. Verify with real transcript content, reduced motion and long messages.
- Present the existing teacher action only where the persisted handoff decision supports it; explain its purpose without making online/response-time promises. Preserve grounded answer/capability behavior established in remediation. Do not infer campus authority or add a new routing taxonomy in the boolean API.
- Replace remaining native transcript delete confirm/alert with the established accessible ConfirmDialog/error components. Preserve ownership, pending/failure handling and the existing endpoint. Test cancel/Escape/focus and mock success/failure only; no live destructive submission.
- Proposed copy-message action copies only the displayed text, reports actual success/failure accessibly and handles browser Clipboard permission/availability. Do not add feedback controls, exports, attachments, regenerate/edit-branch workflows or other unsupported server operations.
- Preserve sidebar/history metadata refresh, both reopening paths and same-session continuation. No unrelated shell, teacher dashboard or messaging-layout refactor.

## Optional decisions needing explicit scope selection

1. **Safe Markdown:** if approved, render a deliberately limited Markdown subset using a maintained parser after checking current official documentation, dependency/security cost and license. Disable raw HTML, unsafe protocols and embedded remote content; label external links safely. Preserve code text and wrap/scroll code blocks within the container. No model-generated source citation may be presented as a verified source. Otherwise keep escaped plaintext with refined typography. No parser dependency is added by this proposal.
2. **Greeting-aware display fallback:** a client-only label such as “{Subject} · New conversation” can improve presentation without writing records. Define recognition conservatively across supported languages and never hide the stored substantive title. This does not rename stored data or automatically select a later substantive question.
3. **Durable automatic titles/manual Rename:** separate authorization required. Existing title storage is sufficient, but automatic title assignment currently resides in finish_ai_request. Durable changes may require an approved guarded function migration; manual rename needs an approved ownership-checked operation/API contract. Do not include this in a presentation-only approval by implication.
4. **Production authentication:** separate PRODUCTION_AUTH_WORK_PACKAGE.md covers custom SMTP, verification, confirmation, password recovery and limits. It is not a prerequisite for local visual work, but is a production-readiness gate.
5. **Campus routing/Knowledge Base:** explicitly excluded. No embeddings, vector search, KB record changes, general campus endpoint or campus-information claims until separately approved.

## Expected file impact

| Area | Expected files / approach |
|---|---|
| Student chat composition | `src/app/(dashboard)/student/chat/[sessionId]/page.tsx` |
| Student AI presentation | Proposed `src/components/chat/AiTranscript.tsx` and `AiMessage.tsx`; exact split chosen for meaningful reuse |
| Existing foundations | Evaluate `ChatMessage.tsx`, `ChatComposer.tsx`, `ConfirmDialog.tsx` without breaking shared messaging consumers |
| Local reconciliation/scroll helpers | Small focused helper only if warranted; retain `src/lib/messages.ts` persisted-ID behavior |
| Metadata integration | Preserve `useShellData`/`useStudentHistory` event contracts; modify only if a reproduced integration defect requires it |
| Optional Markdown | Proposed content renderer plus dependency manifests only if separately selected and approved |
| Verification/docs | Focused transcript tests, authorized browser runner, before/after screenshots, Stage 5 checkpoint, structured evidence and inventory; update design-system/remaining-plan docs |

Protected by default: all migrations, RLS, Auth configuration/policies, API JSON/routes, Gemini request/persistence plumbing, teacher pages, direct messaging and 351 knowledge records. Production recovery routes, SMTP settings and title mutations are outside the core file set.

## Implementation order after approval

1. Confirm selected optional scope, read current installed Next documentation and accepted checkpoint, snapshot targeted files and record fresh knowledge hashes and baseline screenshots.
2. Specify transcript state transitions (persisted, pending, unconfirmed failure, explicit retry) and scroll/focus rules; add meaningful regression cases before extracting components.
3. Extract/render the real transcript with semantic authors/timestamps, wrapping and safe content; keep network and persistence behavior unchanged.
4. Integrate pending/error/retry, reader-controlled scrolling, teacher action and accessible confirmation. Implement copy only with real clipboard acknowledgment.
5. Implement optional Markdown/display fallback only if approved; test malicious HTML/URLs, control-tag leakage, multilingual content and long identifiers.
6. Verify fresh login, first response, automatic recent title/history preview, reopen from each navigation source, same-session continuation, replay/duplicates, error recovery, account isolation and teacher handoff. Retain synthetic fixtures; intercept all destructive requests.
7. Run lint, TypeScript, regressions, production build, relevant live API acceptance and browser suites. Check all 13 existing routes at 320/390/768/1024/1440px, workspace themes and shell modes, keyboard/focus/contrast and numeric document/container overflow. Capture desktop/tablet/mobile screenshots, compare original knowledge hashes and report every failed/blocked/skipped/unverified item.
8. Stop at the Stage 5 evidence checkpoint. No automatic deploy, commit, push or subsequent-stage work.

## Acceptance criteria and risks

- Existing security, 13 routes, drafts/history, same-session continuation, atomic persistence, replay protection and limits continue to pass; no duplicated sessions/messages.
- Submitted text appears immediately with truthful unsaved state; explicit retry uses the same request ID until the message changes or acknowledgment arrives. No fake streaming or misleading persistence label.
- Existing handoff/capability cases and latest-language factual checks pass. Broader model behavior is stochastic; native-speaker quality remains a separate manual review, not a guaranteed outcome from a few test prompts.
- All measured document/container overflow is 0px; composer and send controls stay visible. Light/dark/system, expanded/collapsed shell, keyboard focus, dialogs and reduced motion pass. Physical keyboard/safe-area and assistive hardware are tested manually where available, otherwise explicitly unverified.
- Markdown, if selected, introduces a parsing/dependency risk; mitigate with an audited limited renderer, escaping, safe URLs and injection fixtures. Do not use unsanitized HTML or ad hoc regex sanitization.
- Shared component edits risk teacher/messaging regressions; prefer student-specific composition and reverify shared consumers. Session metadata updates must not trigger extra session creation/model calls.
- No production auth/email-delivery claim; that package needs separate end-to-end verification. No campus-answer completeness claim while KB integration remains excluded.

## Rollback and review gate

Archive the approved pre-Stage-5 versions and hashes. Roll back only the targeted presentation components/helpers, rebuild and rerun state/replay/navigation tests. Preserve all application data and migrations; never Git-reset the entire existing worktree. Revert optional dependency changes only with their corresponding presentation slice. There is no database rollback for the core proposal.

**Awaiting explicit approval:** Stage 4.1 acceptance; Stage 5 core scope; optional Markdown/display-fallback choices. Durable rename, production authentication and Knowledge Base integration each remain separate decisions. Nothing in this document starts implementation.
