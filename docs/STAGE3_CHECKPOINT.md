# Stage 3 — Application shell checkpoint

4 December 2026. **Stage 3 is implemented and verified, awaiting review.** Stage 4 and Knowledge Base integration have not started.

## Delivered shell

- A shared `AppShell` composes the existing viewport, sidebar, native mobile drawer, contextual `PageHeader`, account menu and theme controls. `Header.tsx` keeps its existing filename and now exports PageHeader. Existing page components and their workflows remain unchanged.
- The desktop sidebar has expanded (256px) and collapsed (80px) modes, an original EduChat mark, consistent stroke icons, active states and accessible collapsed navigation tooltips. A validated, non-sensitive preference cookie preserves its mode. Tablet/mobile always use the expanded drawer.
- Student navigation links to Overview/subject discovery, AI conversations with chat-history context, and teacher messages. New chat goes to the existing subject-search/selection workflow, never a global subjectless chat. Three real recent sessions are read through the existing authenticated client, filtered by student ID and protected by RLS.
- Teacher navigation links to Overview, My subjects and Student inbox. Its badge uses the actual authorized unread count, refreshes on existing Realtime events/focus and has a periodic visibility-aware fallback. Failed counts are unavailable, not fabricated zeros. Shell data is bound to the current trusted profile ID, so a prior account's results cannot be rendered for a newly loaded profile.
- Account menus show the authenticated identity and preserve the existing Supabase sign-out behavior. There are no unsupported settings/profile routes or fake controls.
- Compact breadcrumbs replace the generic welcome header. Existing subject/person headers inside conversation pages remain intact; redundant desktop conversation chrome is omitted. A screen-reader page heading remains inside main even when conversation chrome is hidden.
- Main content and navigation scroll independently. Conversations retain their existing bounded transcript/composer behavior, visual-viewport handling and safe-area spacing.
- Light, Dark and System are supported across authenticated workspaces. The server reads validated preference cookies; system resolution happens in CSS before hydration, with no browser-only initial render or startup theme script. System changes and reduced motion are respected. Public landing/login/register appearance is unchanged.

The established Stage 1/2 tokens/components were retained. Scoped compatibility styles map existing literal white/error/primary and gradient-avatar surfaces into semantic colors so dark pages remain readable without redesigning individual page content. No application dependencies were added.

## Verification results

| Area | Passed | Failed | Blocked | Skipped | Unverified |
| --- | ---: | ---: | ---: | ---: | ---: |
| Final browser suite | **191** | **0** | **0** | 1 | 1 |
| Existing plus shell regressions | **33** | **0** | 0 | 0 | 0 |
| Authenticated API acceptance | **30** | **0** | **0** | 4 | 0 |

ESLint (zero warnings), TypeScript and the production Webpack build pass. Browser console/page-error, failed-request and HTTP-error checks pass. An exact private-value scan of all client JS/map chunks found no server secrets. The final build ID, commands, hashes and per-check statuses are in [STAGE3_VERIFICATION.json](STAGE3_VERIFICATION.json).

Browser evidence is [STAGE3_BROWSER_RESULTS.json](STAGE3_BROWSER_RESULTS.json); authenticated API evidence is [STAGE3_API_RESULTS.json](STAGE3_API_RESULTS.json). Earlier accepted API evidence was restored after saving the new Stage 3 result. The initial Stage 3 browser run remains preserved separately. Its history selector became ambiguous when the same legitimate recent-chat link appeared in the shell and page; the selector now targets main. Its drawer test assumed Close was the first tabbable element; the new brand link correctly precedes it in DOM order, while initial focus goes to Close. The final test checks the actual first/last boundaries, repeated Tab containment, Escape, restoration and route-driven dismissal. A screen-reader heading was also moved into main so it remains exposed on desktop conversations. The final suite passed directly on the final build; no failed results were silently relabeled.

### Responsive measurements

| Mode | Routes | Widths | Route/width checks | Maximum horizontal overflow |
| --- | ---: | --- | ---: | ---: |
| Light, expanded/drawer | All 13 existing routes | 320, 390, 768, 1024, 1440 | 65 | **0px** |
| Dark, expanded/drawer | 10 authenticated workspace routes | 320, 390, 768, 1024, 1440 | 50 | **0px** |
| Light, collapsed | 10 workspace routes | 1024, 1440 | 20 | **0px** |
| Dark, collapsed | 10 workspace routes | 1024, 1440 | 20 | **0px** |

