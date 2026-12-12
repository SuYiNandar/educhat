# EduChat final MVP completion — three packages only

12 December 2026, Asia/Bangkok. **All authorized local implementation is complete; release is blocked by live prerequisites and explicit approvals.** This update reuses the existing plan and reports. No new stage, architecture, admin portal, advanced RAG or automatic retrieval work is introduced.

1. **Campus Assistant:** implementation and all22 declared gates remain complete. The exact user-approved transaction committed once on `student-support-assistant` / `botfwrnpemrhopjjqcjn` at **12 December 2026 22:04:35 +0700**, SHA `2e43f663aa8a5f3311a6a61b420be4722beebe0432c93ddf98dcf00e3588f3c2`. Pre-execution backup integrity,860-row catalog and all59 original table hashes passed with0 active requests. Postflight81 checks, real-backend workflow smoke20 checks and final preservation17 checks PASS. All original application data and351 knowledge records/hashes remain unchanged; two synthetic test conversations are retained. Campus was enabled only in the verified compatible localhost build during smoke; that process is stopped and persistent/default flags remain off. No hosted deployment was performed. Do not replay the transaction.
2. **Production authentication:** confirmation, resend, recovery, error UI, server-verified password change, account revalidation and global sign-out handling are implemented. The callback supports existing PKCE and one-time token-hash links, fixed role/reset destinations, canonical `SITE_URL` and no token-bearing error redirects. HTTPS session cookies are secure in browser/SSR/proxy; the installed SSR SDK cookie flow is tested offline. 10 targeted tests and 16 browser checks pass. Local confirmation/templates are configured; hosted settings remain unchanged. Current public baseline still has auto-confirm enabled. Vercel + Resend are selected, while site URL and verified sender remain pending. Exact template files, redirects and proposed SMTP host/port/user are in README and the existing Auth report; request approval only after actual URL/sender values are confirmed. No email delivery or hosted Auth success is claimed.
3. **Final release:** README now contains Vercel setup/deployment order, actual environment requirements and approval boundaries. `.env.example` and a credential-safe production checker are provided; Node 24.x is pinned to the tested runtime. 117 regressions, TypeScript, final production build and anonymous production HTTP smoke pass; Accepted cleanup ESLint has 0 errors / 0 warnings. Client scan checks 28 files against 6 private values with no matches. Production configuration correctly reports the missing confirmed `SITE_URL`; it is not declared ready. Deployment/commit/push are not performed and need explicit approval, after remaining release prerequisites are resolved.

Current evidence is `KB2_VERIFICATION.json → finalMvpCompletion`; `guidedCampusMvp` retains the detailed campus checks and `PHASE1B_LOGIN_VERIFICATION.json → finalProductionAuth` retains the new Auth results alongside its historical evidence. The browser harness uses synthetic Auth responses, while the SDK cookie test uses real installed SDK code with an offline transport. Delivered mail, the production hosted user lifecycle and deployed HTTPS smoke remain required before release. Campus real hosted Auth/PostgREST/Gemini persistence and source privacy now pass through the frozen localhost build. Existing working-tree changes are preserved; no bulk staging, commit or push occurred.

The backup and approved migration prerequisites are satisfied. Confirmed Vercel URL/verified Resend sender and their separate Auth/deployment/commit/push approvals remain outstanding. These are the only remaining packages; do not extend scope while waiting. Non-critical native-speaker/hardware limits remain disclosed, without creating new work packages.

---

## Retained Campus Assistant preparation checkpoint (before live execution)

**All 22 declared scoped acceptance gates evaluated and PASS; no known critical functional/security blockers identified within those tested gates. Live migration is not applied. The manual backup is restore-verified; request exact migration approval before any live schema execution.** Automatic KB2 retrieval remains deferred with its original failed acceptance evidence and four source modules unchanged. Existing numbered migrations and knowledge data are unchanged.

- PostgreSQL 17.12: **25 database checks, 13 exact-handler integration checks and 17 browser checks PASS**. This includes one real Gemini → handler → atomic local persistence → cached replay check. The browser exercises saved reopening, same-ID lost-response retries, multilingual direct answers/fallback, mixed history routes, keyboard controls and contained transcript/composer at 320/390/768/1024/1440px in both themes.
- Real Gemini evaluation: **15 cases PASS** (12 selected-FAQ EN/TH/MM explanation/unsupported/injection/currentness cases and 3 existing subject behavior cases). Model behavior was machine-checked; native-speaker review remains open.
- **107 regression tests freshly PASS**; changed-harness ESLint PASS. Retained TypeScript and production build PASS (application source unchanged during final preparation). Full ESLint: 0 errors, 3 preexisting warnings. Final client build scanned 51 JS/map files against 6 private values: no matches. Local anonymous production smoke passes; both campus flags remain false.
- Refreshed owner catalog: supplied read-only SQL Editor result, **2026-12-12T00:07:43.518843+00:00**, postgres/PG17.12. Manually reviewed scoped table/schema/policy/ACL/function/sequence/hash evidence against the earlier parsed baseline. No new machine parse/assertion count is claimed. Four function hashes remain exact. Migration history relation remains absent; original 005 receipt remains unverified.
- Fresh independent live read at **2026-12-12T00:29:49.395Z** (07:29:49 Asia/Bangkok) confirms all **351** original KB rows and hashes. Supplied owner output confirms sequence last values 8/40/303, increment/cache 1 and 0 orphans. No live writes, schema changes, Auth changes, deployment, commit or push were performed.

