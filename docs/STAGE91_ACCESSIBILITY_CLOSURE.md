# Stage 9.1 accessibility closure — 5 December 2026

This is targeted closure evidence, not a WCAG 2.2 AA certification. Physical mobile keyboards, native screen-reader operation, touch hardware and native-speaker language review remain UNVERIFIED. Browser keyboard interaction and automated checks are distinct from those hardware checks.

## Every original incomplete result

[The individual ledger](STAGE91_ACCESSIBILITY_LEDGER.json) contains all **154 original Stage 9 finding occurrences**, including route, theme, viewport, rule, affected element, incomplete explanation, follow-up and result. Repeated elements in different scans remain separate occurrences.

Stage 9 saved rule/count summaries rather than node HTML. Element details are reconstructed from the preserved detailed pre-fix reproduction `STAGE10_AUDIT_BEFORE.json`, which has the **same original production build `2BdOe11O35-WOzpe311UO`**. Every original route/theme/width/rule count matches that reproduction. It contains two additional history contrast findings that were not in the original 154; those are reviewed separately. Generated React IDs are not claimed to be the original captured IDs. Existing reports are unchanged; their reuse does not begin another stage.

| Original rule | Instances | Why automated review was incomplete | Follow-up |
| --- | ---: | --- | --- |
| `aria-prohibited-attr` | 4 | Named generic language container lacked supported semantics. | The preexisting group-role correction is present; current route scans verify no unsupported attribute. |
| `aria-valid-attr-value` | 106 | Closed appearance/account controls referenced a menu absent from the DOM. | The preexisting conditional `aria-controls` correction is present. Closed-state scans are clear; open menu, keyboard and dismissal behavior are exercised separately. |
| `color-contrast` | 44 | Below-fold elements were clipped by their scrollport; history previews were clamped; teacher metric text overlapped an empty transparent sibling link. | Scroll into view; scoped axe checks; inspect opaque foreground/background and ancestor opacity/images; verify the teacher card link and its pseudo-elements do not obscure text. |

The current detailed audit retains raw incomplete results rather than hiding them. The rendered-pair follow-up additionally reviews **46 current contrast occurrences**, including the two reproduced history findings. The minimum reviewed contrast is **7.1978:1**; ancestor backgrounds are solid and fully opaque. Four teacher theme/viewport samples verify all three metric links are empty, transparent, without background images or opaque pseudo-elements. Evidence: [fresh scans](STAGE91_AUDIT_AFTER.json), [rendered colors and overlay inspection](STAGE91_ACCESSIBILITY_REVIEW.json). This does not assert that axe itself changed all contrast incompletes to automatic passes.

## Confirmed defects fixed in this checkpoint

1. **Short native-zoom viewport collapse.** Actual Chrome 400% zoom reduces a fixed 1200×905 outer window to a 300×204 CSS-pixel content viewport. Previously AI transcripts had 0px usable height and DM transcripts had 0px after padding; mobile navigation and DM send actions became unreachable. Below 24rem viewport height, the existing main/dialog scroll containers now provide vertical reflow. Chat columns have a bounded 24rem height so long transcripts keep their own scrollport. Drawer content has sufficient minimum height and can scroll vertically. Normal-height layouts retain their previous behavior. The intermediate reflow also exposed an absolutely positioned hidden composer label whose containing block was outside the main scrollport: a 204px viewport had 344px root extent. Anchoring the label inside the positioned composer restores 204px root extent, verified without hiding document overflow.
2. **Markdown keyboard focus lost during scrolling.** A parent transcript update recreated inline Markdown renderer component types and detached the focused table. The before diagnostic records `connected:false`, `focused:false`, active element `BODY`, with the document focused. Renderer functions now have stable module-level identities; sanitization, allowed elements, URLs and semantic table markup are unchanged. The new unit regression fails against the original renderer and passes after the correction. Actual native-zoom browser checks verify the focused node remains connected and active, and ArrowRight scrolls both wide tables and code within their own containers.

Native-zoom artifacts: [original failure measurements](STAGE91_NATIVE_BEFORE.json), [focus-loss reproduction](STAGE91_NATIVE_FOCUS_REPRODUCTION.json), [final protected workflows](STAGE91_NATIVE_AFTER.json), [final public forms](STAGE91_NATIVE_PUBLIC.json). One before teacher-dialog timeout was a cascade from an undismissed failed drawer test, not evidence of a separate teacher form defect.

## Actual zoom versus reflow

Native Chrome Settings → Appearance → Page zoom is operated through its real select control at 200% and 400%. The outer window stays unchanged; CSS width changes from 1200 to 600 to 300, and the browser's measured DPR changes from 2 to 4 to 8. `visualViewport.scale` remains 1. No CSS transform, CSS zoom, emulated device-scale factor or CDP page-scale override is used. Public forms, navigation, teacher dialogs, transcripts, composers, primary actions, focus, Markdown tables and code are checked. At 400%, vertical scrolling is expected; screenshots separately show reachable transcript and composer states.

Five-width viewport reflow and reduced-height tests are separate evidence, not substitutes for native zoom. System-theme media emulation is also explicitly distinct from changing operating-system preferences.

An initial Playwright screenshot crop at native zoom showed only the top-left portion of the real browser surface. Those historical diagnostic captures are retained but excluded from the clean gallery. Final native screenshots use `Page.captureScreenshot` without a clip, scale override or emulation, and show the full native browser content surface.

## Browser and assistive limitations

Firefox's existing Playwright binary exits before authentication with **“Could not find profile folder.”** Both normal temporary-profile launch and an owned workspace profile were attempted, without disabling browser security. All eight representative Firefox workflows remain UNVERIFIED; see [launch evidence](STAGE91_FIREFOX.json). The exact underlying runtime/profile failure has not been established as a product defect.

Normal WebKit user navigation, Back/Forward, persisted conversation reopening and explicit Realtime leave events have separate evidence. The strict forced-navigation test remains FAIL; see the checkpoint for its 14 cancelled-prefetch events. A teacher shell WebSocket close callback after browser-context disposal remains UNVERIFIED because that automation event is not delivered; explicit inbox/thread cleanup and the legitimate remaining shell topic are checked before disposal.

Do not infer complete assistive-technology support, mobile Safari certification, production email delivery or production accessibility conformance from these development checks.
