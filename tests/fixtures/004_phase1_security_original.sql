-- TEST FIXTURE ONLY: reconstructed earlier supplied 004, NOT verified live export. Never deploy.
-- Forward-only security repair. Apply once AFTER 001–003. No knowledge data changes.
BEGIN;
CREATE FUNCTION public.current_app_role() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT role FROM public.profiles WHERE id = (SELECT auth.uid())
$$;
REVOKE ALL ON FUNCTION public.current_app_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_app_role() TO authenticated;
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles(id,email,full_name,role)
  VALUES(NEW.id,NEW.email,COALESCE(NEW.raw_user_meta_data->>'full_name','User'),'student');
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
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
REVOKE ALL ON FUNCTION public.can_view_profile(uuid) FROM PUBLIC;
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
REVOKE ALL ON FUNCTION public.touch_conversation() FROM PUBLIC;
CREATE TRIGGER dm_touch AFTER INSERT ON public.direct_messages FOR EACH ROW EXECUTE FUNCTION public.touch_conversation();
-- Durable, private idempotency and usage ledger. Existing messages are preserved.
CREATE TABLE public.ai_chat_requests(
 request_id uuid PRIMARY KEY, student_id uuid NOT NULL REFERENCES public.profiles(id),
 session_id uuid NOT NULL REFERENCES public.ai_chat_sessions(id) ON DELETE CASCADE,
 message text NOT NULL CHECK(length(message) BETWEEN 1 AND 4000),
 status text NOT NULL CHECK(status IN('pending','complete','failed')),
 attempt_id uuid NOT NULL, started_at timestamptz NOT NULL DEFAULT now(),
 created_at timestamptz NOT NULL DEFAULT now(), response jsonb
);
ALTER TABLE public.ai_chat_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_chat_requests FROM PUBLIC;
CREATE INDEX ai_requests_usage ON public.ai_chat_requests(student_id,started_at);
CREATE TABLE public.ai_usage_events(student_id uuid NOT NULL REFERENCES public.profiles(id),created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.ai_usage_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_usage_events FROM PUBLIC;
CREATE INDEX ai_usage_budget ON public.ai_usage_events(student_id,created_at);
GRANT ALL ON public.ai_chat_requests,public.ai_usage_events TO service_role;
CREATE FUNCTION public.claim_ai_request(p_request uuid,p_session uuid,p_message text,p_attempt uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.ai_chat_requests; BEGIN
 IF auth.uid() IS NULL OR public.current_app_role()<>'student' THEN RAISE EXCEPTION 'forbidden'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 IF NOT EXISTS(SELECT 1 FROM public.ai_chat_sessions WHERE id=p_session AND student_id=auth.uid()) THEN RAISE EXCEPTION 'forbidden'; END IF;
 SELECT * INTO r FROM public.ai_chat_requests WHERE request_id=p_request FOR UPDATE;
 IF FOUND THEN
  IF r.student_id<>auth.uid() OR r.session_id<>p_session OR r.message<>p_message THEN RETURN jsonb_build_object('state','conflict'); END IF;
  IF r.status='complete' THEN RETURN jsonb_build_object('state','complete','response',r.response); END IF;
  IF r.status='pending' AND r.started_at>now()-interval '90 seconds' THEN RETURN jsonb_build_object('state','busy'); END IF;
 END IF;
 IF EXISTS(SELECT 1 FROM public.ai_chat_requests WHERE session_id=p_session AND status='pending' AND started_at>now()-interval '90 seconds') THEN RETURN jsonb_build_object('state','busy'); END IF;
 IF (SELECT count(*) FROM public.ai_usage_events WHERE student_id=auth.uid() AND created_at>now()-interval '1 minute')>=6
 OR (SELECT count(*) FROM public.ai_usage_events WHERE student_id=auth.uid() AND created_at>now()-interval '1 day')>=100 THEN RETURN jsonb_build_object('state','limited'); END IF;
 INSERT INTO public.ai_usage_events(student_id) VALUES(auth.uid());
 INSERT INTO public.ai_chat_requests(request_id,student_id,session_id,message,status,attempt_id)
 VALUES(p_request,auth.uid(),p_session,p_message,'pending',p_attempt)
 ON CONFLICT(request_id) DO UPDATE SET status='pending',attempt_id=p_attempt,started_at=now();
 RETURN jsonb_build_object('state','claimed'); END $$;
REVOKE ALL ON FUNCTION public.claim_ai_request(uuid,uuid,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_ai_request(uuid,uuid,text,uuid) TO authenticated;
CREATE FUNCTION public.finish_ai_request(p_request uuid,p_attempt uuid,p_text text,p_needs_teacher boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.ai_chat_requests; u public.ai_messages; a public.ai_messages; result jsonb; BEGIN
 SELECT * INTO r FROM public.ai_chat_requests WHERE request_id=p_request FOR UPDATE;
 IF NOT FOUND OR r.attempt_id<>p_attempt OR r.status<>'pending' THEN RAISE EXCEPTION 'invalid attempt'; END IF;
 IF length(btrim(p_text)) NOT BETWEEN 1 AND 12000 OR p_needs_teacher IS NULL THEN RAISE EXCEPTION 'invalid response'; END IF;
 INSERT INTO public.ai_messages(session_id,role,content,created_at) VALUES(r.session_id,'user',r.message,clock_timestamp()) RETURNING * INTO u;
 INSERT INTO public.ai_messages(session_id,role,content,needs_teacher,created_at) VALUES(r.session_id,'assistant',p_text,p_needs_teacher,greatest(clock_timestamp(),u.created_at+interval '1 microsecond')) RETURNING * INTO a;
 UPDATE public.ai_chat_sessions SET updated_at=now(),title=CASE WHEN title='New Chat' THEN left(r.message,50) ELSE title END WHERE id=r.session_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'session missing'; END IF;
 result=jsonb_build_object('content',p_text,'needsTeacher',p_needs_teacher,'userMessage',to_jsonb(u),'assistantMessage',to_jsonb(a));
 UPDATE public.ai_chat_requests SET status='complete',response=result WHERE request_id=p_request;
 RETURN result; END $$;
REVOKE ALL ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) TO service_role;
COMMIT;
