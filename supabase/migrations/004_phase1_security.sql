-- Forward-only security repair. Apply once AFTER 001–003. No knowledge data changes.
BEGIN;
SET LOCAL lock_timeout = '10s';
-- These are application objects only; imported knowledge tables are never changed.
-- Abort atomically if deployment drift enabled FORCE RLS on a definer dependency.
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
 WHERE n.nspname='public' AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages') AND c.relforcerowsecurity) THEN
 RAISE EXCEPTION 'Unexpected FORCE RLS: review preflight before applying 004'; END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='auth.users'::regclass
 AND tgname='on_auth_user_created' AND tgfoid='public.handle_new_user()'::regprocedure
 AND NOT tgisinternal AND tgenabled IN ('O','A') AND (tgtype & 1)=1 AND (tgtype & 4)=4 AND (tgtype & 2)=0) THEN
 RAISE EXCEPTION 'Expected enabled AFTER INSERT signup trigger missing: review preflight'; END IF;
END $$;
-- Remove table AND independently granted column privileges, including PUBLIC grants.
DO $$ DECLARE t text; cols text; BEGIN
 FOREACH t IN ARRAY ARRAY['profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages'] LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC,anon,authenticated',t);
  SELECT string_agg(quote_ident(attname),',') INTO cols FROM pg_attribute WHERE attrelid=format('public.%I',t)::regclass AND attnum>0 AND NOT attisdropped;
  EXECUTE format('REVOKE ALL (%s) ON TABLE public.%I FROM PUBLIC,anon,authenticated',cols,t);
 END LOOP;
END $$;
GRANT SELECT ON public.subjects,public.subject_info,public.ai_chat_sessions,public.ai_messages,public.conversations,public.direct_messages TO authenticated;
GRANT INSERT,UPDATE,DELETE ON public.subjects,public.subject_info TO authenticated;
GRANT INSERT(id,student_id,subject_id,title),DELETE ON public.ai_chat_sessions TO authenticated;

CREATE FUNCTION public.current_app_role() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT role FROM public.profiles WHERE id = (SELECT auth.uid())
$$;
REVOKE ALL ON FUNCTION public.current_app_role() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.current_app_role() TO authenticated;
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles(id,email,full_name,role)
  VALUES(NEW.id,NEW.email,COALESCE(NEW.raw_user_meta_data->>'full_name','User'),'student');
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC,anon,authenticated,service_role;
-- Remove inherited permissive policies on the seven application tables.
DO $$ DECLARE p record; BEGIN
 FOR p IN SELECT schemaname,tablename,policyname FROM pg_policies WHERE schemaname='public'
 AND tablename IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages') LOOP
 EXECUTE format('DROP POLICY %I ON %I.%I',p.policyname,p.schemaname,p.tablename);
 END LOOP;