Prepared transaction: [CAMPUS_MVP_MIGRATION.sql](CAMPUS_MVP_MIGRATION.sql). **Target: `student-support-assistant` (`botfwrnpemrhopjjqcjn`)**. SHA-256:

```text
2e43f663aa8a5f3311a6a61b420be4722beebe0432c93ddf98dcf00e3588f3c2
```

The earlier ROLLBACK-only proposal remains unchanged at SHA `ca4cb29c1ef0e866e306ac62039ee3423e58d4c15fa6cd8925a27e74ad82b353`. Its unset gate and final rollback are also tested. The prepared final transaction is committed only in disposable local PG17; a rollback variant changes only its terminal COMMIT. The complete 12-table original-column projections and all three KB hashes/identity sequences are preserved by transactional guards. Test fixtures model roles/RLS and original owner-evidence ACLs; they are not a full hosted Supabase clone.

Reproduce: temporary `embedded-postgres@17.12.0-beta.19` and `pg` under `/private/tmp/educhat-campus-pg`, temporary Playwright under `/private/tmp/campus-browser`, installed sandboxed Chrome; then `node tests/campus-rehearsal.mjs --application --browser --final-migration --real-provider`. Optional real-provider mode uses private Gemini configuration; every database operation uses a new disposable loopback cluster, never the live project. `node tests/campus-provider.mjs` runs provider-only cases. No project dependencies were added for these harnesses.

## Final preparation, verified backup and approval boundary

Release cleanup, 12 December 2026: automatic KB-2 ranking, normalization and retrieval-only types/API have been removed from production imports. Four original source files remain byte-for-byte in `tests/fixtures/knowledge/deferred-*.txt`; frozen evaluation runners use them and retain their original policies, failed results and source-hash checks. The active authenticated FAQ repository, guided Campus selection, all API routes, migrations and 22 acceptance gates are preserved. Unused starter assets, the superseded messaging-layout component, one unused utility and unused test imports were removed. Current operator guidance remains in the root README; no new release stage is introduced. The consolidated acceptance report records this cleanup's checks and inventory.

**Manual backup verified: 85 checks PASS, 0 FAIL.** Reference `botfwrnpemrhopjjqcjn-manual-20261212` is stored outside Git at `/Users/suyinandar/EduChat-Backups/botfwrnpemrhopjjqcjn-manual-20261212`. Capture ran from **12 Dec 2026 08:08:39 +0700** through **12 Dec 2026 08:09:15 +0700**. Local restore verification passed **12 Dec 2026 21:29:13 +0700**. A fresh read-only source revalidation at **12 Dec 2026 21:24:58 +0700** confirms all 59 captured tables still have identical row counts/content hashes. The original 351 knowledge rows and all three original hashes remain unchanged.

| Artifact | SHA-256 |
| --- | --- |
| Portable backup bundle `educhat-postgresql-backup-20261212.tar.gz` | `5b3f3991d51835243469052c063c31d7b7bd7cf191c71606123eb56d7a4ee158` |
| Complete native `full-database.dump` | `80315496ddb0dd4641bf37239eee8cf896304fa4d4ede1bf1bdd1b5ecbd7a486` |
| Final `manifest.json` | `1d7312de752c9003c30c82589127282a79f63d19cabd5a0d215c95f9729ae3d0` |

The private manifest and `SHA256SUMS` record every SQL/archive/supplement/metadata hash. The gzip bundle's member bytes were checked against these hashes. No credential value or Auth record is copied into this repository. Directory permissions are 0700 and portable files 0600; source credentials remain in an owner-only external file and are excluded from the bundle. Repository text was scanned for the supplied database credential with no matches. The local restore container is stopped after verification, on its own internal network; no Auth/SMTP/Storage services were attached to its restored records.

Coverage is **12 application tables, 27 Auth tables, 10 Storage-metadata tables and 10 Realtime database tables**, including Auth user password hashes/identities/session-related data. Verification covers **30 roles, 24 role memberships, 34 functions, 173 constraints, 20 RLS policies, 165 indexes, 4 sequences, 58 schema-grant rows and 10 database-grant rows**, plus table/column/function/default privileges, owner/definer definitions and Realtime publication bindings. The restore database matches the source UTF8/ICU `en-US` locale and collation version 153.121. All 22 existing Campus acceptance gates remain PASS; no unrelated application or provider tests were repeated.

Method follows the [official Supabase backup procedure](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore). Pinned CLI 3.6.0 generated the official roles/schema/COPY-data scripts with a synthetic password; those scripts performed the real exports using private environment credentials, verified TLS and a common exported read-only snapshot. Native PG17 full-archive/role exports and access supplements capture managed Auth schema/history/role objects filtered by CLI defaults. A Supabase 17.12 sandbox restored the complete recovery bundle; it is not a partial three-table seed. The former MySQL knowledge export remains historical and is not the recovery backup.

