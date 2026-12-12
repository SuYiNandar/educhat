# Production authentication — separate approval required

Status: **proposed only; not implemented or production-verified**. This package is separate from Stage 4.1 development acceptance and Stage 5 transcript presentation. No configuration change, signup email or password reset is authorized by this document.

## Evidence and scope

Confirmed historical failure: December 4, 2026 dashboard /signup and /recover events returned 429 “email rate limit exceeded.” Current dashboard configuration: signup ON, confirmation OFF, email enabled, custom SMTP OFF, 2 emails/hour, signup/sign-in limit 30 per five minutes per IP. Historical configuration at the error times is unverified. Student C development login/application success is user-confirmed; it is not evidence of delivered verification/recovery mail.

The existing register form calls Supabase signUp and supports its email-confirmation-required result. `/auth/callback` exchanges a code and redirects to the role portal. No application password-recovery request/reset UI or PASSWORD_RECOVERY handling is present in the inspected source. The historical /recover call therefore does not establish an existing complete EduChat recovery workflow. Adding that workflow and its routes/callback behavior needs explicit scope approval.

## Dependency-ordered work

1. Owner approves staging/production targets, sending domain, verified owned test inboxes, expected mail volume, operational ownership and change window. Export a redacted configuration checklist; never save SMTP passwords, tokens or message links in Git/screenshots/logs.
2. Configure a production-capable custom SMTP provider in Supabase with verified sender/domain and appropriate SPF/DKIM/DMARC. Verify provider quotas and delivery/bounce handling. Use dashboard/secret storage; credentials must never become NEXT_PUBLIC variables or browser code. No provider is selected or purchased here.
3. Owner explicitly authorizes enabling email verification for production. Review redirect allowlists, site URL, callback host, link expiry and templates. Test against staging first. Keep generic account-safe messaging and existing trusted-role provisioning. Do not change existing students' confirmation flags or reset their passwords.
4. Test registration: one approved new synthetic account on an owned inbox, exactly one deliberate signup, mail receipt, confirmation link exchange, correct student profile, login/logout and protected-route behavior. Verify unconfirmed accounts cannot bypass required verification. Test expired/reused links safely. Retain fixtures; no deletion to manufacture a clean result.
5. Design and implement separately approved recovery request and password-update pages, with accessible generic acknowledgment and Supabase SDK recovery handling. The callback must distinguish a recovery journey from the normal role-portal redirect. Validate one approved account's reset token, password update, subsequent authentication and session behavior. This entails new user-facing routes and possibly callback behavior changes; no existing API-contract changes are assumed approved. Do not expose tokens or reset real users.
6. Rate handling: retain project/IP/address limits and provider protections; select quotas consistent with expected traffic and SMTP budget. Keep synchronous submit prevention and explicit retry guidance. Use intercepted/mock 429, network failure and provider error cases; never exhaust production quotas to test an error. Add resend only if expressly scoped, with server-enforced cooldown and generic outcomes.
7. Session review: decide deliberately whether Sign Out remains global or becomes local; preserve current behavior until approved. Test refresh rotation, stale/revoked tokens, second tabs/devices, expired credentials, reload and cookie propagation. Distinguish expected revoked-session warnings from repeated fresh-session failures; record only error codes/timestamps/request correlation, never JWTs.
8. Production owner signs off on controlled mail delivery, safe failure behavior, metrics/alerts and rollback readiness before public registration rollout.

## Acceptance criteria

- SMTP sender/domain verified; controlled staging and production signup/recovery emails arrive in owned inboxes within the documented service target. A provider acceptance status alone is not proof of inbox delivery.
- Verification enforced as approved; unconfirmed users cannot gain protected access. Existing real accounts and roles remain untouched.
- Confirmation and recovery links work once with approved origins, expired/invalid/reused links fail safely, and no token is logged or placed in public assets.
- Registration, confirmation, login, refresh, logout and password recovery work end-to-end with accessible errors, no enumeration, duplicate submits or retry loops.
- Mock 429 tests pass; documented limits/cooldowns remain enabled. No deliberate production email-quota exhaustion.
- Existing role/ownership boundaries, 13 routes, API security, knowledge hashes and server-only secret boundaries pass relevant regressions. New routes are added only under the approved package.
- Hardware/assistive checks are recorded honestly; failures, skips and unverified cases remain distinct.

## Impacts and rollback

Potential changes: Supabase SMTP/confirmation/redirect/template/rate configuration; new approved recovery UI; register/callback/session tests. Database schema/RLS changes are not inherently required. Any additional API or policy change is a separate explicit decision, not an implied dependency.

Record the previous redacted mail configuration and version the approved UI before changes. On delivery failure, pause the rollout and restore a previously verified secure mail configuration under owner control. Do not turn off verification or rate limiting to force success. Keep verification on once the production security requirement is enabled; a rollback must not silently revert to insecure development behavior. Existing records and migration history need no reset. No automatic deployment or settings change is performed here.

References: [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [rate limits](https://supabase.com/docs/guides/auth/rate-limits), [sign-out behavior](https://supabase.com/docs/guides/auth/signout), [SSR session guidance](https://supabase.com/docs/guides/auth/server-side/advanced-guide).