END $$;
REVOKE ALL ON public.profiles,public.subjects,public.subject_info,public.ai_chat_sessions,public.ai_messages,public.conversations,public.direct_messages FROM anon;
REVOKE INSERT,UPDATE,DELETE ON public.profiles FROM authenticated;
GRANT UPDATE(full_name,avatar_url) ON public.profiles TO authenticated;
-- Email is private even when a teacher's public profile is visible.
REVOKE SELECT ON public.profiles FROM authenticated;
GRANT SELECT(id,full_name,role,avatar_url,created_at,updated_at) ON public.profiles TO authenticated;
CREATE FUNCTION public.can_view_profile(target uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT auth.uid() IS NOT NULL AND (target=auth.uid()
 OR EXISTS(SELECT 1 FROM public.profiles WHERE id=target AND role='teacher')
 OR EXISTS(SELECT 1 FROM public.conversations WHERE
 (student_id=target AND teacher_id=auth.uid()) OR (teacher_id=target AND student_id=auth.uid())))
$$;
REVOKE ALL ON FUNCTION public.can_view_profile(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.can_view_profile(uuid) TO authenticated;
CREATE POLICY profile_read ON public.profiles FOR SELECT TO authenticated USING(public.can_view_profile(id));
CREATE POLICY profile_edit ON public.profiles FOR UPDATE TO authenticated USING(id=(SELECT auth.uid())) WITH CHECK(id=(SELECT auth.uid()));
CREATE POLICY subject_read ON public.subjects FOR SELECT TO authenticated USING(true);
CREATE POLICY subject_create ON public.subjects FOR INSERT TO authenticated WITH CHECK(teacher_id=(SELECT auth.uid()) AND public.current_app_role()='teacher');
CREATE POLICY subject_edit ON public.subjects FOR UPDATE TO authenticated USING(teacher_id=(SELECT auth.uid()) AND public.current_app_role()='teacher') WITH CHECK(teacher_id=(SELECT auth.uid()) AND public.current_app_role()='teacher');
CREATE POLICY subject_delete ON public.subjects FOR DELETE TO authenticated USING(teacher_id=(SELECT auth.uid()) AND public.current_app_role()='teacher');
CREATE POLICY info_read ON public.subject_info FOR SELECT TO authenticated USING(true);
CREATE POLICY info_write ON public.subject_info FOR ALL TO authenticated
 USING(public.current_app_role()='teacher' AND EXISTS(SELECT 1 FROM public.subjects s WHERE s.id=subject_id AND s.teacher_id=(SELECT auth.uid())))
 WITH CHECK(public.current_app_role()='teacher' AND EXISTS(SELECT 1 FROM public.subjects s WHERE s.id=subject_id AND s.teacher_id=(SELECT auth.uid())));
CREATE POLICY session_read ON public.ai_chat_sessions FOR SELECT TO authenticated USING(student_id=(SELECT auth.uid()) AND public.current_app_role()='student');
CREATE POLICY session_create ON public.ai_chat_sessions FOR INSERT TO authenticated WITH CHECK(student_id=(SELECT auth.uid()) AND public.current_app_role()='student');
CREATE POLICY session_delete ON public.ai_chat_sessions FOR DELETE TO authenticated USING(student_id=(SELECT auth.uid()) AND public.current_app_role()='student');
REVOKE UPDATE ON public.ai_chat_sessions FROM authenticated;
CREATE POLICY ai_read ON public.ai_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.ai_chat_sessions s WHERE s.id=session_id AND s.student_id=(SELECT auth.uid())));
-- All AI writes go through the server completion function, including user turns.
REVOKE INSERT,UPDATE,DELETE ON public.ai_messages FROM authenticated;
CREATE POLICY conversation_read ON public.conversations FOR SELECT TO authenticated USING(student_id=(SELECT auth.uid()) OR teacher_id=(SELECT auth.uid()));
CREATE POLICY conversation_create ON public.conversations FOR INSERT TO authenticated WITH CHECK(
 student_id=(SELECT auth.uid()) AND public.current_app_role()='student' AND student_id<>teacher_id
 AND EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=teacher_id AND p.role='teacher')
 AND (subject_id IS NULL OR EXISTS(SELECT 1 FROM public.subjects s WHERE s.id=subject_id AND s.teacher_id=conversations.teacher_id)));
REVOKE UPDATE,INSERT ON public.conversations FROM authenticated;
GRANT INSERT(id,student_id,teacher_id,subject_id) ON public.conversations TO authenticated;
CREATE POLICY dm_read ON public.direct_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.conversations c WHERE c.id=conversation_id AND (c.student_id=(SELECT auth.uid()) OR c.teacher_id=(SELECT auth.uid()))));
CREATE POLICY dm_create ON public.direct_messages FOR INSERT TO authenticated WITH CHECK(sender_id=(SELECT auth.uid()) AND length(btrim(content)) BETWEEN 1 AND 4000 AND NOT is_read AND EXISTS(SELECT 1 FROM public.conversations c WHERE c.id=conversation_id AND (c.student_id=(SELECT auth.uid()) OR c.teacher_id=(SELECT auth.uid()))));
REVOKE UPDATE,INSERT ON public.direct_messages FROM authenticated;
GRANT INSERT(id,conversation_id,sender_id,content) ON public.direct_messages TO authenticated;
GRANT UPDATE(is_read) ON public.direct_messages TO authenticated;
CREATE POLICY dm_read_status ON public.direct_messages FOR UPDATE TO authenticated
 USING(sender_id<>(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.conversations c WHERE c.id=conversation_id AND (c.student_id=(SELECT auth.uid()) OR c.teacher_id=(SELECT auth.uid()))))
 WITH CHECK(is_read=true AND sender_id<>(SELECT auth.uid()));
