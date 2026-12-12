# EduChat UI/UX audit

Status: original audit retained; Stage 1 fixes and Stage 2 foundations implemented on 3 December 2026, with the 4 December verification follow-up listed in STAGE1_2_CHECKPOINT.md. Full page redesign remains pending. This audit combines native Chrome browser observations with inspection of all 13 page components, the auth/dashboard layouts, shared UI components, styles and user/message hooks. The running application is `http://localhost:3000`; only dedicated synthetic accounts and fixtures were used.

The current app is understandable and functional, but several accessibility and workflow issues prevent a complete browser acceptance sign-off. Preserve the working authentication, ownership checks, idempotent chat contract, rate limits and message reconciliation while improving the presentation. The screenshot index and [browser report](PHASE1C_BROWSER_ACCEPTANCE.txt) distinguish direct observations from source findings and untested cases.

## What already works

- A small, familiar role-based navigation model; visible active navigation styling and consistent branding.
- Labeled login and registration fields; browser-required validation; public registration is student-only.
- Subject search with a useful no-results message and Clear search recovery.
- Teacher subject creation and course information entry; saved information is visible to students.
- Browser AI submission, a visible wait state, persisted paired messages and history reload.
- Browser student-to-teacher messages and replies received without manually reloading the student page. API-level Realtime delivery and deduplication were separately verified in Phase 1B.
- Responsive grids, a mobile drawer, `min-w-0`, safe-area padding and a visible composer at sampled narrow widths.
- Failed message submissions retain the current draft and stable request/message IDs in source. Do not remove these safeguards during component extraction.

## Findings ranked by priority

P0 means a release acceptance issue; P1 means a significant usability issue; P2 is refinement. These are priorities for the proposed implementation, not permission to change code now.