Initial restore/verification attempts were retained and corrected, not hidden: Supabase requires `supabase_admin` as the initial reserved-role bootstrap; the target needed the source ICU locale; PostgreSQL ACL/name-array/CHECK-parser transport representation was normalized without discarding privilege or constraint checks; eight actual GraphQL namespace grants omitted by the archive were recovered explicitly in `schema-grants-supplement.sql`. `restore-roles.local.sql` omits only the already-existing bootstrap role's CREATE statement and retains every source ALTER/GRANT. The final 85 checks verify all original grants and constraints after those corrections. Original exported files were not edited.

Exclusions are Storage object bytes, project-level dashboard Auth/SMTP/redirect/provider settings and API keys outside PostgreSQL, Edge Function code/secrets, external integrations, live Realtime/replication-slot/service configuration and infrastructure settings. Database-stored role configuration is preserved privately. Database LOGIN-role passwords are intentionally omitted; Auth user password hashes are included. Vault/pgsodium root keys are not exported; `vault.secrets` was empty. No encryption-root replacement or live restore was performed. Use the private recovery instructions and original source metadata for any separately authorized future recovery.

Fresh owner preflight directly executed the existing consolidated read-only SQL: **860 rows**, postgres/PG17.12/read_only on, all four expected security-function hashes matched, no active 90-second attempts, and proposed campus objects absent. Migration-history relation remains absent; no original 005 receipt was invented or stamped. The final transaction's hash is unchanged. Verify cutover guards again at execution, since read-only evidence does not authorize a later mutation.

**Approval received and fulfilled:** that exact transaction/hash/project committed once at **12 December 2026 22:04:35 +0700**. Database postflight81, actual Auth/PostgREST/Gemini workflow20 and final original-data preservation17 checks PASS. The original351 knowledge counts/hashes are unchanged. The frozen application was enabled only on localhost3102 for verification and is stopped afterward; default/production flags remain disabled. The first two smoke attempts stopped before domain writes because the external harness assumed English labels and server-rendered controls; the final harness verified the real hydrated native-language UI. No application change, migration retry or acceptance reduction occurred. These attempts remain recorded alongside the passing results. Execution/verification evidence is retained privately under the existing backup directory in `campus-migration-20261212`; manifest SHA `ce81ab61fceccb26d82bda2808a6537522b16aac32871dce4cb4a92c6df1ff24`. This approval did not authorize Auth settings, deployment, commit or push. Additional rollback SQL was unnecessary and was not executed.

## Verified non-destructive rollback procedure

Before a migration commit, any SQL error aborts the whole transaction; confirm rollback and inspect the cause before any separately approved retry. After a successful commit, disable `CAMPUS_ASSISTANT_ENABLED` while retaining the compatible application and `CAMPUS_SCHEMA_READY=true` for saved-history readers. Drain in-flight calls. Keep all sessions/messages/snapshots/requests/usage and the new schema. No original subject-only NOT NULL restoration, table/column drop, fake subject assignment or data deletion is part of rollback.

Optional DB-level campus shutdown, **prepared only and not executed live**, revokes only the two new service RPCs:

```sql
BEGIN;
REVOKE EXECUTE ON FUNCTION public.create_campus_ai_session(uuid,uuid,integer,text),
 public.finish_campus_ai_request(uuid,uuid,text,jsonb,text) FROM service_role;
NOTIFY pgrst, 'reload schema';
COMMIT;
```

The isolated rehearsal verifies failed new campus writes, retained old/new conversations and private source evidence, retained metadata reads and successful original subject completion after this revocation. Operational rollback uses retained data; it does not restore an older backup over current student activity. Disaster recovery from a backup is a different procedure requiring verified recovery evidence and separate explicit authorization before any live replacement.

## Read-only postflight after approved execution

Rerun existing `docs/KB1_READ_ONLY_CATALOG_CONSOLIDATED.sql` for original scoped objects/counts/hashes/sequences and compare the retained baseline, allowing the three intended session columns/constraint and legacy finish scope guard. Also run this metadata-only query; no source payload or student content is selected. This documented query was executed successfully in the isolated PG17 copy:

```sql
BEGIN READ ONLY;
SELECT jsonb_build_object(
 'scope_counts', (SELECT coalesce(jsonb_object_agg(scope,n),'{}') FROM
   (SELECT scope,count(*) n FROM public.ai_chat_sessions GROUP BY scope) x),
 'invalid_bindings', (SELECT count(*) FROM public.ai_chat_sessions WHERE
   NOT ((scope='subject' AND subject_id IS NOT NULL AND faq_entry_id IS NULL AND faq_language IS NULL)
     OR (scope='campus' AND subject_id IS NULL AND faq_entry_id IS NOT NULL AND faq_language IS NOT NULL AND faq_language IN ('en','th','mm')))),
 'source_table', (SELECT jsonb_build_object('rls',relrowsecurity,'owner',pg_get_userbyid(relowner))
   FROM pg_class WHERE oid='public.ai_message_sources'::regclass),
 'source_policies', (SELECT jsonb_agg(to_jsonb(p)) FROM pg_policies p
   WHERE schemaname='public' AND tablename='ai_message_sources'),
 'binding_trigger', (SELECT jsonb_agg(pg_get_triggerdef(oid)) FROM pg_trigger
   WHERE tgrelid='public.ai_chat_sessions'::regclass AND NOT tgisinternal),
 'functions', (SELECT jsonb_agg(jsonb_build_object('signature',p.oid::regprocedure::text,
   'md5',md5(pg_get_functiondef(p.oid)),'owner',pg_get_userbyid(proowner),
   'definer',prosecdef,'config',proconfig,'acl',proacl)) FROM pg_proc p WHERE p.oid IN (
   'public.claim_ai_request(uuid,uuid,text,uuid)'::regprocedure,
   'public.finish_ai_request(uuid,uuid,text,boolean)'::regprocedure,
   'public.create_campus_ai_session(uuid,uuid,integer,text)'::regprocedure,
   'public.finish_campus_ai_request(uuid,uuid,text,jsonb,text)'::regprocedure)),
 'source_privileges', (SELECT jsonb_agg(jsonb_build_object('role',r,'column',a.attname,
   'select',has_column_privilege(r,'public.ai_message_sources',a.attname,'SELECT'),
   'insert',has_column_privilege(r,'public.ai_message_sources',a.attname,'INSERT'),
   'update',has_column_privilege(r,'public.ai_message_sources',a.attname,'UPDATE'),
   'references',has_column_privilege(r,'public.ai_message_sources',a.attname,'REFERENCES')))
   FROM unnest(ARRAY['anon','authenticated','service_role']) r CROSS JOIN pg_attribute a
   WHERE a.attrelid='public.ai_message_sources'::regclass AND a.attnum>0 AND NOT a.attisdropped),
 'source_table_privileges', (SELECT jsonb_agg(jsonb_build_object('role',r,'privilege',p,
   'allowed',has_table_privilege(r,'public.ai_message_sources',p)))
   FROM unnest(ARRAY['anon','authenticated','service_role']) r CROSS JOIN
   unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) p)
);
COMMIT;
```

Expected initial campus count 0; all retained rows subject; invalid bindings 0; source table postgres-owned/RLS enabled; only authenticated owner attribution-column SELECT, all snapshot reads and direct API writes denied. Source policy must require trusted student and owned campus assistant message. Definer functions postgres-owned/empty search_path; claim authenticated EXECUTE only, finish/create campus and legacy finish service EXECUTE only. All original knowledge hashes/sequences must match. Expected function-definition MD5 values:

| Signature | MD5 |
| --- | --- |
| `claim_ai_request(uuid,uuid,text,uuid)` | `2c82cd345f0bfe01d72b2dab09cba874` |
| `create_campus_ai_session(uuid,uuid,integer,text)` | `f258c148d7d28b1315d2064994ea350f` |
| `finish_ai_request(uuid,uuid,text,boolean)` | `7c4340084f4b2e85860e89393ede89e7` |
| `finish_campus_ai_request(uuid,uuid,text,jsonb,text)` | `ee5caf20f7dfe36289913ea3e6bb882e` |

The fixed seven-table preflight does not prove absence of every new object or drained requests. The prepared transaction checks those at cutover and aborts safely on drift. Any unexpected result requires investigation before enabling either flag.

---

# Guided Campus Assistant MVP — accepted design and implementation


Design accepted 11 December; application implementation and isolated testing authorized and completed 12 December 2026, Asia/Bangkok. **Live migration still requires separate explicit approval.** This is the single current implementation plan; `KB2_VERIFICATION.json → guidedCampusMvp` is the consolidated acceptance record. Earlier stage plans below are historical. Automatic KB-2 retrieval is **deferred: acceptance not met**, with original code/evaluation evidence retained. No more ranking optimization.

## Guided interaction

1. An authenticated student opens `/student/campus-assistant`. Reuse `loadKnowledge()` and the existing shell; no automatic `retrieve()` call. Show only eligible `status='active'` entries from the eight categories/40 FAQs. Search, if included, filters visible titles only and never chooses an answer.
2. Student explicitly selects a real FAQ and requested `en`, `th` or `mm`. Display its stored answer directly; no Gemini call, session creation or AI quota consumption. Preserve original text. If requested translation is unavailable, select first nonempty answer in requested → en → th → mm order and identify the actual language/fallback. The language controls select stored translations; Gemini is not a substitute translation service in MVP.
3. Optional **Explain this FAQ** or a contextual question creates/reuses one campus session bound to that FAQ and requested language. Opening the FAQ alone is not a saved chat turn. The reference card is visibly separate from persisted messages; saved conversations open at `/student/campus-assistant/[sessionId]`.
4. Reuse transcript/composer/drafts/pending reconciliation, sanitized Markdown and history events. Gemini sees only the selected active answer, its real metadata and bounded own-session history; reference/history/user text are untrusted. The selected stored answer overrides older model statements. No automatic lookup of another FAQ/subject and no unrelated teacher handoff.
5. Unsupported, missing or unverified-current information receives `insufficient_information`: explain that the selected FAQ lacks the answer and offer FAQ selection. A provider/DB outage is a retryable error, not an invented answer or an empty-success result. The direct stored answer remains accessible. Model sufficiency remains testable behavior, not guaranteed by selecting a source.
6. Changing FAQ or requested language starts a new bound conversation and request ID. Preserve current history and draft; do not mutate session context. Back/history reopens the existing session. Session-creation retries reuse the same client-generated UUID; clicking Explain while pending cannot create duplicates.
7. Source cards show actual FAQ title, category and **stored answer language**. Generated text should follow that answer language for MVP; truthful fallback is visible. `capturedAt` means completion-time evidence capture, never publication/freshness. For declined answers label the card **Selected FAQ reference**, not proof that the missing fact was answered. Related-office strings are not contact endpoints. No invented links, dates, current notices or office-chat capabilities.

