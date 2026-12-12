-- READ ONLY: known 12-table deployment; execute as owner with writers stopped.
-- One consolidated result set. Save ALL rows privately, redact credentials if found
-- in deployed function source before sharing. No raw profile/message text is selected.
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL search_path=pg_catalog,public;
SET LOCAL timezone='UTC';
SET LOCAL datestyle='ISO, YMD';
WITH inspection AS (
SELECT '00_CONTEXT'::text AS section,'database'::text AS object,'INFO'::text AS status,jsonb_build_object('database',current_database(),'user',current_user,'server_version',current_setting('server_version'),'captured_at',transaction_timestamp(),'warning','Share function definitions only after checking for credentials; no raw user/message content is selected') AS details 
UNION ALL
SELECT '01_TABLES'::text AS section,c.relname::text AS object,CASE WHEN c.relforcerowsecurity THEN 'BLOCK' ELSE 'REVIEW' END::text AS status,jsonb_build_object('kind',c.relkind,'owner',pg_get_userbyid(c.relowner),'rls',c.relrowsecurity,'force_rls',c.relforcerowsecurity) AS details FROM pg_class c WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events')
UNION ALL
SELECT '02_COLUMNS'::text AS section,c.relname||'.'||a.attname::text AS object,'REVIEW'::text AS status,jsonb_build_object('position',a.attnum,'type',format_type(a.atttypid,a.atttypmod),'not_null',a.attnotnull,'identity',a.attidentity,'generated',a.attgenerated,'default',pg_get_expr(d.adbin,d.adrelid)) AS details FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped LEFT JOIN pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events')
UNION ALL
SELECT '03_FUNCTIONS'::text AS section,p.oid::regprocedure::text::text AS object,'REVIEW'::text AS status,jsonb_build_object('owner',pg_get_userbyid(p.proowner),'definition',pg_get_functiondef(p.oid),'definition_hash',md5(pg_get_functiondef(p.oid)),'body_hash',md5(p.prosrc),'args',pg_get_function_identity_arguments(p.oid),'result',pg_get_function_result(p.oid),'security_definer',p.prosecdef,'config',p.proconfig,'anon_execute',has_function_privilege('anon',p.oid,'EXECUTE'),'auth_execute',has_function_privilege('authenticated',p.oid,'EXECUTE'),'service_execute',has_function_privilege('service_role',p.oid,'EXECUTE')) AS details FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname IN ('current_app_role','can_view_profile','handle_new_user','touch_conversation','claim_ai_request','finish_ai_request')
UNION ALL
SELECT '03_OTHER_ROUTINES'::text,p.oid::regprocedure::text,CASE WHEN p.prosecdef THEN 'BLOCK' ELSE 'REVIEW' END,jsonb_build_object('owner',pg_get_userbyid(p.proowner),'kind',p.prokind,'args',pg_get_function_identity_arguments(p.oid),'result',pg_get_function_result(p.oid),'security_definer',p.prosecdef,'config',p.proconfig,'body_hash',md5(p.prosrc),'definition_note','Additional routine: inspect source privately before allowlisting; source intentionally not exported','anon_execute',has_function_privilege('anon',p.oid,'EXECUTE'),'auth_execute',has_function_privilege('authenticated',p.oid,'EXECUTE'),'service_execute',has_function_privilege('service_role',p.oid,'EXECUTE')) FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname NOT IN ('current_app_role','can_view_profile','handle_new_user','touch_conversation','claim_ai_request','finish_ai_request')
UNION ALL
SELECT '04_TABLE_ACL'::text AS section,c.relname||':'||CASE WHEN x.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(x.grantee) END::text AS object,'REVIEW'::text AS status,jsonb_build_object('privilege',x.privilege_type,'grantable',x.is_grantable,'grantor',pg_get_userbyid(x.grantor)) AS details FROM pg_class c CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl,acldefault('r',c.relowner))) x WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events')
UNION ALL
SELECT '05_COLUMN_ACL'::text AS section,c.relname||'.'||a.attname||':'||CASE WHEN x.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(x.grantee) END::text AS object,'REVIEW'::text AS status,jsonb_build_object('privilege',x.privilege_type,'grantable',x.is_grantable,'grantor',pg_get_userbyid(x.grantor)) AS details FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped CROSS JOIN LATERAL aclexplode(a.attacl) x WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events')
UNION ALL
SELECT '06_FUNCTION_ACL'::text AS section,p.oid::regprocedure::text||':'||CASE WHEN x.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(x.grantee) END::text AS object,'REVIEW'::text AS status,jsonb_build_object('privilege',x.privilege_type,'grantable',x.is_grantable) AS details FROM pg_proc p CROSS JOIN LATERAL aclexplode(COALESCE(p.proacl,acldefault('f',p.proowner))) x WHERE p.pronamespace='public'::regnamespace AND p.proname IN ('current_app_role','can_view_profile','handle_new_user','touch_conversation','claim_ai_request','finish_ai_request')
UNION ALL
SELECT '07_POLICIES'::text AS section,tablename||'.'||policyname::text AS object,'REVIEW'::text AS status,to_jsonb(p) AS details FROM pg_policies p WHERE schemaname='public' AND tablename IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events')
UNION ALL
SELECT '08_CONSTRAINTS'::text AS section,conrelid::regclass::text||'.'||conname::text AS object,CASE WHEN convalidated THEN 'REVIEW' ELSE 'BLOCK' END::text AS status,jsonb_build_object('type',contype,'definition',pg_get_constraintdef(oid),'validated',convalidated,'delete_action',confdeltype,'update_action',confupdtype,'deferrable',condeferrable) AS details FROM pg_constraint WHERE conrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace AND relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events'))
UNION ALL
SELECT '09_INDEXES'::text AS section,i.tablename||'.'||i.indexname::text AS object,CASE WHEN x.indisvalid AND x.indisready THEN 'REVIEW' ELSE 'BLOCK' END::text AS status,jsonb_build_object('definition',i.indexdef,'valid',x.indisvalid,'ready',x.indisready,'owner',pg_get_userbyid(c.relowner)) AS details FROM pg_indexes i JOIN pg_class c ON c.oid=to_regclass(quote_ident(i.schemaname)||'.'||quote_ident(i.indexname)) JOIN pg_index x ON x.indexrelid=c.oid WHERE i.schemaname='public' AND i.tablename IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events')
UNION ALL
SELECT '10_TRIGGERS'::text AS section,t.tgrelid::regclass::text||'.'||t.tgname::text AS object,'REVIEW'::text AS status,jsonb_build_object('definition',pg_get_triggerdef(t.oid),'enabled',t.tgenabled,'function_owner',pg_get_userbyid(p.proowner)) AS details FROM pg_trigger t JOIN pg_proc p ON p.oid=t.tgfoid WHERE NOT t.tgisinternal AND (t.tgrelid='auth.users'::regclass OR t.tgrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace AND relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events')))
UNION ALL
SELECT '11_HISTORY'::text AS section,'supabase_migrations.schema_migrations'::text AS object,'REVIEW'::text AS status,jsonb_build_object('exists',to_regclass('supabase_migrations.schema_migrations') IS NOT NULL,'versions_xml',CASE WHEN to_regclass('supabase_migrations.schema_migrations') IS NOT NULL THEN query_to_xml('SELECT version,to_jsonb(m)->>''name'' AS name FROM supabase_migrations.schema_migrations m ORDER BY version',true,false,'')::text ELSE NULL END) AS details 
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'profiles'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.profiles t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'subjects'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.subjects t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'subject_info'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.subject_info t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'ai_chat_sessions'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.ai_chat_sessions t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'ai_messages'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.ai_messages t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'conversations'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.conversations t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'direct_messages'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.direct_messages t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'categories'::text AS object,CASE WHEN count(*)=8 AND md5(string_agg(to_jsonb(t)::text,'|' ORDER BY category_id))='703e6715e1a16797c4e697e318824921' THEN 'PASS' ELSE 'BLOCK' END::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(to_jsonb(t)::text,'|' ORDER BY category_id)), 'expected_records',8,'expected_hash','703e6715e1a16797c4e697e318824921') AS details FROM public.categories t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'knowledge_entries'::text AS object,CASE WHEN count(*)=40 AND md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id))='c9b475c59a09792a2d817252682aa781' THEN 'PASS' ELSE 'BLOCK' END::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id)), 'expected_records',40,'expected_hash','c9b475c59a09792a2d817252682aa781') AS details FROM public.knowledge_entries t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'keywords'::text AS object,CASE WHEN count(*)=303 AND md5(string_agg(to_jsonb(t)::text,'|' ORDER BY keyword_id))='6afe565a9ea425b195280bde28b4a308' THEN 'PASS' ELSE 'BLOCK' END::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(to_jsonb(t)::text,'|' ORDER BY keyword_id)), 'expected_records',303,'expected_hash','6afe565a9ea425b195280bde28b4a308') AS details FROM public.keywords t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'ai_chat_requests'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.ai_chat_requests t
UNION ALL
SELECT '12_DATA_BASELINE'::text AS section,'ai_usage_events'::text AS object,'SAVE_FOR_COMPARISON'::text AS status,jsonb_build_object('records',count(*),'content_hash',md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text)))) AS details FROM public.ai_usage_events t
UNION ALL
SELECT '13_REQUEST_STATE'::text AS section,'ai_chat_requests'::text AS object,'REVIEW'::text AS status,jsonb_build_object('status',status,'records',count(*),'oldest',min(created_at),'newest',max(created_at),'expired_pending',count(*) FILTER(WHERE status='pending' AND started_at<=transaction_timestamp()-interval '90 seconds')) AS details FROM public.ai_chat_requests GROUP BY status
UNION ALL
SELECT '14_INTEGRITY'::text AS section,'request_owner_session'::text AS object,CASE WHEN count(*)=0 THEN 'PASS' ELSE 'BLOCK' END::text AS status,jsonb_build_object('invalid_records',count(*)) AS details FROM public.ai_chat_requests r LEFT JOIN public.profiles p ON p.id=r.student_id LEFT JOIN public.ai_chat_sessions s ON s.id=r.session_id WHERE p.id IS NULL OR s.id IS NULL OR r.student_id IS DISTINCT FROM s.student_id OR r.message IS NULL OR length(r.message) NOT BETWEEN 1 AND 4000 OR r.message !~ '[^[:space:]]'
UNION ALL
SELECT '14_INTEGRITY'::text AS section,'usage_owner'::text AS object,CASE WHEN count(*)=0 THEN 'PASS' ELSE 'BLOCK' END::text AS status,jsonb_build_object('orphan_records',count(*)) AS details FROM public.ai_usage_events e LEFT JOIN public.profiles p ON p.id=e.student_id WHERE p.id IS NULL
UNION ALL
SELECT '14_INTEGRITY'::text AS section,'knowledge_relationships'::text AS object,CASE WHEN count(*)=0 THEN 'PASS' ELSE 'BLOCK' END::text AS status,jsonb_build_object('orphan_records',count(*)) AS details FROM (SELECT k.entry_id FROM keywords k LEFT JOIN knowledge_entries e USING(entry_id) WHERE e.entry_id IS NULL UNION ALL SELECT e.entry_id FROM knowledge_entries e LEFT JOIN categories c USING(category_id) WHERE c.category_id IS NULL) orphans
UNION ALL
SELECT '15_ROLES'::text AS section,rolname::text AS object,CASE WHEN rolname IN ('anon','authenticated') AND (rolsuper OR rolbypassrls) THEN 'BLOCK' ELSE 'REVIEW' END::text AS status,jsonb_build_object('superuser',rolsuper,'bypass_rls',rolbypassrls) AS details FROM pg_roles WHERE rolname IN ('anon','authenticated','service_role',current_user)
UNION ALL
SELECT '15_MEMBERSHIPS'::text AS section,member.rolname||':'||parent.rolname::text AS object,'REVIEW'::text AS status,jsonb_build_object('member',member.rolname,'parent',parent.rolname) AS details FROM pg_auth_members m JOIN pg_roles member ON member.oid=m.member JOIN pg_roles parent ON parent.oid=m.roleid WHERE member.rolname IN ('anon','authenticated','service_role')
UNION ALL
SELECT '16_EXISTING_ROLES'::text AS section,COALESCE(role,'(null)')::text AS object,'REVIEW'::text AS status,jsonb_build_object('records',count(*)) AS details FROM profiles GROUP BY role
UNION ALL
SELECT '17_REALTIME'::text AS section,schemaname||'.'||tablename::text AS object,'INFO'::text AS status,jsonb_build_object('publication',pubname) AS details FROM pg_publication_tables WHERE pubname='supabase_realtime'