| ID | Priority | Finding and evidence | User impact | Proposed correction |
| --- | --- | --- | --- | --- |
| A01 | P0 | AI and both DM send buttons render only an SVG. Native AX has no named send control; teacher reply relies on placeholder text. `Button.tsx` does not add a default accessible name. | Screen-reader users cannot reliably identify the primary action. | Explicit Send question / Send message names; visible or programmatic field labels; name/id and autocomplete decisions appropriate to each form. |
| A02 | P0 | `Card.tsx` renders `div onClick`; history, inbox, teacher metrics and subject cards use it for navigation. | Pointer interaction works, but cards are absent from normal link navigation and keyboard activation. | Lists of semantic links with separate sibling action buttons. Never put Delete inside an encompassing link. |
| A03 | P0 | `Modal.tsx` has no dialog role/name association, initial focus, focus trap, Escape handling or focus restoration. Escape left Add Subject open in the browser; focus remained on the trigger. | Keyboard users can leave the modal and operate content behind it. | Audited dialog primitive or equivalent complete behavior; background inert, named close button, return focus to trigger. |
| A04 | P0 | Mobile drawer opens, but Escape left it open. Sidebar close is unnamed; toggle lacks expanded/controls state; no modal focus management in dashboard layout. | Mobile keyboard and assistive technology navigation are unreliable. | Accessible modal sheet with named navigation, Escape, focus containment and restoration. |
| A05 | P0 | Solid white text on current primary `#6366F1` is 4.47:1; secondary amber is 2.15:1; danger red is 3.76:1. Current buttons use ordinary small text. | These token combinations miss the 4.5:1 normal-text target. | Approved darker solid action colors and explicitly paired foreground tokens; retest hover, focus and disabled states. See [measured pairs](PHASE2A_CONTRAST_REVIEW.json). |
| A06 | P1 | Teacher B's Subjects list is empty, but a direct URL to Teacher A's published subject displays Add Info/edit/delete controls. The attempted synthetic insert was rejected and the UI showed a generic save error. | Misleading ownership affordances and futile work; this was not an observed RLS bypass. | Show other teachers' published content read-only; derive action visibility from existing trusted profile/owner IDs. Keep server/database enforcement authoritative. |
| A07 | P1 | Every dashboard page repeats a generic greeting; page titles are h2/h3 while the sidebar logo is h1. Teacher dashboard has metrics and a guide but no clear page title. | Weak page orientation and heading hierarchy. | One meaningful main h1, optional breadcrumb/context, compact account control; brand logo is not the page heading. |
| A08 | P1 | Student copy says “Your enrolled topics” although the query reads available subjects and there is no enrollment model. Landing copy promises accurate answers and calls course materials a knowledge base. | Implies capabilities or guarantees the product has not established. | “Available subjects”; grounded assistance with a clear uncertainty/teacher handoff explanation. Distinguish course materials from future university Knowledge Base retrieval. |
| A09 | P1 | Student catalog, history, inboxes and teacher stats ignore some query errors; a failed request can appear as empty/zero. Subjects briefly showed an empty state before data populated. | Users cannot distinguish no data from unavailable data. | Separate loading, empty, error and stale data; retain previous rows during refresh and provide a named retry action. Do not change grants to make requests succeed. |
| A10 | P1 | Chat is a single-line input, replies are plain text, bubbles have no explicit author/status semantics, loading dots lack status text, and there is no conversation live region. | Long academic questions and assistive feedback are awkward. | Shared subject-aware transcript and multiline composer; explicit author, concise pending status and one polite completion announcement. Keep the non-streaming API truthful. |
| A11 | P1 | Teacher DM input lacks the student's explicit label/maxLength; DM bodies do not use AI's `dir="auto"`. Timestamp text uses low-opacity gray/white. | Inconsistent limits, multilingual readability and metadata legibility. | Shared composer/transcript with the current 4,000-character limit, auto direction and high-contrast metadata. |
| A12 | P1 | Long course names sit in pills and tightly packed rows; inbox preview, unread badge, subject and time compete. Narrow samples work, but long-content and keyboard matrices are incomplete. | Course identity can wrap awkwardly or crowd message actions. | Constrain metadata, allow a two-line title, move timestamps below on mobile, keep unread text accessible; stress test EN/TH/MM. |
| A13 | P1 | Student messaging is described as available after AI cannot answer; its empty state offers no direct route to a subject. | Users may not understand how to contact a teacher. | Contextual “Contact teacher” entry using the existing find/create-conversation flow and ownership policies, with a clear subject association. No new messaging permissions. |
| A14 | P2 | Dense gradients and strong rounded cards coexist with very sparse content and repeated initials. Inline icons vary in stroke and construction. | The UI looks generic rather than an intentional academic product. | Quiet surfaces, strong typography, a single indigo action color and consistent restrained iconography. Keep illustrations secondary. |
| A15 | P2 | `bg-white`, slate/indigo/amber utilities and raw body colors are mixed with theme aliases. No dark theme exists. | Global changes are expensive; dark mode cannot be added reliably by inverting colors. | Semantic light/dark CSS variables with audited foreground/background pairs. |
| A16 | P2 | Student/teacher DM pages are nearly duplicated; many cards, inline SVGs and query-state patterns repeat. `cn` only joins strings. | Divergence already exists in labels and input limits; conflicting utility classes can become difficult to reason about. | Extract presentation primitives first, preserve data adapters, and add class-merging only if conflicts justify a dependency. |
| A17 | P2 | Global entry and typing animations have no reduced-motion override; chat scroll always requests smooth behavior. | Motion preference is ignored and repeated transcript motion can distract. | CSS reduced-motion treatment, conditional smooth scrolling, no entrance animation for historic messages. |
| A18 | P2 | History/inboxes make per-conversation preview/count requests; repeated useUser instances trigger additional identity/profile reads. | Potential scaling and loading costs; request repetition was visible in Network. | Measure before changing data architecture. Initial redesign should reuse data already available and avoid adding refetches. Any batching/API change needs a separate reviewed scope. |

## Page and layout inventory

All entries below were inspected in source and opened in Chrome. Dynamic routes use dedicated synthetic records, not a claim to test every possible record. Screenshots are baseline captures of the current UI, not proposed mockups.

