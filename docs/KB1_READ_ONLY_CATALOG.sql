-- KB-1 OWNER INSPECTION ONLY. Not a migration. No data, schema, ACL or sequence writes.
-- Run the complete file in this approved project's SQL Editor as database owner.
-- Export every result set, or the JSON rows, for KB-1 catalog closure.
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '20s';

SELECT 'KB1_00_CONTEXT' AS section, jsonb_build_object(
 'captured_at',clock_timestamp(),'database',current_database(),'user',current_user,
 'server_version',current_setting('server_version'),'read_only',current_setting('transaction_read_only')) AS details;

SELECT 'KB1_01_TABLES' AS section,c.relname AS object,
 jsonb_build_object('owner',pg_get_userbyid(c.relowner),'rls',c.relrowsecurity,'force_rls',c.relforcerowsecurity,'kind',c.relkind) AS details
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname IN
 ('categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_usage_events')
ORDER BY c.relname;

SELECT 'KB1_02_COLUMNS' AS section,c.relname||'.'||a.attname AS object,
 jsonb_build_object('type',format_type(a.atttypid,a.atttypmod),'not_null',a.attnotnull,
 'identity',a.attidentity,'default',pg_get_expr(d.adbin,d.adrelid),'position',a.attnum) AS details
FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace
LEFT JOIN pg_attrdef d ON d.adrelid=a.attrelid AND d.adnum=a.attnum
WHERE n.nspname='public' AND c.relname IN ('categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_usage_events')
AND a.attnum>0 AND NOT a.attisdropped ORDER BY c.relname,a.attnum;

SELECT 'KB1_03_CONSTRAINTS' AS section,c.conrelid::regclass::text||'.'||c.conname AS object,
 jsonb_build_object('type',c.contype,'validated',c.convalidated,'definition',pg_get_constraintdef(c.oid),
 'delete_action',c.confdeltype,'update_action',c.confupdtype) AS details
FROM pg_constraint c WHERE c.conrelid IN
 ('public.categories'::regclass,'public.knowledge_entries'::regclass,'public.keywords'::regclass,
 'public.ai_chat_sessions'::regclass,'public.ai_messages'::regclass,'public.ai_chat_requests'::regclass,'public.ai_usage_events'::regclass)
ORDER BY c.conrelid::regclass::text,c.conname;

SELECT 'KB1_04_INDEXES' AS section,t.relname||'.'||i.relname AS object,
 jsonb_build_object('definition',pg_get_indexdef(i.oid),'valid',x.indisvalid,'ready',x.indisready) AS details
FROM pg_index x JOIN pg_class i ON i.oid=x.indexrelid JOIN pg_class t ON t.oid=x.indrelid
JOIN pg_namespace n ON n.oid=t.relnamespace
WHERE n.nspname='public' AND t.relname IN ('categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_usage_events')
ORDER BY t.relname,i.relname;

SELECT 'KB1_05_POLICIES' AS section,tablename||'.'||policyname AS object,to_jsonb(p) AS details
FROM pg_policies p WHERE schemaname='public' AND tablename IN
 ('categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_usage_events')
ORDER BY tablename,policyname;

-- Includes effective inherited grants. PostgreSQL17 MAINTAIN is deliberately checked.
SELECT 'KB1_06_EFFECTIVE_TABLE_ACL' AS section,t.name||':'||r.name||':'||p.name AS object,
 jsonb_build_object('allowed',has_table_privilege(r.name,format('public.%I',t.name),p.name)) AS details