UNION ALL
SELECT '25_DEFAULT_ACLS',pg_get_userbyid(d.defaclrole)||':'||COALESCE(n.nspname,'(global)')||':'||d.defaclobjtype::text,'REVIEW',jsonb_build_object('owner',pg_get_userbyid(d.defaclrole),'schema',n.nspname,'object_type',d.defaclobjtype,'grantee',CASE WHEN x.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(x.grantee) END,'privilege',x.privilege_type,'grantable',x.is_grantable)
FROM pg_default_acl d LEFT JOIN pg_namespace n ON n.oid=d.defaclnamespace CROSS JOIN LATERAL aclexplode(d.defaclacl) x WHERE d.defaclnamespace=0 OR n.nspname='public'
UNION ALL
SELECT '26_DANGEROUS_TABLE_PRIVILEGES',c.relname||':'||r.role||':'||p.privilege,
 CASE WHEN has_table_privilege(r.role,c.oid,p.privilege) THEN 'REVIEW' ELSE 'PASS' END,
 jsonb_build_object('role',r.role,'privilege',p.privilege,'allowed',has_table_privilege(r.role,c.oid,p.privilege))
FROM pg_class c CROSS JOIN (VALUES ('anon'),('authenticated')) r(role) CROSS JOIN (VALUES ('TRUNCATE'),('MAINTAIN')) p(privilege)
WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events','categories','knowledge_entries','keywords')