| Route | Current assessment | Representative baseline |
| --- | --- | --- |
| `/` | Clear entry choices, but generic marketing hierarchy and unqualified accuracy wording; feature headings jump to h3. | [Landing](screenshots/phase1c/00-landing-desktop.jpg) |
| `/login` | Compact and legible; labels present. No explicit autocomplete attributes; error is visually clear but not an alert/live message. | [Login](screenshots/phase1c/01-login-desktop.jpg), [invalid credentials](screenshots/phase1c/23-login-invalid-credentials.jpg) |
| `/register` | Student-only form, required validation works; no teacher role selector. Delivery/confirmation was not exercised with a real inbox. | [Register](screenshots/phase1c/02-register-desktop.jpg) |
| `/student` | Clear search and Ask AI action; catalog dominates an otherwise empty dashboard; “enrolled” wording is inaccurate. | [Catalog](screenshots/phase1c/03-student-dashboard-desktop.jpg), [no results](screenshots/phase1c/30-student-search-empty.jpg) |
| `/student/ai-chats` | Recognizable history but inaccessible clickable rows, long subject pills and a prominent Delete action. | [AI history](screenshots/phase1c/04-student-ai-history-desktop.jpg) |
| `/student/chat/[sessionId]` | Functional subject context and persistence; single-line composer, unnamed send, plain transcript and no accessible pending message. | [Thread](screenshots/phase1c/05-student-ai-thread-desktop.jpg), [new session](screenshots/phase1c/31-student-new-ai-session.jpg) |
| `/student/messages` | Readable teacher identities; four similar fixture subjects reveal metadata crowding. No list-level loading failure recovery. | [Student inbox](screenshots/phase1c/07-student-messages-desktop.jpg) |
| `/student/messages/[conversationId]` | Messages persist and replies arrive without manual refresh; author metadata, timestamps and draft status need strengthening. | [Student thread](screenshots/phase1c/08-student-message-thread-desktop.jpg), [390px export](screenshots/phase1c/09-student-thread-mobile-390.png) |
| `/teacher` | Useful owned-course, content and unread counts; weak task prioritization and inaccessible metric navigation. | [Teacher overview](screenshots/phase1c/13-teacher-dashboard-desktop.jpg) |
| `/teacher/subjects` | Creation works; search and content counts useful; cards and delete icons need accessible semantics. | [Subjects](screenshots/phase1c/14-teacher-subjects-desktop.jpg), [dialog](screenshots/phase1c/15-teacher-add-subject-dialog.jpg) |
| `/teacher/subjects/[subjectId]` | Course information categories and form are clear; unlabeled actions and ownership UI are significant concerns. | [Detail](screenshots/phase1c/18-teacher-subject-detail-desktop.jpg), [denial](screenshots/phase1c/28-teacher-ownership-write-denied.jpg) |
| `/teacher/messages` | Student identity and unread preview work; too much metadata shares a single row; guidance assumes every thread came from an AI failure. | [Teacher inbox](screenshots/phase1c/19-teacher-messages-desktop.jpg) |
| `/teacher/messages/[conversationId]` | Functional reply and shared layout concept; duplicates student implementation with weaker composer labeling. | [Teacher thread](screenshots/phase1c/20-teacher-message-thread-desktop.jpg), [390px export](screenshots/phase1c/22-teacher-message-mobile-390.png) |

`/auth/callback` and `/api/*` are handlers, not additional visual pages. The callback's email round trip remains unverified. The framework 404 is a recovery surface, not an existing custom page component.

## Responsive, accessibility and state coverage

Desktop baselines are native Chrome content captures at the existing window size, approximately 1405 × 768 image pixels; do not infer device CSS pixels from screenshot pixels. Device mode explicitly checked 320 × 844, 390 × 844 and 768 × 844 CSS viewports. Mobile message exports are full-resolution browser captures; some diagnostic captures deliberately include DevTools at a scaled preview. This is sampling, not every page at every breakpoint. Native mobile Safari, the on-screen keyboard, 200% zoom, reduced motion, forced colors and screen-reader announcements still need a targeted pass.

Chrome console showed zero visible messages at sampled student/teacher checkpoints. A sampled student reload/polling trace showed no requests outside 200/204/101/304 after applying the exclusion filter (0 of 37 visible). Chrome Issues flagged a form field without id/name. The deliberate incorrect password and forbidden owner write are expected negative requests, not production regressions. No HAR, request headers, cookies or tokens were exported. This is not a continuous network/error audit of every route or browser.

Observed states include populated catalogs/inboxes, Teacher B's empty lists, new AI chat, empty subject information, search no-results, invalid login, in-progress AI request, saved information and denied ownership write. Offline, provider outage, quota UI recovery, email-delivery states and destructive confirmation execution remain source/API evidence or planned checks; they are not browser passes.

## Architecture and preservation constraints

Keep Next.js 16.4.6 App Router, React 19, TypeScript and Tailwind 4. Retain server role guards and RLS; do not turn server-only keys into browser configuration. Use the allowed profile column projections and obtain the signed-in user's email from Auth. Never use hidden controls as authorization. Keep `/api/chat` request/response shapes, stable replay IDs, paired persistence and database quotas. Keep the Realtime catch-up and merge-by-ID behavior.

The knowledge snapshot matches the original 8 categories, 40 entries and 303 keywords. The design must not imply that these tables are currently queried by the assistant. No Knowledge Base integration, schema changes, broad privilege fixes, migration reruns or migration history edits belong in the redesign.

## Review recommendation

Approve a restrained EduChat identity and the accessibility-first component/layout work in [the design system](DESIGN_SYSTEM.md) and [page plan](UI_REDESIGN_PLAN.md). Browser functional paths are demonstrated, but keyboard and contrast findings prevent a full accessibility acceptance sign-off. Resolve and retest those after design approval. Do not interpret this audit as authorization to implement the redesign or Knowledge Base retrieval.


