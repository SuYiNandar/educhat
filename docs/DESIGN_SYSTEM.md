# EduChat implemented design system

Current implementation, 5 December 2026. This replaces the original proposal as the canonical description; that full proposal remains in `rollback/stage10/docs/DESIGN_SYSTEM.md.rollback` and earlier stage records. Final acceptance and limitations are in `STAGE10_FINAL_ACCEPTANCE.md`. No full WCAG or physical-device certification is implied.

## Identity and architecture

EduChat is a subject-based academic assistant and student–teacher messaging workspace. The interface uses restrained indigo, neutral surfaces, an original book/chat mark, real subject context and clear next actions. It does not claim campus Knowledge Base integration, enrollment, course progress, citations, streaming, presence or unsupported institutional information.

Next.js 16.4.6, React 19, TypeScript and Tailwind CSS 4 remain the architecture. Existing custom semantic primitives and original SVG icons are reused. No shadcn/ui, Lucide, animation or notification dependency was needed. `react-markdown` and `remark-gfm` provide the approved safe Markdown presentation.

## Canonical tokens

`src/app/globals.css` owns `--ui-*` properties; Tailwind semantic aliases consume them.

| Token | Light | Dark |
| --- | --- | --- |
| Background | #F8F9FC | #0B1220 |
| Panel | #FFFFFF | #111B2E |
| Raised | #F1F5F9 | #19253B |
| Main text | #111827 | #E5EDF8 |
| Muted text | #475569 | #A8B6CC |
| Decorative border | #E2E8F0 | #334155 |
| Input border | #64748B | #64748B |
| Primary/focus | #4F46E5 | #A5B4FC |
| Primary hover | #4338CA | #C7D2FE |
| On primary | #FFFFFF | #0F172A |
| Primary tint | #EEF2FF | #242B50 |
| Success | #166534 | #86EFAC |
| Warning | #92400E | #FDE68A |
| Error/destructive | #B91C1C | #FCA5A5 |

Normal text targets at least 4.5:1; relevant control/focus outlines target 3:1. Decorative borders are not the sole control boundary. Actual rendered samples and semantic regression checks supplement token calculations; none certifies every visual/assistive state. Stage 10 manually reviews the axe incomplete contrast items using rendered pairs and transparent-overlay inspection; raw incomplete results are retained.

Light, Dark and System work on all 13 routes. Server-readable enumerated `educhat-theme` preferences initialize public/workspace scopes; CSS resolves System before hydration. Public history/focus/pageshow synchronization follows the cookie. No hydration warning suppression or browser-only theme startup script is used. Theme/sidebar preferences contain no Auth data.

## Typography and geometry

Geist provides Latin UI text; Geist Mono is used for code. Fallbacks include Noto Sans Thai/Myanmar, Thonburi, Myanmar Text/Myanmar Sangam MN, Leelawadee UI and system fonts. Listing a fallback does not install it or certify identical rendering on every device. English, Thai, Myanmar, combining marks and exact selection/copy are tested; broad native-speaker review remains separate.

Use the existing 4px spacing scale. Standard controls and important touch actions are 44px high; compact secondary controls remain where appropriate. Control/card/dialog radii are 8/12/16px. Inputs use readable mobile text. Main headings, labels, metadata and transcript typography retain their implemented hierarchy; descriptive text is not reduced to low-contrast decoration.

Breakpoints: sm 640, md 768, lg 1024, xl 1280, 2xl 1536. The desktop shell sidebar is 256px expanded or 80px collapsed; below lg it becomes a native modal drawer. General content has responsive gutters; AI reading width is capped at 832px. Messaging becomes two-pane at 1280px and uses list/thread single-pane navigation below it. Long text wraps at the component boundary; document overflow is not globally hidden to disguise clipping.

## Shared components and interaction contracts