UNION ALL
SELECT '27_GLOBAL_MAINTENANCE_ROLE',r.role,CASE WHEN pg_has_role(r.role,'pg_maintain','USAGE') THEN 'BLOCK' ELSE 'PASS' END,
 jsonb_build_object('inherits_pg_maintain',pg_has_role(r.role,'pg_maintain','USAGE')) FROM (VALUES ('anon'),('authenticated'),('service_role')) r(role)
) SELECT section,object,status,details,CASE WHEN EXISTS(SELECT 1 FROM pg_proc WHERE oid=to_regprocedure('public.claim_ai_request(uuid,uuid,text,uuid)') AND position('IS DISTINCT FROM ''student''' IN prosrc)>0) THEN 'YES' ELSE 'NO' END AS fail_closed_check,
 CASE WHEN EXISTS(SELECT 1 FROM pg_proc WHERE oid=to_regprocedure('public.claim_ai_request(uuid,uuid,text,uuid)') AND position('''ai-request:''||p_request::text' IN prosrc)>0) THEN 'YES' ELSE 'NO' END AS request_lock_check,
 CASE WHEN EXISTS(SELECT 1 FROM pg_proc WHERE oid=to_regprocedure('public.claim_ai_request(uuid,uuid,text,uuid)') AND position('ON CONFLICT(request_id) DO NOTHING' IN prosrc)>0 AND prosrc !~* 'ON CONFLICT[^;]*DO UPDATE') THEN 'YES' ELSE 'NO' END AS safe_conflict_check FROM inspection ORDER BY section,object,details::text;
COMMIT;
