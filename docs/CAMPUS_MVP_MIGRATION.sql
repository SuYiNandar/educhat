-- PREPARED EXECUTABLE TRANSACTION. NOT AUTHORIZED FOR LIVE EXECUTION YET.
-- Target: student-support-assistant / botfwrnpemrhopjjqcjn.
-- Verify the actual SQL Editor project independently; this comment/GUC is not
-- project-identity authentication. Requires explicit approval of this file hash,
-- fresh owner preflight and compatible application readers before execution.
-- One atomic DO block owns preservation variables; failure aborts all schema work.
-- No knowledge DML, migration005 replay or migration-history stamping.
BEGIN;
SET LOCAL educhat.guided_mvp_review = 'approved-live-botfwrnpemrhopjjqcjn';
DO $review$
DECLARE
 t text; before_rows jsonb := '{}'::jsonb; after_rows jsonb := '{}'::jsonb;
 summary jsonb; projection text; seq_name text; before_seq jsonb := '{}'::jsonb;
 after_seq jsonb := '{}'::jsonb; role_name text; privilege_name text; fn text;
BEGIN
 IF current_setting('educhat.guided_mvp_review',true) IS DISTINCT FROM 'approved-live-botfwrnpemrhopjjqcjn'
 THEN RAISE EXCEPTION 'Live transaction approval context missing'; END IF;
 IF current_user <> 'postgres' OR current_setting('server_version_num')::int / 10000 <> 17
 THEN RAISE EXCEPTION 'Reinspect owner/version'; END IF;
 PERFORM set_config('lock_timeout','5s',true);
 LOCK TABLE public.ai_chat_requests,public.ai_usage_events,public.ai_chat_sessions,
 public.ai_messages,public.profiles,public.subjects,public.subject_info,
 public.conversations,public.direct_messages,public.categories,
 public.knowledge_entries,public.keywords IN ACCESS EXCLUSIVE MODE;
 IF EXISTS(SELECT 1 FROM pg_attribute WHERE attrelid='public.ai_chat_sessions'::regclass
 AND attname IN ('scope','faq_entry_id','faq_language') AND NOT attisdropped)
 OR to_regclass('public.ai_message_sources') IS NOT NULL
 OR to_regprocedure('public.create_campus_ai_session(uuid,uuid,integer,text)') IS NOT NULL
 OR to_regprocedure('public.finish_campus_ai_request(uuid,uuid,text,jsonb,text)') IS NOT NULL
 OR to_regprocedure('public.campus_binding_immutable()') IS NOT NULL
 THEN RAISE EXCEPTION 'Proposal objects already exist: inspect; never blindly rerun'; END IF;
 IF md5(pg_get_functiondef('public.claim_ai_request(uuid,uuid,text,uuid)'::regprocedure))
 <> '2c82cd345f0bfe01d72b2dab09cba874'
 OR md5(pg_get_functiondef('public.finish_ai_request(uuid,uuid,text,boolean)'::regprocedure))
 <> '7bcd528da21fd1471e8800ac18b73cec'
 OR md5(pg_get_functiondef('public.current_app_role()'::regprocedure))
 <> '388f6c32e4d42e825701390ff590e198'
 OR md5(pg_get_functiondef('public.can_view_profile(uuid)'::regprocedure))
 <> 'f0f055d71006820fa7c4e267429d1163'
 THEN RAISE EXCEPTION 'Routine drift: refresh scoped catalog review'; END IF;
 IF EXISTS(SELECT 1 FROM public.ai_chat_requests WHERE status='pending'
 AND started_at>clock_timestamp()-interval '90 seconds')
 THEN RAISE EXCEPTION 'Drain live attempts before maintenance'; END IF;
 IF (SELECT count(*) FROM public.categories)<>8
 OR (SELECT md5(string_agg(to_jsonb(x)::text,'|' ORDER BY category_id)) FROM public.categories x)
 IS DISTINCT FROM '703e6715e1a16797c4e697e318824921'
 OR (SELECT count(*) FROM public.knowledge_entries)<>40
 OR (SELECT md5(string_agg(to_jsonb(x)::text,'|' ORDER BY entry_id)) FROM public.knowledge_entries x)
 IS DISTINCT FROM 'c9b475c59a09792a2d817252682aa781'
 OR (SELECT count(*) FROM public.keywords)<>303
 OR (SELECT md5(string_agg(to_jsonb(x)::text,'|' ORDER BY keyword_id)) FROM public.keywords x)
 IS DISTINCT FROM '6afe565a9ea425b195280bde28b4a308'
 THEN RAISE EXCEPTION 'Original knowledge baseline mismatch'; END IF;
 FOREACH t IN ARRAY ARRAY['profiles','subjects','subject_info','ai_chat_sessions',
 'ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events',
 'categories','knowledge_entries','keywords'] LOOP
  EXECUTE format('SELECT jsonb_build_object(''count'',count(*),''hash'',md5(string_agg(md5(to_jsonb(x)::text),''|'' ORDER BY md5(to_jsonb(x)::text)))) FROM public.%I x',t) INTO summary;
  before_rows := before_rows || jsonb_build_object(t,summary);
 END LOOP;
 FOREACH t IN ARRAY ARRAY['categories','knowledge_entries','keywords'] LOOP
  seq_name := pg_get_serial_sequence('public.'||t,CASE t WHEN 'categories' THEN 'category_id' WHEN 'knowledge_entries' THEN 'entry_id' ELSE 'keyword_id' END);
  IF seq_name IS NULL THEN RAISE EXCEPTION 'Missing knowledge identity'; END IF;
  EXECUTE format('SELECT jsonb_build_object(''last_value'',last_value,''is_called'',is_called) FROM %s',seq_name::regclass) INTO summary;
  before_seq := before_seq || jsonb_build_object(t,summary);
 END LOOP;
 -- Refuse whole-table privileges that would override new-column restrictions.
 FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
  IF has_table_privilege(role_name,'public.ai_chat_sessions','TRUNCATE')
  OR has_table_privilege(role_name,'public.ai_chat_sessions','REFERENCES')
  OR has_table_privilege(role_name,'public.ai_chat_sessions','TRIGGER')
  OR has_table_privilege(role_name,'public.ai_chat_sessions','MAINTAIN')
  OR has_table_privilege(role_name,'public.ai_chat_sessions','INSERT')
  OR has_table_privilege(role_name,'public.ai_chat_sessions','UPDATE')
  THEN RAISE EXCEPTION 'Unexpected session table write grant for %',role_name; END IF;
 END LOOP;

 ALTER TABLE public.ai_chat_sessions ADD COLUMN scope text NOT NULL DEFAULT 'subject',
 ADD COLUMN faq_entry_id integer REFERENCES public.knowledge_entries(entry_id) ON DELETE RESTRICT,
 ADD COLUMN faq_language text;
 ALTER TABLE public.ai_chat_sessions ALTER COLUMN subject_id DROP NOT NULL;
 ALTER TABLE public.ai_chat_sessions ADD CONSTRAINT ai_session_scope_binding CHECK
 ((scope='subject' AND subject_id IS NOT NULL AND faq_entry_id IS NULL AND faq_language IS NULL)
 OR (scope='campus' AND subject_id IS NULL AND faq_entry_id IS NOT NULL
 AND faq_language IS NOT NULL AND faq_language IN ('en','th','mm')));
 REVOKE INSERT(scope,faq_entry_id,faq_language),UPDATE(scope,faq_entry_id,faq_language),
 REFERENCES(scope,faq_entry_id,faq_language) ON public.ai_chat_sessions
 FROM PUBLIC,anon,authenticated,service_role;
 -- Existing subject insert columns, existing RLS, and SELECT/DELETE are retained.
 EXECUTE $ddl$
 CREATE FUNCTION public.campus_binding_immutable() RETURNS trigger
 LANGUAGE plpgsql SET search_path='' AS $body$
 BEGIN
  IF (OLD.scope='campus' OR NEW.scope='campus') AND
  (NEW.scope IS DISTINCT FROM OLD.scope OR NEW.student_id IS DISTINCT FROM OLD.student_id
  OR NEW.subject_id IS DISTINCT FROM OLD.subject_id
  OR NEW.faq_entry_id IS DISTINCT FROM OLD.faq_entry_id
  OR NEW.faq_language IS DISTINCT FROM OLD.faq_language)
  THEN RAISE EXCEPTION 'Campus binding is immutable'; END IF;
  RETURN NEW;
 END $body$ $ddl$;
 REVOKE ALL ON FUNCTION public.campus_binding_immutable() FROM PUBLIC,anon,authenticated,service_role;
 CREATE TRIGGER campus_binding_immutable BEFORE UPDATE ON public.ai_chat_sessions
 FOR EACH ROW EXECUTE FUNCTION public.campus_binding_immutable();

 -- Exactly one selected FAQ source per assistant response; no multi-source engine.
 CREATE TABLE public.ai_message_sources(
 message_id uuid PRIMARY KEY REFERENCES public.ai_messages(id) ON DELETE CASCADE,
 entry_id integer NOT NULL REFERENCES public.knowledge_entries(entry_id) ON DELETE RESTRICT,
 category_id integer NOT NULL REFERENCES public.categories(category_id) ON DELETE RESTRICT,
 title text NOT NULL, category_name text NOT NULL,
 answer_language text NOT NULL CHECK(answer_language IN ('en','th','mm')),
 related_office text, captured_at timestamptz NOT NULL,
 answer_kind text NOT NULL CHECK(answer_kind IN ('grounded','insufficient_information')),
 source_snapshot jsonb NOT NULL CHECK(jsonb_typeof(source_snapshot)='object')
 );
 ALTER TABLE public.ai_message_sources ENABLE ROW LEVEL SECURITY;
 REVOKE ALL ON TABLE public.ai_message_sources FROM PUBLIC,anon,authenticated,service_role;
 REVOKE ALL(message_id,entry_id,category_id,title,category_name,answer_language,
 related_office,captured_at,answer_kind,source_snapshot) ON public.ai_message_sources
 FROM PUBLIC,anon,authenticated,service_role;
 GRANT SELECT(message_id,entry_id,category_id,title,category_name,answer_language,
 related_office,captured_at,answer_kind) ON public.ai_message_sources TO authenticated;
 CREATE POLICY campus_sources_read ON public.ai_message_sources FOR SELECT TO authenticated
 USING(public.current_app_role()='student' AND EXISTS(SELECT 1 FROM public.ai_messages m
 JOIN public.ai_chat_sessions s ON s.id=m.session_id WHERE m.id=message_id
 AND m.role='assistant' AND s.scope='campus' AND s.student_id=(SELECT auth.uid())));

 -- Service-only: p_student always comes from server getIdentity(), never body JSON.
 -- Client UUID makes a timed-out creation retry idempotent without a second ledger.
 EXECUTE $ddl$
 CREATE FUNCTION public.create_campus_ai_session(p_student uuid,p_id uuid,p_entry integer,p_language text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $body$
 DECLARE s public.ai_chat_sessions; trusted_role text;
 BEGIN
  IF p_student IS NULL OR p_id IS NULL OR p_entry IS NULL OR p_entry<=0
  OR p_language IS NULL OR p_language NOT IN ('en','th','mm') THEN RAISE EXCEPTION 'invalid request'; END IF;
  SELECT role INTO trusted_role FROM public.profiles WHERE id=p_student FOR SHARE;
  IF trusted_role IS DISTINCT FROM 'student' THEN RAISE EXCEPTION 'forbidden'; END IF;
  PERFORM 1 FROM public.knowledge_entries WHERE entry_id=p_entry AND status='active'
  AND EXISTS(SELECT 1 FROM (VALUES(answer_en),(answer_th),(answer_mm)) v(answer)
  WHERE answer ~ U&'[^[:space:]\0085\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]') FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'FAQ unavailable'; END IF;
  INSERT INTO public.ai_chat_sessions(id,student_id,subject_id,title,scope,faq_entry_id,faq_language)
  VALUES(p_id,p_student,NULL,'New Chat','campus',p_entry,p_language) ON CONFLICT(id) DO NOTHING;
  SELECT * INTO s FROM public.ai_chat_sessions WHERE id=p_id FOR UPDATE;
  IF NOT FOUND OR s.student_id IS DISTINCT FROM p_student OR s.scope IS DISTINCT FROM 'campus'
  OR s.faq_entry_id IS DISTINCT FROM p_entry OR s.faq_language IS DISTINCT FROM p_language
  THEN RAISE EXCEPTION 'session conflict'; END IF;
  RETURN to_jsonb(s);
 END $body$ $ddl$;
 REVOKE ALL ON FUNCTION public.create_campus_ai_session(uuid,uuid,integer,text)
 FROM PUBLIC,anon,authenticated,service_role;
 GRANT EXECUTE ON FUNCTION public.create_campus_ai_session(uuid,uuid,integer,text) TO service_role;

 -- Shared claim_ai_request is deliberately not changed: session binding fixes
 -- FAQ/language, so its existing owner/session/message replay identity suffices.
 EXECUTE $ddl$
 CREATE FUNCTION public.finish_campus_ai_request(p_request uuid,p_attempt uuid,p_text text,p_source jsonb,p_answer_kind text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $body$
 DECLARE r public.ai_chat_requests; s public.ai_chat_sessions; k public.knowledge_entries;
 c public.categories; u public.ai_messages; a public.ai_messages; trusted_role text;
 chosen_language text; chosen_answer text; expected_source jsonb; attribution jsonb; result jsonb;
 captured timestamptz;
 BEGIN
  SELECT * INTO r FROM public.ai_chat_requests WHERE request_id=p_request FOR UPDATE;
  IF NOT FOUND OR p_attempt IS NULL OR r.attempt_id IS DISTINCT FROM p_attempt
  OR r.status IS DISTINCT FROM 'pending' OR r.started_at<=clock_timestamp()-interval '90 seconds'
  THEN RAISE EXCEPTION 'invalid attempt'; END IF;
  IF p_text IS NULL OR length(p_text) NOT BETWEEN 1 AND 12000
  OR p_text !~ U&'[^[:space:]\0085\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]'
  OR p_answer_kind IS NULL OR p_answer_kind NOT IN ('grounded','insufficient_information')
  OR p_source IS NULL OR jsonb_typeof(p_source) IS DISTINCT FROM 'object'
  OR length(p_source::text)>64000 THEN RAISE EXCEPTION 'invalid response'; END IF;
  SELECT role INTO trusted_role FROM public.profiles WHERE id=r.student_id FOR SHARE;
  IF trusted_role IS DISTINCT FROM 'student' THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO s FROM public.ai_chat_sessions WHERE id=r.session_id AND student_id=r.student_id FOR UPDATE;
  IF NOT FOUND OR s.scope IS DISTINCT FROM 'campus' THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO k FROM public.knowledge_entries WHERE entry_id=s.faq_entry_id AND status='active' FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'FAQ unavailable'; END IF;
  SELECT * INTO c FROM public.categories WHERE category_id=k.category_id FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'FAQ unavailable'; END IF;
  SELECT v.language,v.answer INTO chosen_language,chosen_answer
  FROM unnest(ARRAY[s.faq_language,'en','th','mm']) WITH ORDINALITY l(language,position)
  CROSS JOIN LATERAL (SELECT l.language,CASE l.language WHEN 'en' THEN k.answer_en
  WHEN 'th' THEN k.answer_th ELSE k.answer_mm END AS answer) v
  WHERE v.answer ~ U&'[^[:space:]\0085\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]'
  ORDER BY l.position LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'FAQ unavailable'; END IF;
  expected_source := jsonb_build_object('entryId',k.entry_id,'title',k.title,
  'categoryId',c.category_id,'categoryName',c.category_name,'answerLanguage',chosen_language,
  'answer',chosen_answer,'relatedOffice',k.related_office);
  -- Exact equality binds completion to the actual source used before generation;
  -- any status/translation/title/category/office drift aborts the whole pair.
  IF p_source IS DISTINCT FROM expected_source THEN RAISE EXCEPTION 'source changed'; END IF;
  captured := clock_timestamp();
  INSERT INTO public.ai_messages(session_id,role,content,created_at)
  VALUES(r.session_id,'user',r.message,captured) RETURNING * INTO u;
  INSERT INTO public.ai_messages(session_id,role,content,needs_teacher,created_at)
  VALUES(r.session_id,'assistant',p_text,false,greatest(clock_timestamp(),u.created_at+interval '1 microsecond')) RETURNING * INTO a;
  INSERT INTO public.ai_message_sources(message_id,entry_id,category_id,title,category_name,
  answer_language,related_office,captured_at,answer_kind,source_snapshot)
  VALUES(a.id,k.entry_id,c.category_id,k.title,c.category_name,chosen_language,k.related_office,captured,p_answer_kind,expected_source);
  UPDATE public.ai_chat_sessions SET updated_at=now(),title=CASE WHEN title='New Chat'
  THEN left(r.message,50) ELSE title END WHERE id=r.session_id;
  attribution := jsonb_build_object('messageId',a.id,'entryId',k.entry_id,'title',k.title,'categoryId',c.category_id,
  'categoryName',c.category_name,'answerLanguage',chosen_language,'relatedOffice',k.related_office,
  'capturedAt',captured,'answerKind',p_answer_kind);
  result := jsonb_build_object('scope','campus','content',p_text,'needsTeacher',false,
  'userMessage',to_jsonb(u),'assistantMessage',to_jsonb(a),'sources',jsonb_build_array(attribution),
  'answerKind',p_answer_kind,'requestedLanguage',s.faq_language,
  'answerLanguage',chosen_language,'translationFallback',chosen_language<>s.faq_language);
  UPDATE public.ai_chat_requests SET status='complete',response=result WHERE request_id=p_request;
  RETURN result;
 END $body$ $ddl$;
 REVOKE ALL ON FUNCTION public.finish_campus_ai_request(uuid,uuid,text,jsonb,text)
 FROM PUBLIC,anon,authenticated,service_role;
 GRANT EXECUTE ON FUNCTION public.finish_campus_ai_request(uuid,uuid,text,jsonb,text) TO service_role;

 -- Preserve legacy signature/response; add only a stored subject-scope guard.
 EXECUTE $legacy$
CREATE OR REPLACE FUNCTION public.finish_ai_request(p_request uuid,p_attempt uuid,p_text text,p_needs_teacher boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.ai_chat_requests; u public.ai_messages; a public.ai_messages; result jsonb; trusted_role text; BEGIN
 SELECT * INTO r FROM public.ai_chat_requests WHERE request_id=p_request FOR UPDATE;
 IF NOT FOUND OR p_attempt IS NULL OR r.attempt_id IS DISTINCT FROM p_attempt OR r.status IS DISTINCT FROM 'pending'
 OR r.started_at<=clock_timestamp()-interval '90 seconds' THEN RAISE EXCEPTION 'invalid attempt'; END IF;
 IF p_text IS NULL OR length(p_text) NOT BETWEEN 1 AND 12000
 OR p_text !~ U&'[^[:space:]\0085\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]'
 OR p_needs_teacher IS NULL THEN RAISE EXCEPTION 'invalid response'; END IF;
 -- Completion uses the request's trusted owner, never service JWT metadata.
 -- SHARE blocks role revocation during completion; UPDATE locks ownership/deletion.
 SELECT role INTO trusted_role FROM public.profiles WHERE id=r.student_id FOR SHARE;
 IF trusted_role IS DISTINCT FROM 'student' THEN RAISE EXCEPTION 'forbidden'; END IF;
 PERFORM 1 FROM public.ai_chat_sessions WHERE id=r.session_id AND student_id=r.student_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF (SELECT scope FROM public.ai_chat_sessions WHERE id=r.session_id) IS DISTINCT FROM 'subject' THEN RAISE EXCEPTION 'subject scope required'; END IF;
 INSERT INTO public.ai_messages(session_id,role,content,created_at) VALUES(r.session_id,'user',r.message,clock_timestamp()) RETURNING * INTO u;
 INSERT INTO public.ai_messages(session_id,role,content,needs_teacher,created_at) VALUES(r.session_id,'assistant',p_text,p_needs_teacher,greatest(clock_timestamp(),u.created_at+interval '1 microsecond')) RETURNING * INTO a;
 UPDATE public.ai_chat_sessions SET updated_at=now(),title=CASE WHEN title='New Chat' THEN left(r.message,50) ELSE title END WHERE id=r.session_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'session missing'; END IF;
 result=jsonb_build_object('content',p_text,'needsTeacher',p_needs_teacher,'userMessage',to_jsonb(u),'assistantMessage',to_jsonb(a));
 UPDATE public.ai_chat_requests SET status='complete',response=result WHERE request_id=p_request;
 RETURN result; END $$;
 $legacy$;
 REVOKE ALL ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) FROM PUBLIC,anon,authenticated,service_role;
 GRANT EXECUTE ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) TO service_role;

 -- Effective postconditions, including PostgreSQL 17 MAINTAIN and column ACLs.
 FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
  FOREACH privilege_name IN ARRAY ARRAY['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP
   IF has_table_privilege(role_name,'public.ai_message_sources',privilege_name)
   THEN RAISE EXCEPTION 'Unexpected source table privilege: % %',role_name,privilege_name; END IF;
  END LOOP;
  IF has_any_column_privilege(role_name,'public.ai_message_sources','INSERT')
  OR has_any_column_privilege(role_name,'public.ai_message_sources','UPDATE')
  OR has_any_column_privilege(role_name,'public.ai_message_sources','REFERENCES')
  OR has_column_privilege(role_name,'public.ai_message_sources','source_snapshot','SELECT')
  THEN RAISE EXCEPTION 'Unexpected source column privilege'; END IF;
  IF has_column_privilege(role_name,'public.ai_chat_sessions','scope','INSERT')
  OR has_column_privilege(role_name,'public.ai_chat_sessions','faq_entry_id','INSERT')
  OR has_column_privilege(role_name,'public.ai_chat_sessions','faq_language','INSERT')
  OR has_column_privilege(role_name,'public.ai_chat_sessions','scope','UPDATE')
  OR has_column_privilege(role_name,'public.ai_chat_sessions','faq_entry_id','UPDATE')
  OR has_column_privilege(role_name,'public.ai_chat_sessions','faq_language','UPDATE')
  THEN RAISE EXCEPTION 'Unexpected campus-binding write permission'; END IF;
  FOREACH fn IN ARRAY ARRAY['public.create_campus_ai_session(uuid,uuid,integer,text)',
  'public.finish_campus_ai_request(uuid,uuid,text,jsonb,text)',
  'public.finish_ai_request(uuid,uuid,text,boolean)'] LOOP
   IF has_function_privilege(role_name,fn,'EXECUTE') IS DISTINCT FROM (role_name='service_role')
   THEN RAISE EXCEPTION 'Unexpected routine execution privilege'; END IF;
  END LOOP;
  IF has_function_privilege(role_name,'public.campus_binding_immutable()','EXECUTE')
  THEN RAISE EXCEPTION 'Trigger routine must not be API executable'; END IF;
 END LOOP;
 IF NOT has_column_privilege('authenticated','public.ai_message_sources','title','SELECT')
 OR has_any_column_privilege('anon','public.ai_message_sources','SELECT')
 OR has_any_column_privilege('service_role','public.ai_message_sources','SELECT')
 OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.ai_message_sources'::regclass)
 OR EXISTS(SELECT 1 FROM pg_proc WHERE oid IN
 ('public.create_campus_ai_session(uuid,uuid,integer,text)'::regprocedure,
 'public.finish_campus_ai_request(uuid,uuid,text,jsonb,text)'::regprocedure,
 'public.finish_ai_request(uuid,uuid,text,boolean)'::regprocedure)
 AND (NOT prosecdef OR proowner<>(SELECT oid FROM pg_roles WHERE rolname='postgres')
 OR NOT coalesce(proconfig @> ARRAY['search_path=""'],false)))
 THEN RAISE EXCEPTION 'RLS/definer/grant postcondition failed'; END IF;
 IF md5(pg_get_functiondef('public.claim_ai_request(uuid,uuid,text,uuid)'::regprocedure))
 IS DISTINCT FROM '2c82cd345f0bfe01d72b2dab09cba874'
 THEN RAISE EXCEPTION 'Shared claim/replay/quota function unexpectedly changed'; END IF;

 FOREACH t IN ARRAY ARRAY['profiles','subjects','subject_info','ai_chat_sessions',
 'ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events',
 'categories','knowledge_entries','keywords'] LOOP
  projection := CASE WHEN t='ai_chat_sessions' THEN
  '(to_jsonb(x)-ARRAY[''scope'',''faq_entry_id'',''faq_language''])' ELSE 'to_jsonb(x)' END;
  EXECUTE format('SELECT jsonb_build_object(''count'',count(*),''hash'',md5(string_agg(md5((%s)::text),''|'' ORDER BY md5((%s)::text)))) FROM public.%I x',projection,projection,t) INTO summary;
  after_rows := after_rows || jsonb_build_object(t,summary);
 END LOOP;
 IF before_rows IS DISTINCT FROM after_rows THEN RAISE EXCEPTION 'Existing record preservation failed'; END IF;
 FOREACH t IN ARRAY ARRAY['categories','knowledge_entries','keywords'] LOOP
  seq_name := pg_get_serial_sequence('public.'||t,CASE t WHEN 'categories' THEN 'category_id' WHEN 'knowledge_entries' THEN 'entry_id' ELSE 'keyword_id' END);
  EXECUTE format('SELECT jsonb_build_object(''last_value'',last_value,''is_called'',is_called) FROM %s',seq_name::regclass) INTO summary;
  after_seq := after_seq || jsonb_build_object(t,summary);
 END LOOP;
 IF before_seq IS DISTINCT FROM after_seq THEN RAISE EXCEPTION 'Knowledge sequence state changed'; END IF;
 IF EXISTS(SELECT 1 FROM public.ai_message_sources)
 OR EXISTS(SELECT 1 FROM public.ai_chat_sessions WHERE scope<>'subject')
 THEN RAISE EXCEPTION 'Structural proposal must not create application records'; END IF;
 RAISE NOTICE 'Migration postconditions complete; no legacy history stamped.';
END $review$;
NOTIFY pgrst, 'reload schema';
COMMIT;