## Reviewed schema and prepared transaction

[Review SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql) remains unchanged and ends `ROLLBACK`. The separate [prepared executable transaction](CAMPUS_MVP_MIGRATION.sql), also outside numbered migrations, uses the same schema/function definitions, explicit target context, schema-cache notification and final `COMMIT`; it is not approved for live execution. Previous structural draft is retained in `history/kb1-before-guided-mvp/`. No knowledge table, keyword, sequence, ID, answer or original field changes.

| Object | Exact proposed change |
| --- | --- |
| `ai_chat_sessions` | Add `scope text NOT NULL DEFAULT 'subject'`, `faq_entry_id integer NULL REFERENCES knowledge_entries(entry_id) ON DELETE RESTRICT`, `faq_language text NULL`; drop `subject_id NOT NULL`. |
| `ai_session_scope_binding` | Subject: subject ID required, both FAQ columns NULL. Campus: subject ID NULL, FAQ ID required, requested FAQ language required in `en/th/mm`. All existing rows remain subject-bound. |
| `campus_binding_immutable` trigger | Campus owner/scope/subject/FAQ/language cannot change; no subject→campus conversion. Title/time updates continue. This makes existing request identity sufficient without request-context columns. |
| `ai_message_sources` | One row per assistant message: `message_id uuid PK/FK ai_messages ON DELETE CASCADE`; `entry_id integer FK knowledge_entries RESTRICT`; `category_id integer FK categories RESTRICT`; `title`, `category_name`, `answer_language`, nullable `related_office`, `captured_at timestamptz`, `answer_kind`, private `source_snapshot jsonb`. All except related office are NOT NULL. Languages `en/th/mm`; kinds `grounded/insufficient_information`; snapshot must be an object. No sequence or extra search index. |
| Shared `claim_ai_request` | **Unchanged definition, signature, global request lock, replay checks, 90-second attempt lease, six/minute and 100/rolling-day quota.** Existing request→owner/session/message identity binds FAQ/language through immutable session context. |
| Legacy `finish_ai_request` | Same arguments and response, with one new fail-closed **subject scope** check. Never completes a campus turn. |
| `create_campus_ai_session(student,id,entry,language)` | Service-only, revalidates database student role and active FAQ; uses provided UUID with non-modifying conflict handling. Existing ID must match owner/campus/FAQ/language or the transaction fails. `student` is server `getIdentity().user.id`, never client JSON. |
| `finish_campus_ai_request(request,attempt,text,source,answerKind)` | Service-only atomic completion, described below. Never creates a second request/usage ledger. |

## Atomic persistence and least privilege

After independently validating student identity, owner and stored campus scope, the campus handler calls **the same authenticated claim RPC**. A completed claim returns its exact cached response without a second provider call. Changed message/session/owner remains a conflict. Existing completed replies remain historical even if FAQ content is later deactivated; new attempts must use active data.

After claim: reload the selected active FAQ, select the actual answer language, construct the exact source object `{entryId,title,categoryId,categoryName,answerLanguage,answer,relatedOffice}`, fetch at most 20 own messages and call the existing bounded Gemini transport. Context stays within existing 48,000-character/32,000-history budgets and 45-second provider deadline; response 1–12,000 characters. No fake streaming. Preserve failure cleanup scoped to request+attempt+pending status.

Campus completion locks request → current student profile → owned campus session, checks pending attempt/90-second lease, then share-locks the selected active entry and category. It recomputes the exact selected-language/fallback source and compares it with the server source used before generation. Drift, inactive data, role revocation, expired attempts or missing ownership abort **before any persistent turn**. In one transaction it inserts user+assistant messages, the single source snapshot, title/time updates and the complete cached response. A source-insert failure rolls everything back. A snapshot is evidence identity, not proof that generated text is correct.

New source table: RLS for current trusted student + own campus assistant message; authenticated SELECT on attribution columns only, no direct writes and no snapshot SELECT. No anon/service table grants. Existing session/message RLS stays in place; new campus-binding insert/update privileges are denied. Only service_role can execute the two new RPCs and legacy finish; PUBLIC/anon/authenticated EXECUTE is explicitly revoked. SECURITY DEFINER RPCs are postgres-owned with empty search_path and qualified objects. Trigger is invoker-only with no API EXECUTE grant. Revoke inherited default table/column privileges explicitly, including TRUNCATE, REFERENCES, TRIGGER and PG17 MAINTAIN; no blanket schema-wide grant changes.

No original KB RLS change is proposed. Existing policies allow authenticated SELECT even for future inactive rows; the repository/handlers enforce eligible active display. This is not confidential-draft protection. Confidential unpublished content would need separate approval.

## Proposed API contracts