FROM (VALUES('categories'),('knowledge_entries'),('keywords'),('ai_chat_sessions'),('ai_messages'),('ai_chat_requests'),('ai_usage_events')) t(name)
CROSS JOIN (VALUES('anon'),('authenticated'),('service_role')) r(name)
CROSS JOIN (VALUES('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) p(name)
ORDER BY t.name,r.name,p.name;

SELECT 'KB1_07_RAW_TABLE_ACL' AS section,c.relname AS object,
 jsonb_build_object('grantee',CASE WHEN a.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(a.grantee) END,
 'grantor',pg_get_userbyid(a.grantor),'privilege',a.privilege_type,'grantable',a.is_grantable) AS details
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
CROSS JOIN LATERAL aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) a
WHERE n.nspname='public' AND c.relname IN ('categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_usage_events')
ORDER BY c.relname,a.grantee,a.privilege_type;

-- Column privileges are independent of table grants, especially REFERENCES.
SELECT 'KB1_08_COLUMN_ACL' AS section,c.relname||'.'||a.attname||':'||r.name||':'||p.name AS object,
 jsonb_build_object('allowed',has_column_privilege(r.name,c.oid,a.attnum,p.name),'raw_acl',a.attacl::text) AS details
FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace
CROSS JOIN (VALUES('anon'),('authenticated'),('service_role')) r(name)
CROSS JOIN (VALUES('SELECT'),('INSERT'),('UPDATE'),('REFERENCES')) p(name)
WHERE n.nspname='public' AND c.relname IN ('categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_usage_events')
AND a.attnum>0 AND NOT a.attisdropped ORDER BY c.relname,a.attnum,r.name,p.name;

SELECT 'KB1_09_TRIGGERS' AS section,c.relname||'.'||t.tgname AS object,
 jsonb_build_object('enabled',t.tgenabled,'definition',pg_get_triggerdef(t.oid)) AS details
FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE NOT t.tgisinternal AND n.nspname='public' AND c.relname IN
 ('categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_usage_events')
ORDER BY c.relname,t.tgname;

SELECT 'KB1_10_FUNCTIONS' AS section,p.oid::regprocedure::text AS object,
 jsonb_build_object('owner',pg_get_userbyid(p.proowner),'security_definer',p.prosecdef,'config',p.proconfig,
 'definition_md5',md5(pg_get_functiondef(p.oid)),
 'anon_execute',has_function_privilege('anon',p.oid,'EXECUTE'),
 'authenticated_execute',has_function_privilege('authenticated',p.oid,'EXECUTE'),
 'service_execute',has_function_privilege('service_role',p.oid,'EXECUTE'),'acl',p.proacl::text) AS details
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.proname IN ('claim_ai_request','finish_ai_request','current_app_role','can_view_profile')
ORDER BY p.oid::regprocedure::text;

SELECT 'KB1_11_DEFAULT_ACL' AS section,pg_get_userbyid(d.defaclrole)||':'||coalesce(n.nspname,'GLOBAL')||':'||d.defaclobjtype::text AS object,
 jsonb_build_object('grantee',CASE WHEN a.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(a.grantee) END,
 'privilege',a.privilege_type,'grantable',a.is_grantable) AS details
FROM pg_default_acl d LEFT JOIN pg_namespace n ON n.oid=d.defaclnamespace
CROSS JOIN LATERAL aclexplode(d.defaclacl) a
WHERE d.defaclnamespace=0 OR n.nspname='public'
ORDER BY d.defaclrole,d.defaclnamespace,d.defaclobjtype,a.grantee,a.privilege_type;

SELECT 'KB1_12_SEQUENCE_METADATA' AS section,v.table_name AS object,
 jsonb_build_object('sequence',pg_get_serial_sequence('public.'||v.table_name,v.column_name),
 'last_value',s.last_value,'increment',s.increment_by,'cache',s.cache_size) AS details
FROM (VALUES('categories','category_id'),('knowledge_entries','entry_id'),('keywords','keyword_id')) v(table_name,column_name)
LEFT JOIN pg_sequences s ON format('%I.%I',s.schemaname,s.sequencename)=pg_get_serial_sequence('public.'||v.table_name,v.column_name);

SELECT 'KB1_13_KNOWLEDGE_HASH' AS section,'categories' AS object,count(*) AS records,
 md5(string_agg(to_jsonb(t)::text,'|' ORDER BY category_id)) AS content_hash FROM public.categories t
UNION ALL SELECT 'KB1_13_KNOWLEDGE_HASH','knowledge_entries',count(*),md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id)) FROM public.knowledge_entries t
UNION ALL SELECT 'KB1_13_KNOWLEDGE_HASH','keywords',count(*),md5(string_agg(to_jsonb(t)::text,'|' ORDER BY keyword_id)) FROM public.keywords t;

SELECT 'KB1_14_ORPHANS' AS section,
 (SELECT count(*) FROM public.knowledge_entries e LEFT JOIN public.categories c ON c.category_id=e.category_id WHERE c.category_id IS NULL) AS entries_without_category,
 (SELECT count(*) FROM public.keywords k LEFT JOIN public.knowledge_entries e ON e.entry_id=k.entry_id WHERE e.entry_id IS NULL) AS keywords_without_entry;

SELECT 'KB1_15_MIGRATION_HISTORY_RELATION' AS section,
 to_regclass('supabase_migrations.schema_migrations')::text AS history_relation;
ROLLBACK;
