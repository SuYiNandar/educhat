-- READ ONLY. Run ONLY AFTER successful COMMIT of 004. Save ALL results.
-- Compare POST02 hashes with PRE02 from the same maintenance window.
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT 'POST02_KNOWLEDGE' AS check_id,name,records,expected,
 CASE WHEN records=expected THEN 'PASS' ELSE 'REVIEW' END AS count_result,content_hash
FROM (
 SELECT 'categories' AS name,count(*) AS records,8 AS expected,md5(string_agg(to_jsonb(t)::text,'|' ORDER BY category_id)) AS content_hash FROM public.categories t
 UNION ALL SELECT 'knowledge_entries',count(*),40,md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id)) FROM public.knowledge_entries t
 UNION ALL SELECT 'keywords',count(*),303,md5(string_agg(to_jsonb(t)::text,'|' ORDER BY keyword_id)) FROM public.keywords t
) counts ORDER BY name;
SELECT 'POST03_ORPHANS' AS check_id,'profiles_auth' AS relationship,count(*) AS orphan_records FROM public.profiles p LEFT JOIN auth.users a ON p.id=a.id WHERE a.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'subjects_teacher' AS relationship,count(*) AS orphan_records FROM public.subjects s LEFT JOIN public.profiles p ON s.teacher_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'info_subject' AS relationship,count(*) AS orphan_records FROM public.subject_info i LEFT JOIN public.subjects s ON i.subject_id=s.id WHERE s.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'sessions_student' AS relationship,count(*) AS orphan_records FROM public.ai_chat_sessions s LEFT JOIN public.profiles p ON s.student_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'sessions_subject' AS relationship,count(*) AS orphan_records FROM public.ai_chat_sessions c LEFT JOIN public.subjects s ON c.subject_id=s.id WHERE s.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'ai_session' AS relationship,count(*) AS orphan_records FROM public.ai_messages m LEFT JOIN public.ai_chat_sessions s ON m.session_id=s.id WHERE s.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'conversation_student' AS relationship,count(*) AS orphan_records FROM public.conversations c LEFT JOIN public.profiles p ON c.student_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'conversation_teacher' AS relationship,count(*) AS orphan_records FROM public.conversations c LEFT JOIN public.profiles p ON c.teacher_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'conversation_subject' AS relationship,count(*) AS orphan_records FROM public.conversations c LEFT JOIN public.subjects s ON c.subject_id=s.id WHERE c.subject_id IS NOT NULL AND s.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'dm_conversation' AS relationship,count(*) AS orphan_records FROM public.direct_messages m LEFT JOIN public.conversations c ON m.conversation_id=c.id WHERE c.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'dm_sender' AS relationship,count(*) AS orphan_records FROM public.direct_messages m LEFT JOIN public.profiles p ON m.sender_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'entry_category' AS relationship,count(*) AS orphan_records FROM public.knowledge_entries e LEFT JOIN public.categories c ON e.category_id=c.category_id WHERE c.category_id IS NULL
UNION ALL SELECT 'POST03_ORPHANS' AS check_id,'keyword_entry' AS relationship,count(*) AS orphan_records FROM public.keywords k LEFT JOIN public.knowledge_entries e ON k.entry_id=e.entry_id WHERE e.entry_id IS NULL;
SELECT 'POST04_ROLES' AS check_id,role,count(*) FROM public.profiles GROUP BY role ORDER BY role;
-- IDs are intentionally shown for manual approval review; no emails or names.
SELECT 'POST04_TEACHER_REVIEW' AS check_id,id,role FROM public.profiles WHERE role IS DISTINCT FROM 'student' ORDER BY id;
SELECT 'POST04_RELATIONSHIPS' AS check_id,'subject_teacher_role' AS relationship,count(*) AS invalid_records FROM public.subjects s JOIN public.profiles p ON p.id=s.teacher_id WHERE p.role IS DISTINCT FROM 'teacher'
UNION ALL SELECT 'POST04_RELATIONSHIPS','session_student_role',count(*) FROM public.ai_chat_sessions s JOIN public.profiles p ON p.id=s.student_id WHERE p.role IS DISTINCT FROM 'student'
UNION ALL SELECT 'POST04_RELATIONSHIPS','conversation_roles_or_subject',count(*) FROM public.conversations c JOIN public.profiles s ON s.id=c.student_id JOIN public.profiles t ON t.id=c.teacher_id LEFT JOIN public.subjects sub ON sub.id=c.subject_id WHERE s.role IS DISTINCT FROM 'student' OR t.role IS DISTINCT FROM 'teacher' OR c.student_id=c.teacher_id OR (c.subject_id IS NOT NULL AND sub.teacher_id IS DISTINCT FROM c.teacher_id);
SELECT 'POST05_POLICIES' AS check_id,tablename,policyname,permissive,roles,cmd,qual,with_check FROM pg_policies WHERE schemaname='public' ORDER BY tablename,policyname;
SELECT 'POST06_TABLE_ACL' AS check_id,c.relname,CASE WHEN a.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(a.grantee) END AS grantee,a.privilege_type,a.is_grantable
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl,acldefault('r',c.relowner))) a WHERE n.nspname='public' AND c.relkind IN ('r','p') ORDER BY c.relname,grantee,a.privilege_type;
SELECT 'POST06_COLUMN_ACL' AS check_id,c.relname,col.attname,CASE WHEN a.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(a.grantee) END AS grantee,a.privilege_type,a.is_grantable
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_attribute col ON col.attrelid=c.oid AND col.attnum>0 AND NOT col.attisdropped CROSS JOIN LATERAL aclexplode(col.attacl) a WHERE n.nspname='public' ORDER BY c.relname,col.attname,grantee,a.privilege_type;
SELECT 'POST07_FUNCTIONS' AS check_id,p.oid::regprocedure::text AS function,pg_get_userbyid(p.proowner) AS owner,p.prosecdef AS security_definer,p.proconfig,md5(p.prosrc) AS body_hash,
 has_function_privilege('anon',p.oid,'EXECUTE') AS anon_exec,has_function_privilege('authenticated',p.oid,'EXECUTE') AS auth_exec,has_function_privilege('service_role',p.oid,'EXECUTE') AS service_exec
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND (p.prosecdef OR p.proname IN ('current_app_role','can_view_profile','claim_ai_request','finish_ai_request','handle_new_user','touch_conversation')) ORDER BY function;
SELECT 'POST07_ROLE_INHERITANCE' AS check_id,member.rolname AS member,parent.rolname AS inherited_role FROM pg_auth_members m JOIN pg_roles member ON member.oid=m.member JOIN pg_roles parent ON parent.oid=m.roleid WHERE member.rolname IN ('anon','authenticated','service_role') ORDER BY member,parent.rolname;
SELECT 'POST08_TRIGGERS' AS check_id,n.nspname,c.relname,t.tgname,t.tgenabled,pg_get_triggerdef(t.oid) AS definition FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE NOT t.tgisinternal AND n.nspname IN ('public','auth') ORDER BY n.nspname,c.relname,t.tgname;
SELECT 'POST08_FOREIGN_KEYS' AS check_id,conrelid::regclass::text AS table_name,conname,convalidated,pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE contype='f' AND connamespace='public'::regnamespace ORDER BY table_name,conname;
SELECT 'POST10_REALTIME' AS check_id,schemaname,tablename FROM pg_publication_tables WHERE pubname='supabase_realtime' ORDER BY schemaname,tablename;
SELECT 'POST12_EXECUTOR' AS check_id,current_user,rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user;
SELECT 'POST12_OWNERS_RLS' AS check_id,c.relname,pg_get_userbyid(c.relowner) AS owner,c.relrowsecurity,c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p') ORDER BY c.relname;
WITH expected(table_name,policy_name) AS (VALUES ('profiles','profile_read'),('profiles','profile_edit'),('subjects','subject_read'),('subjects','subject_create'),('subjects','subject_edit'),('subjects','subject_delete'),('subject_info','info_read'),('subject_info','info_write'),('ai_chat_sessions','session_read'),('ai_chat_sessions','session_create'),('ai_chat_sessions','session_delete'),('ai_messages','ai_read'),('conversations','conversation_read'),('conversations','conversation_create'),('direct_messages','dm_read'),('direct_messages','dm_create'),('direct_messages','dm_read_status')), actual AS (
 SELECT tablename::text AS table_name,policyname::text AS policy_name,roles FROM pg_policies WHERE schemaname='public' AND tablename IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events'))
SELECT 'POST13_POLICY_SET' AS check_id,COALESCE(e.table_name,a.table_name) AS table_name,COALESCE(e.policy_name,a.policy_name) AS policy_name,
 CASE WHEN e.policy_name IS NULL THEN 'FAIL: unexpected policy' WHEN a.policy_name IS NULL THEN 'FAIL: missing policy' WHEN a.roles::text<>'{authenticated}' THEN 'FAIL: wrong roles' ELSE 'PASS' END AS result
 FROM expected e FULL JOIN actual a USING(table_name,policy_name) ORDER BY table_name,policy_name;
WITH expected(signature,auth_exec,service_exec) AS (VALUES
 ('current_app_role()',true,false),('can_view_profile(uuid)',true,false),('claim_ai_request(uuid,uuid,text,uuid)',true,false),('finish_ai_request(uuid,uuid,text,boolean)',false,true),('handle_new_user()',false,false),('touch_conversation()',false,false))
SELECT 'POST14_FUNCTION_SECURITY' AS check_id,e.signature,
 CASE WHEN p.oid IS NULL THEN 'FAIL: missing function' WHEN pg_has_role('anon',p.proowner,'USAGE') OR pg_has_role('authenticated',p.proowner,'USAGE') THEN 'FAIL: untrusted definer owner' WHEN NOT p.prosecdef OR NOT (COALESCE(p.proconfig,ARRAY[]::text[]) @> ARRAY['search_path=""']) THEN 'FAIL: unsafe definer config'
 WHEN has_function_privilege('anon',p.oid,'EXECUTE') OR has_function_privilege('authenticated',p.oid,'EXECUTE')<>e.auth_exec OR has_function_privilege('service_role',p.oid,'EXECUTE')<>e.service_exec THEN 'FAIL: execution ACL'
 ELSE 'PASS' END AS result
 FROM expected e LEFT JOIN pg_proc p ON p.oid=to_regprocedure('public.'||e.signature) ORDER BY e.signature;
WITH columns AS (
 SELECT c.relname,col.attname,col.attrelid,col.attnum FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_attribute col ON col.attrelid=c.oid AND col.attnum>0 AND NOT col.attisdropped
 WHERE n.nspname='public' AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events')
), matrix AS (
 SELECT c.*,r.role,p.privilege,
 CASE WHEN r.role='anon' THEN false
 WHEN r.role='service_role' THEN (c.relname='ai_chat_requests' AND ((p.privilege='SELECT' AND c.attname IN ('request_id','attempt_id','status')) OR (p.privilege='UPDATE' AND c.attname='status')))
 WHEN c.relname='profiles' THEN ((p.privilege='SELECT' AND c.attname IN ('id','full_name','role','avatar_url','created_at','updated_at')) OR (p.privilege='UPDATE' AND c.attname IN ('full_name','avatar_url')))
 WHEN c.relname IN ('ai_chat_requests','ai_usage_events') THEN false
 WHEN p.privilege='SELECT' THEN true
 WHEN c.relname IN ('subjects','subject_info') THEN true
 WHEN c.relname='ai_chat_sessions' THEN p.privilege='INSERT' AND c.attname IN ('id','student_id','subject_id','title')
 WHEN c.relname='conversations' THEN p.privilege='INSERT' AND c.attname IN ('id','student_id','teacher_id','subject_id')
 WHEN c.relname='direct_messages' THEN ((p.privilege='INSERT' AND c.attname IN ('id','conversation_id','sender_id','content')) OR (p.privilege='UPDATE' AND c.attname='is_read'))
 ELSE false END AS expected
 FROM columns c CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(role) CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE')) p(privilege)
 WHERE r.role<>'service_role' OR c.relname IN ('ai_chat_requests','ai_usage_events')
)
SELECT 'POST15_COLUMN_EFFECTIVE_ACL' AS check_id,role,relname,attname,privilege,expected,has_column_privilege(role,attrelid,attnum,privilege) AS actual,
 CASE WHEN has_column_privilege(role,attrelid,attnum,privilege)=expected THEN 'PASS' ELSE 'FAIL' END AS result FROM matrix ORDER BY role,relname,attname,privilege;
SELECT 'POST16_LEDGER_ORPHANS' AS check_id,'request_owner_or_session' AS relationship,count(*) AS invalid_records FROM public.ai_chat_requests r LEFT JOIN public.profiles p ON p.id=r.student_id LEFT JOIN public.ai_chat_sessions s ON s.id=r.session_id WHERE p.id IS NULL OR s.id IS NULL OR r.student_id IS DISTINCT FROM s.student_id
UNION ALL SELECT 'POST16_LEDGER_ORPHANS','usage_owner',count(*) FROM public.ai_usage_events e LEFT JOIN public.profiles p ON p.id=e.student_id WHERE p.id IS NULL;
-- Effective table-level DELETE/TRUNCATE/REFERENCES/TRIGGER grants must also match.
WITH objects AS (SELECT oid,relname FROM pg_class WHERE relnamespace='public'::regnamespace AND relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events')),
checks AS (SELECT o.*,r.role,p.privilege,(r.role='authenticated' AND p.privilege='DELETE' AND o.relname IN ('subjects','subject_info','ai_chat_sessions')) AS expected
FROM objects o CROSS JOIN (VALUES ('anon'),('authenticated')) r(role) CROSS JOIN (VALUES ('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER')) p(privilege))
SELECT 'POST17_TABLE_EFFECTIVE_ACL' AS check_id,role,relname,privilege,expected,has_table_privilege(role,oid,privilege) AS actual,
 CASE WHEN has_table_privilege(role,oid,privilege)=expected THEN 'PASS' ELSE 'FAIL' END AS result FROM checks ORDER BY role,relname,privilege;
SELECT 'POST18_RLS' AS check_id,relname,CASE WHEN relrowsecurity AND NOT relforcerowsecurity THEN 'PASS' ELSE 'FAIL' END AS result FROM pg_class
WHERE relnamespace='public'::regnamespace AND relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events') ORDER BY relname;
SELECT 'POST19_API_ROLE_FLAGS' AS check_id,rolname,CASE WHEN rolsuper OR rolbypassrls THEN 'FAIL: API role bypasses RLS' ELSE 'PASS' END AS result FROM pg_roles WHERE rolname IN ('anon','authenticated');
SELECT 'POST20_API_TABLE_OWNERSHIP' AS check_id,r.role,c.relname,CASE WHEN pg_has_role(r.role,c.relowner,'USAGE') THEN 'FAIL: API role inherits owner' ELSE 'PASS' END AS result
FROM pg_class c CROSS JOIN (VALUES ('anon'),('authenticated')) r(role) WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events') ORDER BY r.role,c.relname;
COMMIT;