CREATE FUNCTION public.touch_conversation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN UPDATE public.conversations SET updated_at=now() WHERE id=NEW.conversation_id; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.touch_conversation() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER dm_touch AFTER INSERT ON public.direct_messages FOR EACH ROW EXECUTE FUNCTION public.touch_conversation();
-- Durable, private idempotency and usage ledger. Existing messages are preserved.
CREATE TABLE public.ai_chat_requests(
 request_id uuid PRIMARY KEY, student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 session_id uuid NOT NULL REFERENCES public.ai_chat_sessions(id) ON DELETE CASCADE,
 message text NOT NULL CHECK(length(message) BETWEEN 1 AND 4000 AND message ~ '[^[:space:]]'),
 status text NOT NULL CHECK(status IN('pending','complete','failed')),
 attempt_id uuid NOT NULL, started_at timestamptz NOT NULL DEFAULT now(),
 created_at timestamptz NOT NULL DEFAULT now(), response jsonb
);
ALTER TABLE public.ai_chat_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_chat_requests FROM PUBLIC,anon,authenticated,service_role;
CREATE INDEX ai_requests_usage ON public.ai_chat_requests(student_id,started_at);
CREATE TABLE public.ai_usage_events(student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.ai_usage_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_usage_events FROM PUBLIC,anon,authenticated,service_role;
CREATE INDEX ai_usage_budget ON public.ai_usage_events(student_id,created_at);
-- Only failure cleanup is a direct server table operation. Completion runs as owner.
GRANT SELECT(request_id,attempt_id,status),UPDATE(status) ON public.ai_chat_requests TO service_role;
COMMENT ON TABLE public.ai_chat_requests IS 'Private idempotency ledger; contains chat text. Cascades with session/account deletion. No automatic expiry: retain replay protection for the lifetime of a session.';
COMMENT ON TABLE public.ai_usage_events IS 'Private usage counters without message content; survives session deletion to prevent quota evasion, cascades with account deletion. No automatic purge in 004; review retention before production.';
CREATE FUNCTION public.claim_ai_request(p_request uuid,p_session uuid,p_message text,p_attempt uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.ai_chat_requests; trusted_role text; existing_request boolean; BEGIN
 IF auth.uid() IS NULL OR public.current_app_role() IS DISTINCT FROM 'student' THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF p_request IS NULL OR p_session IS NULL OR p_attempt IS NULL OR p_message IS NULL
 OR length(p_message) NOT BETWEEN 1 AND 4000 OR p_message !~ '[^[:space:]]' THEN RAISE EXCEPTION 'invalid request'; END IF;
 -- Global request lock precedes the per-student budget lock. Different students
 -- colliding on one UUID cannot both observe an absent row then overwrite it.
 PERFORM pg_advisory_xact_lock(hashtextextended('ai-request:'||p_request::text,0));
 PERFORM pg_advisory_xact_lock(hashtextextended('ai-user:'||auth.uid()::text,0));
 SELECT * INTO r FROM public.ai_chat_requests WHERE request_id=p_request FOR UPDATE;
 existing_request := FOUND;
 -- Match finish's row -> profile -> session lock order.
 SELECT role INTO trusted_role FROM public.profiles WHERE id=auth.uid() FOR SHARE;
 IF trusted_role IS DISTINCT FROM 'student' THEN RAISE EXCEPTION 'forbidden'; END IF;
 PERFORM 1 FROM public.ai_chat_sessions WHERE id=p_session AND student_id=auth.uid() FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF existing_request THEN
  IF r.student_id IS DISTINCT FROM auth.uid() OR r.session_id IS DISTINCT FROM p_session OR r.message IS DISTINCT FROM p_message THEN RETURN jsonb_build_object('state','conflict'); END IF;
  IF r.status='complete' THEN RETURN jsonb_build_object('state','complete','response',r.response); END IF;
  IF r.status='pending' AND r.started_at>clock_timestamp()-interval '90 seconds' THEN RETURN jsonb_build_object('state','busy'); END IF;
 END IF;
 IF EXISTS(SELECT 1 FROM public.ai_chat_requests WHERE session_id=p_session AND status='pending' AND started_at>clock_timestamp()-interval '90 seconds') THEN RETURN jsonb_build_object('state','busy'); END IF;
 IF (SELECT count(*) FROM public.ai_usage_events WHERE student_id=auth.uid() AND created_at>clock_timestamp()-interval '1 minute')>=6
 OR (SELECT count(*) FROM public.ai_usage_events WHERE student_id=auth.uid() AND created_at>clock_timestamp()-interval '1 day')>=100 THEN RETURN jsonb_build_object('state','limited'); END IF;
 IF existing_request THEN
  UPDATE public.ai_chat_requests SET status='pending',attempt_id=p_attempt,started_at=clock_timestamp()
  WHERE request_id=p_request AND student_id=auth.uid() AND session_id=p_session AND message=p_message
    AND (status='failed' OR (status='pending' AND started_at<=clock_timestamp()-interval '90 seconds'));
 ELSE
  -- Defense against inserts by privileged code not participating in advisory locks.
  -- DO NOTHING can never modify the conflicting row, including its owner/session.
  INSERT INTO public.ai_chat_requests(request_id,student_id,session_id,message,status,attempt_id,started_at,created_at)
  VALUES(p_request,auth.uid(),p_session,p_message,'pending',p_attempt,clock_timestamp(),clock_timestamp())
  ON CONFLICT(request_id) DO NOTHING;
 END IF;
 IF NOT FOUND THEN RETURN jsonb_build_object('state','conflict'); END IF;
 INSERT INTO public.ai_usage_events(student_id,created_at) VALUES(auth.uid(),clock_timestamp());
 RETURN jsonb_build_object('state','claimed'); END $$;
REVOKE ALL ON FUNCTION public.claim_ai_request(uuid,uuid,text,uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.claim_ai_request(uuid,uuid,text,uuid) TO authenticated;
CREATE FUNCTION public.finish_ai_request(p_request uuid,p_attempt uuid,p_text text,p_needs_teacher boolean) RETURNS jsonb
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
 INSERT INTO public.ai_messages(session_id,role,content,created_at) VALUES(r.session_id,'user',r.message,clock_timestamp()) RETURNING * INTO u;
 INSERT INTO public.ai_messages(session_id,role,content,needs_teacher,created_at) VALUES(r.session_id,'assistant',p_text,p_needs_teacher,greatest(clock_timestamp(),u.created_at+interval '1 microsecond')) RETURNING * INTO a;
 UPDATE public.ai_chat_sessions SET updated_at=now(),title=CASE WHEN title='New Chat' THEN left(r.message,50) ELSE title END WHERE id=r.session_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'session missing'; END IF;
 result=jsonb_build_object('content',p_text,'needsTeacher',p_needs_teacher,'userMessage',to_jsonb(u),'assistantMessage',to_jsonb(a));
 UPDATE public.ai_chat_requests SET status='complete',response=result WHERE request_id=p_request;
 RETURN result; END $$;
REVOKE ALL ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) TO service_role;
COMMIT;
