-- READ ONLY. Run FIRST as database owner in Supabase SQL Editor; save ALL result sets and notices.
-- STOP on missing tables, existing 004 objects/history, unexpected grants/roles, or FORCE RLS.
-- Expected knowledge counts: 8 / 40 / 303. Hashes must match the separate postflight.
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
WITH expected(name) AS (VALUES ('profiles'),('subjects'),('subject_info'),('ai_chat_sessions'),('ai_messages'),('conversations'),('direct_messages'),('categories'),('knowledge_entries'),('keywords'))
SELECT 'PRE01_TABLE_BASELINE' AS check_id,name,CASE WHEN to_regclass('public.'||name) IS NULL THEN 'BLOCK: missing' ELSE 'PASS' END AS result FROM expected ORDER BY name;
SELECT 'PRE02_KNOWLEDGE' AS check_id,name,records,expected,
 CASE WHEN records=expected THEN 'PASS' ELSE 'REVIEW' END AS count_result,content_hash
FROM (
 SELECT 'categories' AS name,count(*) AS records,8 AS expected,md5(string_agg(to_jsonb(t)::text,'|' ORDER BY category_id)) AS content_hash FROM public.categories t
 UNION ALL SELECT 'knowledge_entries',count(*),40,md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id)) FROM public.knowledge_entries t
 UNION ALL SELECT 'keywords',count(*),303,md5(string_agg(to_jsonb(t)::text,'|' ORDER BY keyword_id)) FROM public.keywords t
) counts ORDER BY name;
SELECT 'PRE03_ORPHANS' AS check_id,'profiles_auth' AS relationship,count(*) AS orphan_records FROM public.profiles p LEFT JOIN auth.users a ON p.id=a.id WHERE a.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'subjects_teacher' AS relationship,count(*) AS orphan_records FROM public.subjects s LEFT JOIN public.profiles p ON s.teacher_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'info_subject' AS relationship,count(*) AS orphan_records FROM public.subject_info i LEFT JOIN public.subjects s ON i.subject_id=s.id WHERE s.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'sessions_student' AS relationship,count(*) AS orphan_records FROM public.ai_chat_sessions s LEFT JOIN public.profiles p ON s.student_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'sessions_subject' AS relationship,count(*) AS orphan_records FROM public.ai_chat_sessions c LEFT JOIN public.subjects s ON c.subject_id=s.id WHERE s.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'ai_session' AS relationship,count(*) AS orphan_records FROM public.ai_messages m LEFT JOIN public.ai_chat_sessions s ON m.session_id=s.id WHERE s.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'conversation_student' AS relationship,count(*) AS orphan_records FROM public.conversations c LEFT JOIN public.profiles p ON c.student_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'conversation_teacher' AS relationship,count(*) AS orphan_records FROM public.conversations c LEFT JOIN public.profiles p ON c.teacher_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'conversation_subject' AS relationship,count(*) AS orphan_records FROM public.conversations c LEFT JOIN public.subjects s ON c.subject_id=s.id WHERE c.subject_id IS NOT NULL AND s.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'dm_conversation' AS relationship,count(*) AS orphan_records FROM public.direct_messages m LEFT JOIN public.conversations c ON m.conversation_id=c.id WHERE c.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'dm_sender' AS relationship,count(*) AS orphan_records FROM public.direct_messages m LEFT JOIN public.profiles p ON m.sender_id=p.id WHERE p.id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'entry_category' AS relationship,count(*) AS orphan_records FROM public.knowledge_entries e LEFT JOIN public.categories c ON e.category_id=c.category_id WHERE c.category_id IS NULL
UNION ALL SELECT 'PRE03_ORPHANS' AS check_id,'keyword_entry' AS relationship,count(*) AS orphan_records FROM public.keywords k LEFT JOIN public.knowledge_entries e ON k.entry_id=e.entry_id WHERE e.entry_id IS NULL;
SELECT 'PRE04_ROLES' AS check_id,role,count(*) FROM public.profiles GROUP BY role ORDER BY role;
-- IDs are intentionally shown for manual approval review; no emails or names.
SELECT 'PRE04_TEACHER_REVIEW' AS check_id,id,role FROM public.profiles WHERE role IS DISTINCT FROM 'student' ORDER BY id;
SELECT 'PRE04_RELATIONSHIPS' AS check_id,'subject_teacher_role' AS relationship,count(*) AS invalid_records FROM public.subjects s JOIN public.profiles p ON p.id=s.teacher_id WHERE p.role IS DISTINCT FROM 'teacher'
UNION ALL SELECT 'PRE04_RELATIONSHIPS','session_student_role',count(*) FROM public.ai_chat_sessions s JOIN public.profiles p ON p.id=s.student_id WHERE p.role IS DISTINCT FROM 'student'
UNION ALL SELECT 'PRE04_RELATIONSHIPS','conversation_roles_or_subject',count(*) FROM public.conversations c JOIN public.profiles s ON s.id=c.student_id JOIN public.profiles t ON t.id=c.teacher_id LEFT JOIN public.subjects sub ON sub.id=c.subject_id WHERE s.role IS DISTINCT FROM 'student' OR t.role IS DISTINCT FROM 'teacher' OR c.student_id=c.teacher_id OR (c.subject_id IS NOT NULL AND sub.teacher_id IS DISTINCT FROM c.teacher_id);
SELECT 'PRE05_POLICIES' AS check_id,tablename,policyname,permissive,roles,cmd,qual,with_check FROM pg_policies WHERE schemaname='public' ORDER BY tablename,policyname;
SELECT 'PRE06_TABLE_ACL' AS check_id,c.relname,CASE WHEN a.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(a.grantee) END AS grantee,a.privilege_type,a.is_grantable
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl,acldefault('r',c.relowner))) a WHERE n.nspname='public' AND c.relkind IN ('r','p') ORDER BY c.relname,grantee,a.privilege_type;
SELECT 'PRE06_COLUMN_ACL' AS check_id,c.relname,col.attname,CASE WHEN a.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(a.grantee) END AS grantee,a.privilege_type,a.is_grantable
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_attribute col ON col.attrelid=c.oid AND col.attnum>0 AND NOT col.attisdropped CROSS JOIN LATERAL aclexplode(col.attacl) a WHERE n.nspname='public' ORDER BY c.relname,col.attname,grantee,a.privilege_type;
SELECT 'PRE07_FUNCTIONS' AS check_id,p.oid::regprocedure::text AS function,pg_get_userbyid(p.proowner) AS owner,p.prosecdef AS security_definer,p.proconfig,md5(p.prosrc) AS body_hash,
 has_function_privilege('anon',p.oid,'EXECUTE') AS anon_exec,has_function_privilege('authenticated',p.oid,'EXECUTE') AS auth_exec,has_function_privilege('service_role',p.oid,'EXECUTE') AS service_exec
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND (p.prosecdef OR p.proname IN ('current_app_role','can_view_profile','claim_ai_request','finish_ai_request','handle_new_user','touch_conversation')) ORDER BY function;
SELECT 'PRE07_ROLE_INHERITANCE' AS check_id,member.rolname AS member,parent.rolname AS inherited_role FROM pg_auth_members m JOIN pg_roles member ON member.oid=m.member JOIN pg_roles parent ON parent.oid=m.roleid WHERE member.rolname IN ('anon','authenticated','service_role') ORDER BY member,parent.rolname;
SELECT 'PRE08_TRIGGERS' AS check_id,n.nspname,c.relname,t.tgname,t.tgenabled,pg_get_triggerdef(t.oid) AS definition FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE NOT t.tgisinternal AND n.nspname IN ('public','auth') ORDER BY n.nspname,c.relname,t.tgname;
SELECT 'PRE08_FOREIGN_KEYS' AS check_id,conrelid::regclass::text AS table_name,conname,convalidated,pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE contype='f' AND connamespace='public'::regnamespace ORDER BY table_name,conname;
SELECT 'PRE10_REALTIME' AS check_id,schemaname,tablename FROM pg_publication_tables WHERE pubname='supabase_realtime' ORDER BY schemaname,tablename;
SELECT 'PRE12_EXECUTOR' AS check_id,current_user,rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user;
SELECT 'PRE12_OWNERS_RLS' AS check_id,c.relname,pg_get_userbyid(c.relowner) AS owner,c.relrowsecurity,c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p') ORDER BY c.relname;
WITH conflicts AS (
 SELECT name,to_regclass('public.'||name) IS NOT NULL AS present FROM (VALUES ('ai_chat_requests'),('ai_usage_events'),('ai_requests_usage'),('ai_usage_budget'),('ai_chat_requests_pkey')) names(name)
 UNION ALL SELECT p.oid::regprocedure::text,true FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname IN ('current_app_role','can_view_profile','claim_ai_request','finish_ai_request','touch_conversation')
 UNION ALL SELECT 'direct_messages.dm_touch',true FROM pg_trigger WHERE tgrelid='public.direct_messages'::regclass AND tgname='dm_touch'
) SELECT 'PRE09_004_CONFLICTS' AS check_id,name,present,CASE WHEN present THEN 'BLOCK: 004 object already exists' ELSE 'PASS' END AS result FROM conflicts ORDER BY name;
DO $$ DECLARE versions text; BEGIN
 IF to_regclass('supabase_migrations.schema_migrations') IS NULL THEN
  RAISE NOTICE 'PRE11_MIGRATION_HISTORY: no CLI history table; confirm manual application of 001–003';
 ELSE
  EXECUTE $q$SELECT string_agg(version::text,', ' ORDER BY version) FROM supabase_migrations.schema_migrations$q$ INTO versions;
  RAISE NOTICE 'PRE11_MIGRATION_HISTORY versions: %',COALESCE(versions,'(empty)');
  EXECUTE $q$SELECT string_agg(version::text,', ') FROM supabase_migrations.schema_migrations WHERE version::text='004' OR to_jsonb(schema_migrations)->>'name' IN ('phase1_security','004_phase1_security')$q$ INTO versions;
  IF versions IS NOT NULL THEN RAISE NOTICE 'PRE11_BLOCK: 004 already recorded: %',versions; END IF;
 END IF;
END $$;
SELECT 'PRE13_SIGNUP_TRIGGER' AS check_id,CASE WHEN EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='auth.users'::regclass AND tgname='on_auth_user_created' AND tgfoid=to_regprocedure('public.handle_new_user()') AND NOT tgisinternal AND tgenabled IN ('O','A') AND (tgtype & 1)=1 AND (tgtype & 4)=4 AND (tgtype & 2)=0) THEN 'PASS' ELSE 'BLOCK: signup trigger missing or incompatible' END AS result;
SELECT 'PRE19_API_ROLE_FLAGS' AS check_id,rolname,CASE WHEN rolsuper OR rolbypassrls THEN 'FAIL: API role bypasses RLS' ELSE 'PASS' END AS result FROM pg_roles WHERE rolname IN ('anon','authenticated');
COMMIT;