All campus handlers require server-validated student identity, strict JSON/type/size validation and owner/scope checks. Never accept student ID, source text, answer kind or model-selected citation IDs from the browser. Existing subject public contracts remain unchanged.

| Route | Exact request / result |
| --- | --- |
| `GET /student/campus-assistant` | Server component loads eligible shared FAQs through the existing repository; explicit FAQ/language selector and direct stored answer. No new catalog JSON API required. |
| `POST /api/campus/chat-sessions` | Body `{sessionId: UUID, entryId: positiveInt32, language:'en'|'th'|'mm'}`. HTTP 200 on both first success and identical creation retry. Result `{id,scope:'campus',faqEntryId,requestedLanguage,title,createdAt,updatedAt}`; conflicting owner/binding gets 409. |
| `POST /api/campus/chat` | Body **only** `{sessionId:UUID,requestId:UUID,message:string}` (trimmed nonempty, max4,000; existing 32,768-byte body cap). FAQ/language come from stored binding. HTTP 200 result below; exact completed replay returns identical cached JSON. Explain action supplies an ordinary visible localized message, not an unbound hidden option. |
| `GET /api/campus/chat-sessions/[id]/messages?before=cursor` | Own campus transcript: fixed page size50, ordered `created_at,id`, newest page reversed for chronological display. Optional opaque base64url `{createdAt,id}` cursor with strict timestamp/UUID validation. Result `{session,messages,sources,nextCursor}`; sources include `messageId` for association and attribution whitelist only. No raw snapshots, request ledger or unbounded history. |
| Existing `DELETE /api/chat-sessions/[id]` | Reuse owned deletion and unchanged `{ok:true}` contract. Existing FKs cascade session→messages/requests and messages→sources; usage events retain current lifetime. No live destructive acceptance on retained records. |

Campus chat HTTP200 DTO:

```ts
{
  scope: 'campus', content: string, needsTeacher: false,
  userMessage: ExistingAiMessage, assistantMessage: ExistingAiMessage,
  sources: [{ messageId, entryId, title, categoryId, categoryName,
    answerLanguage, relatedOffice, capturedAt, answerKind }],
  answerKind: 'grounded' | 'insufficient_information',
  requestedLanguage: 'en' | 'th' | 'mm',
  answerLanguage: 'en' | 'th' | 'mm', translationFallback: boolean
}
```

Source list is exactly one server-validated selected FAQ reference. Existing message fields/snake_case remain unchanged. Route-level camelCase metadata is additive **only in new campus contracts**. History maps source-table columns explicitly to this same attribution DTO. Never query `ai_message_sources(*)` with restricted snapshot privileges.

Errors use the existing sanitized `{error: string, code: string}` envelope: 400 invalid input; 401 unauthenticated; 403 non-student; 404 inaccessible/wrong-scope session or FAQ unavailable during prechecks; 409 request/creation conflict or in-progress request; 413/415 body constraints; 422 oversized source/context; 429 shared limit; 503 provider/context/history/persistence failure. Source drift saves nothing and produces a retryable 503. RPC internals never become raw client errors. New language/FAQ choices always require a new session, preventing changed-context replay under the same ID.

## Compatibility and rollout order

The application vertical slice and compatible readers are implemented. Subject session creation projects exactly `id,student_id,subject_id,title,created_at,updated_at`; subject chat rejects NULL subject before claiming. Internal owned-session history/recents deliberately select the session row plus subject name so they work before the three columns exist and include stored scope afterward. Public subject responses remain explicit. Campus source reads always whitelist attribution columns and never select the snapshot. Shared transcript/composer/Markdown/shell, identity factories, repository and Gemini transport are reused.

1. Verify the current recovery backup evidence described below before requesting SQL approval. Keep both server-only flags false before approved SQL. `CAMPUS_SCHEMA_READY` gates schema-dependent reads/navigation; `CAMPUS_ASSISTANT_ENABLED` additionally gates session creation and generation. No `NEXT_PUBLIC_` flag or browser secret is used.
2. Deploy the compatible application only in an independently authorized deployment step, with both flags false. No deployment was performed in this work. Verify the actual SQL Editor target is `student-support-assistant` / `botfwrnpemrhopjjqcjn`; SQL comments/GUC do not authenticate project identity.
3. Obtain explicit approval for the exact transaction SHA shown above. During a quiet maintenance window drain current claims; the transaction refuses pending attempts younger than 90 seconds and uses a 5-second lock timeout. Reconfirm relevant catalog if target state changed after preflight. Run the complete prepared transaction once as postgres in that target only. Guards abort on existing proposal objects, function/knowledge drift or incompatible grants. Do not weaken failed guards, replay005, or manufacture migration-history receipts. Retain the SQL Editor execution result as the receipt.
4. Run the read-only postflight below and compare expected function hashes and original knowledge counts/hashes/identity sequences. Keep flags false until approved schema is verified. Then, in an authorized staging/deployment step, set only schema readiness true to verify actual Supabase Auth/PostgREST owner reads and compatible history. Enable generation only after those integration checks and release requirements pass.
5. Operational rollback sets `CAMPUS_ASSISTANT_ENABLED=false` and keeps schema readiness true for retained readers. Retain sessions, messages, source evidence, requests and usage. If RPC-level shutdown is needed, revoke only service-role EXECUTE on the two new campus RPCs (tested locally). Never restore subject-only NOT NULL, drop provenance, delete saved turns, assign fake subjects or deploy an incompatible old reader.