- `AppShell`, Sidebar/NavigationItem, PageHeader, AccountMenu, ThemeToggle and MobileDrawer provide shared role navigation, real recents/unread counts, active states, saved sidebar mode and sign-out. New AI chat always returns to subject selection.
- Button, IconButton, Input/FormField, Card, Badge, Modal, ConfirmDialog, DropdownMenu and state components provide common semantics. Labels/IDs/names/autocomplete remain associated. Icons have specific names; decorative SVGs are hidden from assistive technology.
- Native dialogs use top-layer modality, initial focus, Tab wrapping, Escape and trigger restoration. Pending destructive/form operations cannot be dismissed; failures keep their data and safe error text. Successful destructive live submissions are not part of acceptance.
- Dropdowns expose `aria-controls` while the menu is mounted, with stable labelled menu IDs, Arrow/Home/End navigation, Escape and focus restoration. Landing language chips form a named group, rather than a generic labelled div.
- Focus is a visible 2px semantic outline; transcript focus uses an inset outline. Reduced motion disables transitions/animations and smooth scrolling. Empty, loading, search-empty, unavailable, error, pending and retry states remain distinct. Failed queries never become false empty collections or zero statistics.

## AI conversations

One shell, one conversation header and one composer. The selected subject stays in context; complete truncated titles are available in Conversation details. Deterministic greeting-aware display titles are shared by header, recents and history, using a bounded first 12 user messages and 50-code-point display limit. No stored-title rewrite or manual rename exists.

Pending user text is immediate and explicitly unconfirmed. Only the existing atomic server acknowledgment reconciles saved user/assistant IDs. One generating status, synchronous duplicate-submit prevention, stable request-ID retries and sanitized failures remain. Draft/request state is bounded owner/session-scoped memory across client navigation; it does not survive browser closure/full reload.

The AI-style composer respects 22% of the visual viewport, a 48px minimum growth bound and existing 160px AI/112px DM caps. Resize listeners are cleaned up. Preserve IME composition, Enter/Shift+Enter,4,000-character limits, safe-area spacing and deliberate retry behavior. Physical mobile keyboards remain a separate test.

Named focusable transcript regions support keyboard scrolling. New content follows only when appropriate; a reader reviewing earlier content keeps their position and can choose Jump to latest. No fake streaming or unsupported Stop control exists.

Markdown permits the approved textual structure, tables/code and safe HTTP(S) links. Raw HTML, images/media, unsafe protocols and credential-bearing links remain blocked. Semantic tables keep readable intrinsic columns, at least 160px cells, and internally scrolling labelled groups. Named, keyboard-focusable code groups preserve pre/code whitespace and contained horizontal scrolling; multiple code blocks do not introduce duplicate landmarks. Copy response copies actual saved Markdown source and announces real success/failure. Per-block Copy code is not implemented.

## Direct messages and teacher management

Direct messages remain escaped plain text with real author/time data, local-date separators and five-minute same-sender grouping. Full participant/subject details are accessible; names are compact in inbox rows. Search/All/Unread operate only on authorized data. No online/typing/delivery/read-receipt claims exist.

Realtime, recipient-only read updates, reconnect snapshots and stable-ID lost-acknowledgment recovery are retained. No-op read updates do not broadcast refresh events. This optimization does not remove Auth validation or periodic catch-up.

Teacher overview uses actual owned subject/information counts and authorized unread values. Empty-account onboarding is conditional. Existing subject creation/management and five-category information forms share accessible validation/pending/error/confirmation behavior. Non-owners receive read-only controls; existing server authorization/RLS remains authoritative.

## Verification and change gates

Read `STAGE10_VERIFICATION.json`, `FINAL_UI_ACCEPTANCE_MATRIX.md` and the screenshot gallery for current executed coverage. Native browser zoom, physical mobile/safe-area devices, hardware assistive technology, Firefox availability, full linguistic review and long-duration performance retain explicit limitations. Development acceptance must not be presented as production readiness.

No campus retrieval, admin portal, manual renaming, voice, files, SMTP or new backend feature is implied by this design system. Future changes require explicit scope and preserve all 351 original knowledge records, security policies and API contracts. Earlier stage checkpoints retain the historical design decisions and superseded proposal gates.