## Stage 1/2 checkpoint and reviewed teacher/mobile findings

See [checkpoint evidence](STAGE1_2_CHECKPOINT.md) for actual passes and open checks. The four original findings have targeted Stage 1 browser retests; these do not certify every new component or every responsive page.

The reviewed 390px teacher conversation shows apparent right-edge clipping. Intrinsic flex/textarea sizing, unbroken text and the shared viewport were insufficiently constrained. Stage 1/2 source changes add explicit minimum widths, wrapping, a bounded composer and visual-viewport handling; they do not mask overflow with a global `overflow-x:hidden`. The latest production build and authorized Playwright remeasurement now pass: all 13 routes have zero horizontal overflow at all five widths. See STAGE1_2_BROWSER_VERIFIED_RESULTS.json. Physical mobile OS keyboard behavior remains unverified. Actual mobile keyboard behavior needs device testing.

Teacher workspaces should emphasize academic management and student support. Retain the existing real subject, information-entry and unread-message counts. Replace generic onboarding with empty-account guidance only when the existing data warrants it. Use existing creation, management and inbox routes for actions. Do not invent engagement, accuracy, enrollment or response-time metrics.

Future subject management should use responsive rows/cards with named Manage/Edit/Delete actions. Filter the existing Exam, Room, Schedule, Announcement and General categories locally, without new database fields. Add/edit forms need clear field groups, descriptions, errors and pending states. The shared accessible confirmation foundation is available; replacing the remaining browser confirms is a later page-integration task, not completed here. Ownership affordances now fail closed; server authorization remains intact.

Messaging now has shared layout/composer foundations. Desktop conversation navigation is an optional layout slot, not a fabricated new inbox implementation. The full two-pane desktop workflow remains in the later messaging stage. Mobile keeps existing single-route navigation. Preserve routing, subscriptions, unread counts, message IDs, reconciliation, persistence and isolation. Add no unsupported online, typing or delivery indicators.


Final Stage 1/2 browser follow-up: original ownership, names/labels, keyboard and targeted contrast checks pass. Two additional 320px navigation/header overflow defects were measured, fixed and retested. Full evidence, historical test-helper failures and remaining hardware limits are documented in STAGE1_2_CHECKPOINT.md. Full page redesign remains pending approval.


## Stage 8 follow-up — 5 December 2026

The public landing overclaims in A08 are removed: teacher-provided subject context and possible incompleteness are explicit; the preview is labeled illustrative. No enrollment, campus-wide AI, fabricated endorsements or unsupported feature claims were introduced. Public/auth pages now use the accepted tokens and light/dark/system preference, functional navigation, meaningful form h1 headings, named password toggles, labeled autocomplete fields, safe inline errors and pending/duplicate-submit controls.

A targeted browser-Back scenario reproduced a stale public appearance: the restored login page showed Dark while the preference cookie was Light. PublicFrame now observes the cookie through a public-only external store; this does not alter Auth or dashboard state. Initial failure and enum-only diagnostic measurements are retained. The initial broad history failure was a stale harness rank assumption: its fixture was 21st and the first page contains 20. The test now uses the existing bounded Load more control. Full final results and any remaining limitations are recorded in STAGE8_CHECKPOINT.md rather than overwriting this historical audit.

The December 4 Auth incident remains a confirmed historical provider email-rate restriction, not an established frontend failure. Exact configuration at the historical failure time and production email delivery remain unverified. No SMTP, confirmation, provider, rate-limit or security policy changes were made.


## Stage 9 measured cross-application follow-up — 5 December 2026

Confirmed and corrected: long drafts reduced a landscape AI transcript to 40px; the viewport-aware cap leaves 115px in the same 844×390 case. Primary history/filter targets were undersized. Long direct-message transcripts lacked keyboard scroll access. Multiple Markdown tables created duplicate region landmarks. Ordinary-page axe scans alone did not expose the latter two stress-state issues.

A no-op read acknowledgement previously broadcast unnecessary metadata refresh events. Returning changed row IDs and broadcasting only real changes reduced client data requests from 158 to 80 during a bounded 32-second idle thread sample. Recipient filters, Auth validation, periodic catch-up and actual unread refresh remain intact. No schema, endpoint or security-policy change was needed.

Read STAGE9_CHECKPOINT.md, STAGE9_ACCESSIBILITY_REPORT.md, STAGE9_PERFORMANCE_REPORT.md and raw verification JSON for final results, cross-engine diagnostics and unverified environments. Retained initial failures include harness instrumentation/selector errors; they are not silently counted as passes. No full WCAG, physical mobile, native zoom or memory-leak certification is implied.