## Essential acceptance (one consolidated report)

`KB2_VERIFICATION.json → guidedCampusMvp` contains the current per-gate evidence, full named database/handler/browser results and provider cases. The earlier automatic KB2 failures are retained. Source-drift matrix now tests selected answer/title/category ID/name/office changes, missing/blank requested translation, inactive/null eligibility and bound-entry deletion protection. A real two-backend edit/completion lock test verifies retained snapshot and cached replay after a later edit. The matrix covers declared source fields; it does not claim to enumerate every possible transaction schedule. Browser tests run actual components/CSS against exact handlers/local PG17 through test Auth/navigation adapters. Production Next build and anonymous HTTP smoke are separate checks. Actual Supabase GoTrue/PostgREST authenticated campus flows, physical hardware, native-speaker quality and production mail readiness remain unverified; no production-readiness claim is made.

---

## Historical KB-1 plan — retained, superseded by the guided MVP proposal above

# KB-1 staged implementation plan

## Owner-catalog closure — 6 December 2026

**This update supersedes the initial API-only catalog uncertainty below.** All860 supplied rows have been reviewed;728 scoped comparisons pass with0 failures. Current7 tables/38 columns/20 constraints/14 indexes/7 policies/4 function hashes and their queried privileges match the corrected target. No user-defined trigger exists in those7 selected tables. Knowledge counts/hashes and sequence values match the original baseline.

Migration-history relation absence is confirmed, but execution versions and the original 005 receipt remain UNVERIFIED. Future-object defaults remain broad; current sequence ACLs/schema USAGE/role flags were not queried. No whole-database security claim is made. See [owner reconciliation](KB1_OWNER_CATALOG_RECONCILIATION.md), [comparison JSON](KB1_CATALOG_COMPARISON.json) and [review-only structural SQL](KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql). No SQL migration was executed.

Standalone KB-2 retrieval is safe under the verified existing SELECT boundaries and is authorized by the later KB-2-only request after this closure; schema/API/persistence/RPC changes remain unapproved. Earlier pending-owner statements describe the initial API-only investigation and are superseded by this section.

Only this read-only assessment is authorized. Every future stage requires the requested review gate; no stage is implicitly approved by a filename or proposed task.

## Dependency order

| Gate | Work and output | Explicit exit requirement |
| --- | --- | --- |
| KB-1 now | Schema/data/access audit, architecture options, preservation evidence, pending owner query | Review these documents; do not interpret missing catalog evidence as PASS. |
| KB-2 next, if approved | Pure server-side keyword retrieval and labeled deterministic tests against the existing immutable data | Correct language mapping, explainable ambiguity/fallback and measured baseline; no UI, migration, public campus endpoint or provider integration. |
| Persistence/API decision | Resolve current owner catalog; approve scope model, citation transaction, new API DTOs, RLS/grants and compatibility/rollback | Separate explicit schema/API approval; staging rehearsal and preservation plan. This gate is required before persisted KB-3/KB-4 integration. |
| KB-3 | Scoped campus instructions plus existing bounded provider transport; safe fallback and atomic source-aware persistence only under approved architecture | Provider/security tests; preserve subject generation behavior and request/usage semantics. |
| KB-4 | Functional Campus Assistant entry point, new scoped pages, compatible history/recents and reuse of accepted transcript components | Real backend/session workflows; all old routes plus new routes pass responsive/accessibility/security checks. |
| KB-5 | Context-first routing and mixed/ambiguous intent decisions | No automatic context mutation, unrelated subject retrieval or office/teacher message sending. |
| KB-6 | Source attribution and verified fallback UI | Actual server source IDs/snapshots; distinguish internal reference from verified public source and retrieval time from freshness. Design/contract must be agreed before KB-3 citation persistence. |
| KB-7 | Labeled multilingual, live-provider, authorization, failure and regression evaluation | Measured metrics with denominators and documented limitations, not universal AI accuracy claims. |
| KB-8 | Final integration acceptance | All approved gates complete, original 351 hashes preserved, remaining limitations explicit. Admin Portal is a later separately authorized phase. |

KB-3 through KB-6 are dependent work packages, not permission to implement them together now. Agree citation storage/DTO design before writing real campus messages, even if the source-attribution interface is delivered later.

## KB-2 candidate implementation slice

1. Freeze and hash the approved dataset/ground-truth reference. Preserve all three original hashes.
2. Define explicit language/scope/result types and database mm↔locale my mapping.
3. Create a bounded server-only read adapter over existing authenticated SELECT access. Fetch only approved fields and active rows; enforce finite limits and report repository failures separately.
4. Implement normalization/phrase evidence, duplicate elimination and deterministic ranking. Preserve original text/marks. Evaluate English boundaries and Thai/Myanmar graphemes/segmentation.
5. Label the40 entries across three languages, collision groups and unsupported/freshness cases. Separate exact-keyword tests from paraphrase/mixed-language holdouts.
6. Measure ranking/decision behavior; choose weights and thresholds after inspecting development data, freeze them before holdout evaluation. Keep relevance distinct from factual sufficiency.
7. Verify no application import/call path, navigation or request volume changes until a later integration stage is approved. Produce a KB-2 checkpoint and stop.