An additional 30 samples cover long unbroken multilingual drafts/messages and 500px reduced-height viewports on AI, student DM and teacher DM threads. All pass. Measurements include document/body widths, main/thread/scrolling-container client versus scroll widths, control/bubble rectangles, missing field names/IDs, duplicate visible IDs and unnamed buttons. No global horizontal-overflow hiding masks defects.

Both student and teacher flows pass collapse/expand persistence, collapsed tooltip keyboard dismissal, drawer initial focus, forward/backward and repeated Tab trapping, Escape/focus restoration, automatic close after navigation, theme menu persistence, system theme changes and logout with protected-route denial afterward. Owner Add Information and the non-owner read-only view pass again. New chat still requires subject selection; an existing saved AI response survives reload. Main scroll stays inside the shell with the window/header stationary.

The teacher badge matched the authorized count of **2** in this synthetic test state. The three recent links matched the authenticated student's server response. Counts/content come from real retained fixtures, not invented metrics. Rendered text contrast in both themes passed 4.5:1; the lowest sampled pair was **5.62:1**. This is targeted contrast validation, not a complete WCAG certification.

## Screenshots and changed files

[76 clean desktop/tablet/mobile screenshots](screenshots/stage3/index.html) include light/dark, collapsed navigation, drawers, account menus, conversations, dialogs and read-only ownership. PNGs are unedited and their hashes are verified. The gallery is the authoritative latest screenshot set; earlier raw-run screenshot metadata is historical.

[STAGE3_CHANGED_FILES.json](STAGE3_CHANGED_FILES.json) compares against the accepted Stage 1/2 source manifest. Seven existing source files changed: dashboard layout, global styles, Sidebar, NavigationItem, Header, DropdownMenu and Tooltip. Seven source modules were added: AppShell, MobileDrawer, AccountMenu, ThemeToggle, ShellIcon, useShellData and shell preference/navigation helpers. Three test files were added. Existing page files, auth forms/hooks, APIs, Supabase clients, Gemini implementation, migrations and dependency manifests match the baseline.

## Knowledge and security preservation

The live API suite and separate read-only hash verification both confirm **351/351** knowledge records with their original IDs/content hashes:

| Table | Count | Original MD5 |
| --- | ---: | --- |
| categories | 8 | `703e6715e1a16797c4e697e318824921` |
| knowledge_entries | 40 | `c9b475c59a09792a2d817252682aa781` |
| keywords | 303 | `6afe565a9ea425b195280bde28b4a308` |

Evidence: [STAGE3_KNOWLEDGE_PRESERVATION.json](STAGE3_KNOWLEDGE_PRESERVATION.json). The three live queries are SELECTs; PostgreSQL hash serialization runs in disposable local PGlite. No live SQL/migrations were executed. Security/migration/API files are unchanged and all ownership, role, profile-column, replay, rate-limit and cross-account checks pass. The API suite retains new synthetic fixtures; browser stress drafts/text substitutions are local only. Existing message hooks may mark received messages read normally. No records were deleted, database history rewritten, credentials exposed, commits made or changes pushed.

## Skipped and unverified

- **Skipped:** destructive submissions. Delete affordances are inspected but no deletion is confirmed.
- **Unverified:** physical mobile OS keyboard behavior, hardware safe areas and screen-reader hardware. Desktop Chrome viewport reduction and keyboard navigation passed; they are not physical-device proof.
- The API harness retains its four explicit skips: actual public email delivery, visual-browser workflows within that API-only harness, live daily-quota saturation and destructive deletion. The separate Stage 3 browser report supplies the shell/browser evidence; it does not rewrite the historical API skip.
- Other browser engines and a complete assistive-technology/WCAG audit are outside this completed automated Chrome checkpoint.

## Reproduction and remaining work

With the approved local app running on port 3000 and the existing gitignored dedicated account configuration:

```sh
npm run lint
npx tsc --noEmit
npm test
npm run build -- --webpack
node tests/stage3-browser.mjs
node tests/stage3-knowledge.mjs
```

The browser runner reuses the previously approved temporary Playwright installation and installed Chrome in an isolated profile. No trace, HAR, auth-state file or password output is produced. It uses `docs/STAGE3_API_RESULTS.json` for retained synthetic fixture IDs; the project identity guard remains in place. Normal execution/network approvals still apply in restricted environments.

Await Stage 3 review. Remaining work is page-specific student discovery/history, AI presentation, teacher academic-management layouts/category filters/onboarding, shared two-pane inbox integration and later content copy refinement, including preexisting enrollment/knowledge overclaims. Those page-content changes were deliberately not folded into the shell. Stage 4 and Knowledge Base integration require separate authorization.
