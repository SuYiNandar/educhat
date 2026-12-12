# Stage 9 performance and stability

Measured on the local production build with dedicated synthetic accounts. These short observations are not production latency, scalability, memory-leak or Core Web Vitals certification.

## Confirmed unnecessary refresh fanout

The open direct-message thread performs existing authorized snapshots and read acknowledgement. Previously a successful no-op read update dispatched `educhat:messages-changed` even when no unread rows changed, causing inbox/count refresh work on each periodic cycle.

The existing update now requests only changed row IDs, retains the conversation, recipient and unread filters, and emits the refresh event only for a nonempty acknowledged result. Missing/failed acknowledgements retain the existing visible error. No authorization call, 15-second recovery interval, Realtime subscription or reconnect snapshot was removed. Two regression tests exercise changed/unchanged/error outcomes and exact recipient filters.

| Local observation | Before | After |
| --- | ---: | ---: |
| Client data requests during settled thread idle, 32s | 158 | 80 |
| Active thread Realtime topics | 2 | 2 |
| Duplicate active topic joins | 0 | 0 |
| Parsed joins across navigation sample | 12 | 12 |
| Active thread topics on overview/logout | 0 | 0 |
| Table polls after logout, 18s observation after 1.5s settling | 0 | 0 |
| Observed runtime errors | 0 | 0 |

The request-count reduction is 49.4% in this bounded sample. Substantial preexisting initial snapshot/Auth traffic remains. Do not infer a general 49.4% application speed improvement or remove security checks to chase that number.

## Navigation, layout and memory observations

The script navigates through actual Next links, observes Phoenix array/object frames, then performs three thread/overview cycles and logout. Thread opening was 4737ms before and 3646ms after; overview was 302ms before and 361ms after. Single samples vary with live network/load and are not a speed SLA.

Observed cumulative CLS was 0 before and 0.0562 after the overview transition. This is below 0.1 in this sample but is a recorded variation, not evidence of zero layout shift or a performance improvement. The LCP observer reports the initial document (40/36ms), not a meaningful authenticated SPA-route LCP; no route-LCP claim is made.

Heap, DOM-node and event-listener metrics fluctuate across cycles and at logout. The final after logout heap was about 11.8MB versus 8.4MB before. There is no forced-GC or long soak, so memory-leak absence is UNVERIFIED. No monotonic application leak was established, and no speculative memoization or architecture rewrite was introduced. Listener cleanup is tested through actual topic leave and post-logout request evidence rather than an invented zero-memory-growth assertion.

## Harness corrections retained transparently

STAGE9_PERFORMANCE_INITIAL_UNVERIFIED.json assumed object frames and observed no real joins: its apparent passes are invalid and excluded. STAGE9_PERFORMANCE_DOCUMENT_OBSERVER_INITIAL.json used hard document replacements that made its local topic tracker stale: its failures do not establish an application subscription leak. The accepted before/after evidence uses real SPA navigation and requires observed joins, with explicit topic cleanup.

Read STAGE9_PERFORMANCE_BEFORE.json and STAGE9_PERFORMANCE_AFTER.json for phase-level requests, timing and metrics. No payloads, access tokens, passwords, query credentials or websocket authentication frames are stored; topic identifiers are hashed. Existing server-side authorization and client getUser validation are unchanged.