No schema, RLS or API modification is required for this isolated retrieval slice. No new paid service, vector extension, embedding job or database index is justified yet.

## Expected future files — not created or modified now

| Stage | Candidate files | Purpose |
| --- | --- | --- |
| KB-2 | `src/lib/knowledge/types.ts`, `normalize.ts`, `retrieve.ts`, `repository.ts`; `tests/knowledge-retrieval.test.mjs`, labeled fixture JSON | Small explainable retrieval package and real-data-derived labels; avoid unnecessary layers. |
| Approved persistence | One new reviewed, guarded migration with number chosen after owner/history inspection; PostgreSQL concurrency/ACL tests | Common session scope, source relation and atomic scoped routines; no edits to001–005 or original KB tables. |
| KB-3 | `src/lib/campus/answer.ts`; bounded transport extraction from `src/lib/gemini.ts` only if necessary; new `src/app/api/campus/.../route.ts` handlers; additive campus DTO/validation types | Separate trusted instruction scopes while preserving existing provider budgets and subject API responses. |
| Compatibility | `src/types/index.ts`, `src/lib/student/data.ts`, `titles.ts`, `src/hooks/useStudentHistory.ts`, `useShellData.ts`, conversation-history links | Stored-scope routing/projections, campus title context, pagination and recent/history consistency before first campus row. |
| KB-4 | Proposed `src/app/(dashboard)/student/campus-assistant/page.tsx` and scoped conversation page; overview/Sidebar/shell context changes | Functional approved navigation, no fake subject. Exact paths await review. |
| KB-4/6 | `src/components/chat/AiTranscript.tsx`, `AiMessage.tsx`, small context/source components | Reuse transcript/composer/Markdown foundations without forcing campus into a fabricated Subject prop. |
| KB-5/7 | Scoped routing module and labeled/regression/API/browser tests | Mixed intent, clarification, scope/isolation and measurable evaluation. |

Reuse `getIdentity`, Supabase server/admin/client factories, existing proxy protection, ChatComposer, safe AiMarkdown, ChatThreadShell, design tokens and native-zoom fixes without changing them unless an approved requirement demands it. New routes under student/api already fit the proxy matcher, but handlers still need their own role/owner/scope checks. Never introduce a public, unauthenticated campus generation endpoint.

## Retained functionality acceptance list

Preserve all13 existing routes; trusted roles/redirects and generic authentication errors; teacher owner controls/read-only non-owner views; restricted profile projections; subject selection before session creation; Gemini error/retry budgets; shared rate limits and request-ID locking; atomic persistence; immediate pending message and same-ID retry; greeting-aware display titles, drafts and history/recents refresh; safe multilingual Markdown/tables/code; theme/sidebar/mobile drawer preferences; one shell/header/composer; teacher handoff and real Realtime/unread/reconnect behavior.

Do not bundle full-page redesign, teacher messaging changes, enrollment features, manual conversation renaming, Admin Portal, voice, deployment or production SMTP implementation.

## Risks and mitigation

| Risk | Mitigation and gate |
| --- | --- |
| Exact live ACL/index/function assumptions not freshly verified | Owner read-only catalog before integration/migration. Do not grant access to inspect it through the API. |
| Shared terms choose wrong entry | Label12 collision groups, deduplicate27 cross-language repetitions, allow explicit ambiguity/fallback; no arbitrary confidence scores. |
| Active/general records mistaken for current facts | Evidence sufficiency rules; no dated announcements are available; acknowledge missing source/freshness. |
| Retrieved product capability conflicts with real app | Trusted capability allowlist wins; no unsupported office chat, recovery or announcement search promise. |
| Nullable subject leaks into old subject UI | Discriminator/check, compatible readers before writes, scope guards and routing tests. |
| New campus path bypasses quota/replay | One common owner/session/request ledger and shared student usage budget; cross-scope/concurrency tests. |
| Extra retrieval exceeds90-second claim lease | Measure complete request duration, bound reads and provider remaining budget; no timeout/lease increase without review. |
| Source/history mismatch after data maintenance | Atomic stored snapshots/response provenance; source-drift checks; explicit data-maintenance approval. |
| Performance regresses globally | No global KB poller or cross-user cache; measure comparable idle workload, fresh unread/reconnect and per-request retrieval separately. |
| Rollback strands campus rows | Disable writes and retain compatible readers; never revert blindly to the pre-scope client or drop retained rows. |

## Rollback and approval boundary

KB-1 rollback is removal of its newly created documentation only, if desired; application/database restoration is unnecessary. Preserve its evidence and accepted earlier incident records. Do not use Git reset.

Future implementation rollback must restore the selected compatible code slice and disable campus writes while retaining knowledge, campus messages, provenance and quota history. Database reversal requires separate retention review. The schema/API review describes expansion, compatibility and rollback dependencies in detail.

**Recommended next action:** review KB-1 and explicitly authorize KB-2's isolated retrieval/tests only. Complete owner catalog evidence in parallel before approving any live integration or schema/API package. Do not treat that next-step recommendation as current implementation approval.
