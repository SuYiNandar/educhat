-- OPTIONAL, MUTATING, MANUAL PROCEDURE: DEVELOPMENT/STAGING PROJECT ONLY.
-- Not part of 004; never run automatically. First register/confirm a normal student.
-- Project owner must verify the intended person and match BOTH UUID and email below.
-- Replace the two placeholders privately in SQL Editor. Never publish account details.
-- No user is created, no password is handled, no public RPC is installed.
BEGIN;
DO $$
DECLARE
 development_project_confirmed boolean := false; -- set true ONLY after checking project identity
 target_id uuid := '00000000-0000-0000-0000-000000000000';
 expected_email text := 'REPLACE_WITH_VERIFIED_TEST_ACCOUNT_EMAIL';
 confirmed_at timestamptz;
 existing_role text;
BEGIN
 IF NOT development_project_confirmed THEN RAISE EXCEPTION 'Confirm development/staging project identity first'; END IF;
 IF target_id='00000000-0000-0000-0000-000000000000'::uuid OR expected_email='REPLACE_WITH_VERIFIED_TEST_ACCOUNT_EMAIL' THEN
  RAISE EXCEPTION 'Replace both teacher-provisioning placeholders privately';
 END IF;
 SELECT email_confirmed_at INTO confirmed_at FROM auth.users
 WHERE id=target_id AND lower(email)=lower(expected_email) FOR UPDATE;
 IF NOT FOUND OR confirmed_at IS NULL THEN RAISE EXCEPTION 'Verified test account not found; no changes made'; END IF;
 SELECT role INTO existing_role FROM public.profiles WHERE id=target_id FOR UPDATE;
 IF NOT FOUND OR (existing_role IS DISTINCT FROM 'student' AND existing_role IS DISTINCT FROM 'teacher') THEN
  RAISE EXCEPTION 'Expected existing student or teacher profile; no changes made';
 END IF;
 UPDATE public.profiles SET role='teacher',updated_at=clock_timestamp() WHERE id=target_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile was not updated'; END IF;
 RAISE NOTICE 'Development teacher provisioning succeeded; sign out and back in';
END $$;
COMMIT;
