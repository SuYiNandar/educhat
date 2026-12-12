-- 005: guarded forward patch for known earlier/corrected 004 installations.
-- READY: compatibility verified against all 432 lines of docs/live-patch-preflight-result.txt.
-- No application or knowledge rows are changed; applied history is never edited.
BEGIN;
SET LOCAL lock_timeout='10s';
SET LOCAL timezone='UTC';
SET LOCAL datestyle='ISO, YMD';
SET LOCAL search_path=pg_catalog,public;
SET LOCAL statement_timeout='120s';
-- A maintenance window is required. Locks prevent writes during preservation checks.
LOCK TABLE public.ai_chat_requests,public.ai_chat_sessions,public.ai_messages,public.ai_usage_events,public.categories,public.conversations,public.direct_messages,public.keywords,public.knowledge_entries,public.profiles,public.subject_info,public.subjects IN SHARE ROW EXCLUSIVE MODE;
DO $guard$
DECLARE ref jsonb := $reference${
  "columns": [
    {
      "table_name": "ai_chat_requests",
      "attname": "request_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "student_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "session_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "message",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "status",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "attempt_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "started_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "ai_chat_requests",
      "attname": "response",
      "type": "jsonb",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_sessions",
      "attname": "id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "gen_random_uuid()"
    },
    {
      "table_name": "ai_chat_sessions",
      "attname": "student_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_sessions",
      "attname": "subject_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_chat_sessions",
      "attname": "title",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "'New Chat'::text"
    },
    {
      "table_name": "ai_chat_sessions",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "ai_chat_sessions",
      "attname": "updated_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "ai_messages",
      "attname": "id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "gen_random_uuid()"
    },
    {
      "table_name": "ai_messages",
      "attname": "session_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_messages",
      "attname": "role",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_messages",
      "attname": "content",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_messages",
      "attname": "needs_teacher",
      "type": "boolean",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "false"
    },
    {
      "table_name": "ai_messages",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "ai_usage_events",
      "attname": "student_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "ai_usage_events",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "categories",
      "attname": "category_id",
      "type": "integer",
      "attnotnull": true,
      "attidentity": "d",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "categories",
      "attname": "category_name",
      "type": "character varying(100)",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "categories",
      "attname": "description",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "conversations",
      "attname": "id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "gen_random_uuid()"
    },
    {
      "table_name": "conversations",
      "attname": "student_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "conversations",
      "attname": "teacher_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "conversations",
      "attname": "subject_id",
      "type": "uuid",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "conversations",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "conversations",
      "attname": "updated_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "direct_messages",
      "attname": "id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "gen_random_uuid()"
    },
    {
      "table_name": "direct_messages",
      "attname": "conversation_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "direct_messages",
      "attname": "sender_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "direct_messages",
      "attname": "content",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "direct_messages",
      "attname": "is_read",
      "type": "boolean",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "false"
    },
    {
      "table_name": "direct_messages",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "keywords",
      "attname": "keyword_id",
      "type": "integer",
      "attnotnull": true,
      "attidentity": "d",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "keywords",
      "attname": "entry_id",
      "type": "integer",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "keywords",
      "attname": "keyword_text",
      "type": "character varying(255)",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "keywords",
      "attname": "language_code",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "entry_id",
      "type": "integer",
      "attnotnull": true,
      "attidentity": "d",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "category_id",
      "type": "integer",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "title",
      "type": "character varying(150)",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "answer_en",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "answer_th",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "answer_mm",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "related_office",
      "type": "character varying(150)",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "knowledge_entries",
      "attname": "status",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "'active'::text"
    },
    {
      "table_name": "profiles",
      "attname": "id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "profiles",
      "attname": "email",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "profiles",
      "attname": "full_name",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "profiles",
      "attname": "role",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "profiles",
      "attname": "avatar_url",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "profiles",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "profiles",
      "attname": "updated_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "subject_info",
      "attname": "id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "gen_random_uuid()"
    },
    {
      "table_name": "subject_info",
      "attname": "subject_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "subject_info",
      "attname": "title",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "subject_info",
      "attname": "content",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "subject_info",
      "attname": "category",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "'general'::text"
    },
    {
      "table_name": "subject_info",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "subject_info",
      "attname": "updated_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "subjects",
      "attname": "id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "gen_random_uuid()"
    },
    {
      "table_name": "subjects",
      "attname": "teacher_id",
      "type": "uuid",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "subjects",
      "attname": "name",
      "type": "text",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "subjects",
      "attname": "description",
      "type": "text",
      "attnotnull": false,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": null
    },
    {
      "table_name": "subjects",
      "attname": "created_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    },
    {
      "table_name": "subjects",
      "attname": "updated_at",
      "type": "timestamp with time zone",
      "attnotnull": true,
      "attidentity": "",
      "attgenerated": "",
      "default_expr": "now()"
    }
  ],
  "functions": [
    {
      "proname": "can_view_profile",
      "args": "target uuid",
      "result": "boolean",
      "body_hash": "9273215bca6dec5d0d1a6f8583099a65",
      "definition_hash": "f0f055d71006820fa7c4e267429d1163"
    },
    {
      "proname": "claim_ai_request",
      "args": "p_request uuid, p_session uuid, p_message text, p_attempt uuid",
      "result": "jsonb",
      "body_hash": "32992faac6ca0a5aafa77b350f4720ed",
      "definition_hash": "642a4f85475fc3bc83045013d58f5203"
    },
    {
      "proname": "current_app_role",
      "args": "",
      "result": "text",
      "body_hash": "2c48d7d57f43c3d14a0545b8af362d5e",
      "definition_hash": "388f6c32e4d42e825701390ff590e198"
    },
    {
      "proname": "finish_ai_request",
      "args": "p_request uuid, p_attempt uuid, p_text text, p_needs_teacher boolean",
      "result": "jsonb",
      "body_hash": "040e26286538a44139c9f32a067494fa",
      "definition_hash": "54f3d24e2859e9c614125891f86072af"
    },
    {
      "proname": "handle_new_user",
      "args": "",
      "result": "trigger",
      "body_hash": "65bdb2c15346dfa7848457cae0e9c859",
      "definition_hash": "b96418e527f5619967e1959284533f9c"
    },
    {
      "proname": "touch_conversation",
      "args": "",
      "result": "trigger",
      "body_hash": "f92dbb7c0998de2c01cd28d3db02a05a",
      "definition_hash": "e4d0e3e6df5690d70d035b37f298f410"
    },
    {
      "proname": "claim_ai_request",
      "args": "p_request uuid, p_session uuid, p_message text, p_attempt uuid",
      "result": "jsonb",
      "body_hash": "b8ce139a621fe0b9deaa9daa3021da1c",
      "definition_hash": "2c82cd345f0bfe01d72b2dab09cba874"
    },
    {
      "proname": "finish_ai_request",
      "args": "p_request uuid, p_attempt uuid, p_text text, p_needs_teacher boolean",
      "result": "jsonb",
      "body_hash": "2b0dfc69b24503ec966e4d5ed4a72d12",
      "definition_hash": "7bcd528da21fd1471e8800ac18b73cec"
    },
    {
      "proname": "handle_new_user",
      "args": "",
      "result": "trigger",
      "body_hash": "1a08c861793a580a49024e28a49ba7e8",
      "definition_hash": "99ffc93042110c87f153b49aab69a73a"
    }
  ],
  "policies": [
    {
      "tablename": "ai_chat_sessions",
      "policyname": "Students can create sessions",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "(auth.uid() = student_id)"
    },
    {
      "tablename": "ai_chat_sessions",
      "policyname": "Students can delete own sessions",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "DELETE",
      "qual": "(auth.uid() = student_id)",
      "with_check": null
    },
    {
      "tablename": "ai_chat_sessions",
      "policyname": "Students can update own sessions",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "UPDATE",
      "qual": "(auth.uid() = student_id)",
      "with_check": null
    },
    {
      "tablename": "ai_chat_sessions",
      "policyname": "Students can view own sessions",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "SELECT",
      "qual": "(auth.uid() = student_id)",
      "with_check": null
    },
    {
      "tablename": "ai_messages",
      "policyname": "Students can insert messages",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "(EXISTS ( SELECT 1\n   FROM ai_chat_sessions\n  WHERE ((ai_chat_sessions.id = ai_messages.session_id) AND (ai_chat_sessions.student_id = auth.uid()))))"
    },
    {
      "tablename": "ai_messages",
      "policyname": "Students can view own messages",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "SELECT",
      "qual": "(EXISTS ( SELECT 1\n   FROM ai_chat_sessions\n  WHERE ((ai_chat_sessions.id = ai_messages.session_id) AND (ai_chat_sessions.student_id = auth.uid()))))",
      "with_check": null
    },
    {
      "tablename": "categories",
      "policyname": "Authenticated users can read categories",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    },
    {
      "tablename": "conversations",
      "policyname": "Participants can update conversations",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "UPDATE",
      "qual": "((auth.uid() = student_id) OR (auth.uid() = teacher_id))",
      "with_check": null
    },
    {
      "tablename": "conversations",
      "policyname": "Participants can view conversations",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "SELECT",
      "qual": "((auth.uid() = student_id) OR (auth.uid() = teacher_id))",
      "with_check": null
    },
    {
      "tablename": "conversations",
      "policyname": "Students can create conversations",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "(auth.uid() = student_id)"
    },
    {
      "tablename": "direct_messages",
      "policyname": "Participants can send direct messages",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "((auth.uid() = sender_id) AND (EXISTS ( SELECT 1\n   FROM conversations\n  WHERE ((conversations.id = direct_messages.conversation_id) AND ((conversations.student_id = auth.uid()) OR (conversations.teacher_id = auth.uid()))))))"
    },
    {
      "tablename": "direct_messages",
      "policyname": "Participants can view direct messages",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "SELECT",
      "qual": "(EXISTS ( SELECT 1\n   FROM conversations\n  WHERE ((conversations.id = direct_messages.conversation_id) AND ((conversations.student_id = auth.uid()) OR (conversations.teacher_id = auth.uid())))))",
      "with_check": null
    },
    {
      "tablename": "direct_messages",
      "policyname": "Recipients can update read status",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "UPDATE",
      "qual": "(EXISTS ( SELECT 1\n   FROM conversations\n  WHERE ((conversations.id = direct_messages.conversation_id) AND ((conversations.student_id = auth.uid()) OR (conversations.teacher_id = auth.uid())))))",
      "with_check": null
    },
    {
      "tablename": "keywords",
      "policyname": "Authenticated users can read keywords",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    },
    {
      "tablename": "knowledge_entries",
      "policyname": "Authenticated users can read knowledge_entries",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    },
    {
      "tablename": "profiles",
      "policyname": "Anyone can view profiles",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    },
    {
      "tablename": "profiles",
      "policyname": "Users can update own profile",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "UPDATE",
      "qual": "(auth.uid() = id)",
      "with_check": null
    },
    {
      "tablename": "subject_info",
      "policyname": "Anyone can view subject info",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    },
    {
      "tablename": "subject_info",
      "policyname": "Teachers can delete subject info",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "DELETE",
      "qual": "(EXISTS ( SELECT 1\n   FROM subjects\n  WHERE ((subjects.id = subject_info.subject_id) AND (subjects.teacher_id = auth.uid()))))",
      "with_check": null
    },
    {
      "tablename": "subject_info",
      "policyname": "Teachers can insert subject info",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "(EXISTS ( SELECT 1\n   FROM subjects\n  WHERE ((subjects.id = subject_info.subject_id) AND (subjects.teacher_id = auth.uid()))))"
    },
    {
      "tablename": "subject_info",
      "policyname": "Teachers can update subject info",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "UPDATE",
      "qual": "(EXISTS ( SELECT 1\n   FROM subjects\n  WHERE ((subjects.id = subject_info.subject_id) AND (subjects.teacher_id = auth.uid()))))",
      "with_check": null
    },
    {
      "tablename": "subjects",
      "policyname": "Anyone can view subjects",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    },
    {
      "tablename": "subjects",
      "policyname": "Teachers can delete own subjects",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "DELETE",
      "qual": "(auth.uid() = teacher_id)",
      "with_check": null
    },
    {
      "tablename": "subjects",
      "policyname": "Teachers can insert own subjects",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "(auth.uid() = teacher_id)"
    },
    {
      "tablename": "subjects",
      "policyname": "Teachers can update own subjects",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "cmd": "UPDATE",
      "qual": "(auth.uid() = teacher_id)",
      "with_check": null
    },
    {
      "tablename": "ai_chat_sessions",
      "policyname": "session_create",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "((student_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'student'::text))"
    },
    {
      "tablename": "ai_chat_sessions",
      "policyname": "session_delete",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "DELETE",
      "qual": "((student_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'student'::text))",
      "with_check": null
    },
    {
      "tablename": "ai_chat_sessions",
      "policyname": "session_read",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "((student_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'student'::text))",
      "with_check": null
    },
    {
      "tablename": "ai_messages",
      "policyname": "ai_read",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "(EXISTS ( SELECT 1\n   FROM ai_chat_sessions s\n  WHERE ((s.id = ai_messages.session_id) AND (s.student_id = ( SELECT auth.uid() AS uid)))))",
      "with_check": null
    },
    {
      "tablename": "conversations",
      "policyname": "conversation_create",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "((student_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'student'::text) AND (student_id <> teacher_id) AND (EXISTS ( SELECT 1\n   FROM profiles p\n  WHERE ((p.id = conversations.teacher_id) AND (p.role = 'teacher'::text)))) AND ((subject_id IS NULL) OR (EXISTS ( SELECT 1\n   FROM subjects s\n  WHERE ((s.id = conversations.subject_id) AND (s.teacher_id = conversations.teacher_id))))))"
    },
    {
      "tablename": "conversations",
      "policyname": "conversation_read",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "((student_id = ( SELECT auth.uid() AS uid)) OR (teacher_id = ( SELECT auth.uid() AS uid)))",
      "with_check": null
    },
    {
      "tablename": "direct_messages",
      "policyname": "dm_create",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "((sender_id = ( SELECT auth.uid() AS uid)) AND ((length(btrim(content)) >= 1) AND (length(btrim(content)) <= 4000)) AND (NOT is_read) AND (EXISTS ( SELECT 1\n   FROM conversations c\n  WHERE ((c.id = direct_messages.conversation_id) AND ((c.student_id = ( SELECT auth.uid() AS uid)) OR (c.teacher_id = ( SELECT auth.uid() AS uid)))))))"
    },
    {
      "tablename": "direct_messages",
      "policyname": "dm_read",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "(EXISTS ( SELECT 1\n   FROM conversations c\n  WHERE ((c.id = direct_messages.conversation_id) AND ((c.student_id = ( SELECT auth.uid() AS uid)) OR (c.teacher_id = ( SELECT auth.uid() AS uid))))))",
      "with_check": null
    },
    {
      "tablename": "direct_messages",
      "policyname": "dm_read_status",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "UPDATE",
      "qual": "((sender_id <> ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1\n   FROM conversations c\n  WHERE ((c.id = direct_messages.conversation_id) AND ((c.student_id = ( SELECT auth.uid() AS uid)) OR (c.teacher_id = ( SELECT auth.uid() AS uid)))))))",
      "with_check": "((is_read = true) AND (sender_id <> ( SELECT auth.uid() AS uid)))"
    },
    {
      "tablename": "profiles",
      "policyname": "profile_edit",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "UPDATE",
      "qual": "(id = ( SELECT auth.uid() AS uid))",
      "with_check": "(id = ( SELECT auth.uid() AS uid))"
    },
    {
      "tablename": "profiles",
      "policyname": "profile_read",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "can_view_profile(id)",
      "with_check": null
    },
    {
      "tablename": "subject_info",
      "policyname": "info_read",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    },
    {
      "tablename": "subject_info",
      "policyname": "info_write",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "ALL",
      "qual": "((current_app_role() = 'teacher'::text) AND (EXISTS ( SELECT 1\n   FROM subjects s\n  WHERE ((s.id = subject_info.subject_id) AND (s.teacher_id = ( SELECT auth.uid() AS uid))))))",
      "with_check": "((current_app_role() = 'teacher'::text) AND (EXISTS ( SELECT 1\n   FROM subjects s\n  WHERE ((s.id = subject_info.subject_id) AND (s.teacher_id = ( SELECT auth.uid() AS uid))))))"
    },
    {
      "tablename": "subjects",
      "policyname": "subject_create",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "INSERT",
      "qual": null,
      "with_check": "((teacher_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'teacher'::text))"
    },
    {
      "tablename": "subjects",
      "policyname": "subject_delete",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "DELETE",
      "qual": "((teacher_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'teacher'::text))",
      "with_check": null
    },
    {
      "tablename": "subjects",
      "policyname": "subject_edit",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "UPDATE",
      "qual": "((teacher_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'teacher'::text))",
      "with_check": "((teacher_id = ( SELECT auth.uid() AS uid)) AND (current_app_role() = 'teacher'::text))"
    },
    {
      "tablename": "subjects",
      "policyname": "subject_read",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "cmd": "SELECT",
      "qual": "true",
      "with_check": null
    }
  ],
  "constraints": [
    {
      "table_name": "ai_chat_requests",
      "conname": "ai_chat_requests_message_check",
      "contype": "c",
      "definition": "CHECK (((length(message) >= 1) AND (length(message) <= 4000)))"
    },
    {
      "table_name": "ai_chat_requests",
      "conname": "ai_chat_requests_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (request_id)"
    },
    {
      "table_name": "ai_chat_requests",
      "conname": "ai_chat_requests_session_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (session_id) REFERENCES ai_chat_sessions(id) ON DELETE CASCADE"
    },
    {
      "table_name": "ai_chat_requests",
      "conname": "ai_chat_requests_status_check",
      "contype": "c",
      "definition": "CHECK ((status = ANY (ARRAY['pending'::text, 'complete'::text, 'failed'::text])))"
    },
    {
      "table_name": "ai_chat_requests",
      "conname": "ai_chat_requests_student_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (student_id) REFERENCES profiles(id)"
    },
    {
      "table_name": "ai_chat_sessions",
      "conname": "ai_chat_sessions_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (id)"
    },
    {
      "table_name": "ai_chat_sessions",
      "conname": "ai_chat_sessions_student_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE"
    },
    {
      "table_name": "ai_chat_sessions",
      "conname": "ai_chat_sessions_subject_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE"
    },
    {
      "table_name": "ai_messages",
      "conname": "ai_messages_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (id)"
    },
    {
      "table_name": "ai_messages",
      "conname": "ai_messages_role_check",
      "contype": "c",
      "definition": "CHECK ((role = ANY (ARRAY['user'::text, 'assistant'::text])))"
    },
    {
      "table_name": "ai_messages",
      "conname": "ai_messages_session_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (session_id) REFERENCES ai_chat_sessions(id) ON DELETE CASCADE"
    },
    {
      "table_name": "ai_usage_events",
      "conname": "ai_usage_events_student_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (student_id) REFERENCES profiles(id)"
    },
    {
      "table_name": "categories",
      "conname": "categories_category_name_key",
      "contype": "u",
      "definition": "UNIQUE (category_name)"
    },
    {
      "table_name": "categories",
      "conname": "categories_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (category_id)"
    },
    {
      "table_name": "conversations",
      "conname": "conversations_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (id)"
    },
    {
      "table_name": "conversations",
      "conname": "conversations_student_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE"
    },
    {
      "table_name": "conversations",
      "conname": "conversations_student_id_teacher_id_subject_id_key",
      "contype": "u",
      "definition": "UNIQUE (student_id, teacher_id, subject_id)"
    },
    {
      "table_name": "conversations",
      "conname": "conversations_subject_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL"
    },
    {
      "table_name": "conversations",
      "conname": "conversations_teacher_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (teacher_id) REFERENCES profiles(id) ON DELETE CASCADE"
    },
    {
      "table_name": "direct_messages",
      "conname": "direct_messages_conversation_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE"
    },
    {
      "table_name": "direct_messages",
      "conname": "direct_messages_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (id)"
    },
    {
      "table_name": "direct_messages",
      "conname": "direct_messages_sender_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE CASCADE"
    },
    {
      "table_name": "keywords",
      "conname": "keywords_entry_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (entry_id) REFERENCES knowledge_entries(entry_id)"
    },
    {
      "table_name": "keywords",
      "conname": "keywords_language_code_check",
      "contype": "c",
      "definition": "CHECK ((language_code = ANY (ARRAY['en'::text, 'th'::text, 'mm'::text])))"
    },
    {
      "table_name": "keywords",
      "conname": "keywords_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (keyword_id)"
    },
    {
      "table_name": "knowledge_entries",
      "conname": "knowledge_entries_category_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (category_id) REFERENCES categories(category_id)"
    },
    {
      "table_name": "knowledge_entries",
      "conname": "knowledge_entries_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (entry_id)"
    },
    {
      "table_name": "knowledge_entries",
      "conname": "knowledge_entries_status_check",
      "contype": "c",
      "definition": "CHECK ((status = ANY (ARRAY['active'::text, 'inactive'::text])))"
    },
    {
      "table_name": "profiles",
      "conname": "profiles_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE"
    },
    {
      "table_name": "profiles",
      "conname": "profiles_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (id)"
    },
    {
      "table_name": "profiles",
      "conname": "profiles_role_check",
      "contype": "c",
      "definition": "CHECK ((role = ANY (ARRAY['student'::text, 'teacher'::text])))"
    },
    {
      "table_name": "subject_info",
      "conname": "subject_info_category_check",
      "contype": "c",
      "definition": "CHECK ((category = ANY (ARRAY['exam'::text, 'room'::text, 'schedule'::text, 'announcement'::text, 'general'::text])))"
    },
    {
      "table_name": "subject_info",
      "conname": "subject_info_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (id)"
    },
    {
      "table_name": "subject_info",
      "conname": "subject_info_subject_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE"
    },
    {
      "table_name": "subjects",
      "conname": "subjects_pkey",
      "contype": "p",
      "definition": "PRIMARY KEY (id)"
    },
    {
      "table_name": "subjects",
      "conname": "subjects_teacher_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (teacher_id) REFERENCES profiles(id) ON DELETE CASCADE"
    },
    {
      "table_name": "subjects",
      "conname": "subjects_teacher_id_name_key",
      "contype": "u",
      "definition": "UNIQUE (teacher_id, name)"
    },
    {
      "table_name": "ai_chat_requests",
      "conname": "ai_chat_requests_message_check",
      "contype": "c",
      "definition": "CHECK ((((length(message) >= 1) AND (length(message) <= 4000)) AND (message ~ '[^[:space:]]'::text)))"
    },
    {
      "table_name": "ai_chat_requests",
      "conname": "ai_chat_requests_student_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE"
    },
    {
      "table_name": "ai_usage_events",
      "conname": "ai_usage_events_student_id_fkey",
      "contype": "f",
      "definition": "FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE"
    }
  ],
  "indexes": [
    {
      "tablename": "ai_chat_requests",
      "indexname": "ai_chat_requests_pkey",
      "indexdef": "CREATE UNIQUE INDEX ai_chat_requests_pkey ON public.ai_chat_requests USING btree (request_id)"
    },
    {
      "tablename": "ai_chat_requests",
      "indexname": "ai_requests_usage",
      "indexdef": "CREATE INDEX ai_requests_usage ON public.ai_chat_requests USING btree (student_id, started_at)"
    },
    {
      "tablename": "ai_chat_sessions",
      "indexname": "ai_chat_sessions_pkey",
      "indexdef": "CREATE UNIQUE INDEX ai_chat_sessions_pkey ON public.ai_chat_sessions USING btree (id)"
    },
    {
      "tablename": "ai_chat_sessions",
      "indexname": "idx_ai_sessions_student",
      "indexdef": "CREATE INDEX idx_ai_sessions_student ON public.ai_chat_sessions USING btree (student_id)"
    },
    {
      "tablename": "ai_chat_sessions",
      "indexname": "idx_ai_sessions_subject",
      "indexdef": "CREATE INDEX idx_ai_sessions_subject ON public.ai_chat_sessions USING btree (subject_id)"
    },
    {
      "tablename": "ai_messages",
      "indexname": "ai_messages_pkey",
      "indexdef": "CREATE UNIQUE INDEX ai_messages_pkey ON public.ai_messages USING btree (id)"
    },
    {
      "tablename": "ai_messages",
      "indexname": "idx_ai_messages_session",
      "indexdef": "CREATE INDEX idx_ai_messages_session ON public.ai_messages USING btree (session_id)"
    },
    {
      "tablename": "ai_usage_events",
      "indexname": "ai_usage_budget",
      "indexdef": "CREATE INDEX ai_usage_budget ON public.ai_usage_events USING btree (student_id, created_at)"
    },
    {
      "tablename": "categories",
      "indexname": "categories_category_name_key",
      "indexdef": "CREATE UNIQUE INDEX categories_category_name_key ON public.categories USING btree (category_name)"
    },
    {
      "tablename": "categories",
      "indexname": "categories_pkey",
      "indexdef": "CREATE UNIQUE INDEX categories_pkey ON public.categories USING btree (category_id)"
    },
    {
      "tablename": "conversations",
      "indexname": "conversations_pkey",
      "indexdef": "CREATE UNIQUE INDEX conversations_pkey ON public.conversations USING btree (id)"
    },
    {
      "tablename": "conversations",
      "indexname": "conversations_student_id_teacher_id_subject_id_key",
      "indexdef": "CREATE UNIQUE INDEX conversations_student_id_teacher_id_subject_id_key ON public.conversations USING btree (student_id, teacher_id, subject_id)"
    },
    {
      "tablename": "conversations",
      "indexname": "idx_conversations_student",
      "indexdef": "CREATE INDEX idx_conversations_student ON public.conversations USING btree (student_id)"
    },
    {
      "tablename": "conversations",
      "indexname": "idx_conversations_teacher",
      "indexdef": "CREATE INDEX idx_conversations_teacher ON public.conversations USING btree (teacher_id)"
    },
    {
      "tablename": "direct_messages",
      "indexname": "direct_messages_pkey",
      "indexdef": "CREATE UNIQUE INDEX direct_messages_pkey ON public.direct_messages USING btree (id)"
    },
    {
      "tablename": "direct_messages",
      "indexname": "idx_direct_messages_conversation",
      "indexdef": "CREATE INDEX idx_direct_messages_conversation ON public.direct_messages USING btree (conversation_id)"
    },
    {
      "tablename": "keywords",
      "indexname": "idx_keywords_entry",
      "indexdef": "CREATE INDEX idx_keywords_entry ON public.keywords USING btree (entry_id)"
    },
    {
      "tablename": "keywords",
      "indexname": "keywords_pkey",
      "indexdef": "CREATE UNIQUE INDEX keywords_pkey ON public.keywords USING btree (keyword_id)"
    },
    {
      "tablename": "knowledge_entries",
      "indexname": "idx_knowledge_category",
      "indexdef": "CREATE INDEX idx_knowledge_category ON public.knowledge_entries USING btree (category_id)"
    },
    {
      "tablename": "knowledge_entries",
      "indexname": "knowledge_entries_pkey",
      "indexdef": "CREATE UNIQUE INDEX knowledge_entries_pkey ON public.knowledge_entries USING btree (entry_id)"
    },
    {
      "tablename": "profiles",
      "indexname": "profiles_pkey",
      "indexdef": "CREATE UNIQUE INDEX profiles_pkey ON public.profiles USING btree (id)"
    },
    {
      "tablename": "subject_info",
      "indexname": "idx_subject_info_subject",
      "indexdef": "CREATE INDEX idx_subject_info_subject ON public.subject_info USING btree (subject_id)"
    },
    {
      "tablename": "subject_info",
      "indexname": "subject_info_pkey",
      "indexdef": "CREATE UNIQUE INDEX subject_info_pkey ON public.subject_info USING btree (id)"
    },
    {
      "tablename": "subjects",
      "indexname": "idx_subjects_teacher",
      "indexdef": "CREATE INDEX idx_subjects_teacher ON public.subjects USING btree (teacher_id)"
    },
    {
      "tablename": "subjects",
      "indexname": "subjects_pkey",
      "indexdef": "CREATE UNIQUE INDEX subjects_pkey ON public.subjects USING btree (id)"
    },
    {
      "tablename": "subjects",
      "indexname": "subjects_teacher_id_name_key",
      "indexdef": "CREATE UNIQUE INDEX subjects_teacher_id_name_key ON public.subjects USING btree (teacher_id, name)"
    }
  ],
  "triggers": [
    {
      "relname": "direct_messages",
      "tgname": "dm_touch",
      "definition": "CREATE TRIGGER dm_touch AFTER INSERT ON public.direct_messages FOR EACH ROW EXECUTE FUNCTION touch_conversation()"
    },
    {
      "relname": "users",
      "tgname": "on_auth_user_created",
      "definition": "CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user()"
    }
  ]
}$reference$::jsonb; actual jsonb; item jsonb; rec record; already_recorded boolean;
BEGIN
 IF to_regclass('supabase_migrations.schema_migrations') IS NOT NULL THEN
  EXECUTE $history$SELECT EXISTS(SELECT 1 FROM supabase_migrations.schema_migrations m WHERE version::text='005' OR to_jsonb(m)->>'name' IN ('phase1_security_patch','005_phase1_security_patch'))$history$ INTO already_recorded;
  IF already_recorded THEN RAISE EXCEPTION '005 already recorded; inspect history rather than rerunning'; END IF;
 END IF;
 IF current_setting('server_version_num')::int/10000 NOT IN (17,19) THEN RAISE EXCEPTION '005 tested catalog majors are 17 and 19: inspect live version'; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname IN ('anon','authenticated') AND (rolsuper OR rolbypassrls)) THEN RAISE EXCEPTION 'Unsafe API role flags'; END IF;
 IF pg_has_role('anon','pg_maintain','USAGE') OR pg_has_role('authenticated','pg_maintain','USAGE') OR pg_has_role('service_role','pg_maintain','USAGE') THEN RAISE EXCEPTION 'API role inherits global pg_maintain; review membership before 005'; END IF;
 IF EXISTS(SELECT 1 FROM pg_class c WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('ai_chat_requests','ai_chat_sessions','ai_messages','ai_usage_events','categories','conversations','direct_messages','keywords','knowledge_entries','profiles','subject_info','subjects') AND (c.relkind<>'r' OR c.relforcerowsecurity OR pg_has_role('anon',c.relowner,'USAGE') OR pg_has_role('authenticated',c.relowner,'USAGE'))) THEN RAISE EXCEPTION 'Unexpected table kind, FORCE RLS or API ownership'; END IF;
 SELECT jsonb_agg(to_jsonb(x) ORDER BY table_name,position) INTO actual FROM (
 SELECT c.relname AS table_name,a.attnum AS position,a.attname,format_type(a.atttypid,a.atttypmod) AS type,a.attnotnull,a.attidentity,a.attgenerated,pg_get_expr(d.adbin,d.adrelid) AS default_expr FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped LEFT JOIN pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('ai_chat_requests','ai_chat_sessions','ai_messages','ai_usage_events','categories','conversations','direct_messages','keywords','knowledge_entries','profiles','subject_info','subjects')) x;
 SELECT jsonb_agg(value - 'position' ORDER BY value->>'table_name',(value->>'position')::int) INTO actual FROM jsonb_array_elements(actual);
 IF actual IS DISTINCT FROM ref->'columns' THEN RAISE EXCEPTION 'Unexpected columns/types/defaults: compare patch preflight'; END IF;
 IF EXISTS(SELECT 1 FROM pg_proc WHERE pronamespace='public'::regnamespace AND prosecdef AND proname NOT IN ('current_app_role','can_view_profile','handle_new_user','touch_conversation','claim_ai_request','finish_ai_request')) THEN RAISE EXCEPTION 'Additional SECURITY DEFINER routine requires review'; END IF;
 -- Existing function sources must be a supported supplied version, not unknown code.
 FOR rec IN SELECT p.*,pg_get_function_identity_arguments(p.oid) AS args,pg_get_function_result(p.oid) AS result,md5(pg_get_functiondef(p.oid)) AS definition_hash FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname IN ('current_app_role','can_view_profile','handle_new_user','touch_conversation','claim_ai_request','finish_ai_request') LOOP
  IF rec.proowner IS DISTINCT FROM (SELECT relowner FROM pg_class WHERE oid='public.profiles'::regclass) THEN RAISE EXCEPTION 'Unexpected definer owner: %',rec.proname; END IF;
  IF pg_has_role('anon',rec.proowner,'USAGE') OR pg_has_role('authenticated',rec.proowner,'USAGE') THEN RAISE EXCEPTION 'Untrusted function owner'; END IF;
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(ref->'functions') f WHERE f->>'proname'=rec.proname AND f->>'args'=rec.args AND f->>'result'=rec.result AND f->>'definition_hash'=rec.definition_hash) THEN RAISE EXCEPTION 'Unverified function definition/signature: %',rec.proname; END IF;
 END LOOP;
 IF (SELECT count(*) FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname IN ('current_app_role','can_view_profile','handle_new_user','touch_conversation','claim_ai_request','finish_ai_request'))<>6 THEN RAISE EXCEPTION 'Missing or overloaded 004 functions'; END IF;
 FOR rec IN SELECT conrelid::regclass::text AS table_name,conname,contype,pg_get_constraintdef(oid) AS definition,convalidated FROM pg_constraint WHERE contype<>'n' AND conrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace AND relname IN ('ai_chat_requests','ai_chat_sessions','ai_messages','ai_usage_events','categories','conversations','direct_messages','keywords','knowledge_entries','profiles','subject_info','subjects')) LOOP
  IF NOT rec.convalidated OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(ref->'constraints') x WHERE x->>'table_name'=rec.table_name AND x->>'conname'=rec.conname AND x->>'contype'=rec.contype::text AND x->>'definition'=rec.definition) THEN RAISE EXCEPTION 'Unexpected constraint: %.%',rec.table_name,rec.conname; END IF;
 END LOOP;
 FOR item IN SELECT value FROM jsonb_array_elements(ref->'constraints') LOOP
  IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass('public.'||(item->>'table_name')) AND conname=item->>'conname') THEN RAISE EXCEPTION 'Missing baseline constraint: %',item->>'conname'; END IF;
 END LOOP;
 FOR rec IN SELECT tablename,indexname,indexdef FROM pg_indexes WHERE schemaname='public' AND tablename IN ('ai_chat_requests','ai_chat_sessions','ai_messages','ai_usage_events','categories','conversations','direct_messages','keywords','knowledge_entries','profiles','subject_info','subjects') LOOP
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(ref->'indexes') x WHERE x->>'tablename'=rec.tablename AND x->>'indexname'=rec.indexname AND x->>'indexdef'=rec.indexdef) THEN RAISE EXCEPTION 'Unexpected index: %',rec.indexname; END IF;
 END LOOP;
 FOR item IN SELECT value FROM jsonb_array_elements(ref->'indexes') WHERE value->>'indexname' NOT IN ('ai_requests_usage','ai_usage_budget') LOOP
  IF to_regclass('public.'||(item->>'indexname')) IS NULL THEN RAISE EXCEPTION 'Missing baseline index: %',item->>'indexname'; END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM pg_index WHERE indrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace AND relname IN ('ai_chat_requests','ai_chat_sessions','ai_messages','ai_usage_events','categories','conversations','direct_messages','keywords','knowledge_entries','profiles','subject_info','subjects')) AND (NOT indisvalid OR NOT indisready)) THEN RAISE EXCEPTION 'Invalid/incomplete index'; END IF;
 FOR rec IN SELECT tablename,policyname,permissive,roles,cmd,qual,with_check FROM pg_policies WHERE schemaname='public' AND tablename IN ('ai_chat_requests','ai_chat_sessions','ai_messages','ai_usage_events','categories','conversations','direct_messages','keywords','knowledge_entries','profiles','subject_info','subjects') LOOP
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(ref->'policies') x WHERE x=to_jsonb(rec)) THEN RAISE EXCEPTION 'Unverified policy: %.%',rec.tablename,rec.policyname; END IF;
 END LOOP;
 FOR rec IN SELECT c.relname,t.tgname,pg_get_triggerdef(t.oid) AS definition,t.tgenabled FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid WHERE NOT t.tgisinternal AND (t.tgrelid='auth.users'::regclass OR t.tgrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace AND relname IN ('ai_chat_requests','ai_chat_sessions','ai_messages','ai_usage_events','categories','conversations','direct_messages','keywords','knowledge_entries','profiles','subject_info','subjects'))) LOOP
  IF rec.tgenabled NOT IN ('O','A') OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(ref->'triggers') x WHERE x->>'relname'=rec.relname AND x->>'tgname'=rec.tgname AND x->>'definition'=rec.definition) THEN RAISE EXCEPTION 'Unexpected trigger: %.%',rec.relname,rec.tgname; END IF;
 END LOOP;
 IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='auth.users'::regclass AND tgname='on_auth_user_created' AND tgfoid='public.handle_new_user()'::regprocedure AND tgenabled IN ('O','A')) THEN RAISE EXCEPTION 'Missing signup trigger'; END IF;
 IF EXISTS(SELECT 1 FROM public.ai_chat_requests r LEFT JOIN public.profiles p ON p.id=r.student_id LEFT JOIN public.ai_chat_sessions ss ON ss.id=r.session_id WHERE p.id IS NULL OR ss.id IS NULL OR r.student_id IS DISTINCT FROM ss.student_id OR r.message !~ '[^[:space:]]') THEN RAISE EXCEPTION 'Existing request data violates target integrity; preserve and investigate'; END IF;
END $guard$;
CREATE TEMP TABLE phase1_005_preservation(table_name text PRIMARY KEY,records bigint,content_hash text) ON COMMIT DROP;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'ai_chat_requests',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.ai_chat_requests t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'ai_chat_sessions',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.ai_chat_sessions t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'ai_messages',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.ai_messages t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'ai_usage_events',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.ai_usage_events t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'categories',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.categories t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'conversations',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.conversations t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'direct_messages',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.direct_messages t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'keywords',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.keywords t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'knowledge_entries',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.knowledge_entries t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'profiles',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.profiles t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'subject_info',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.subject_info t;
INSERT INTO pg_temp.phase1_005_preservation SELECT 'subjects',count(*),md5(string_agg(md5(to_jsonb(t)::text),'|' ORDER BY md5(to_jsonb(t)::text))) FROM public.subjects t;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.categories)<>8 OR (SELECT md5(string_agg(to_jsonb(t)::text,'|' ORDER BY category_id)) FROM public.categories t) IS DISTINCT FROM '703e6715e1a16797c4e697e318824921' THEN RAISE EXCEPTION 'Knowledge baseline mismatch: categories'; END IF;
 IF (SELECT count(*) FROM public.knowledge_entries)<>40 OR (SELECT md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id)) FROM public.knowledge_entries t) IS DISTINCT FROM 'c9b475c59a09792a2d817252682aa781' THEN RAISE EXCEPTION 'Knowledge baseline mismatch: knowledge_entries'; END IF;
 IF (SELECT count(*) FROM public.keywords)<>303 OR (SELECT md5(string_agg(to_jsonb(t)::text,'|' ORDER BY keyword_id)) FROM public.keywords t) IS DISTINCT FROM '6afe565a9ea425b195280bde28b4a308' THEN RAISE EXCEPTION 'Knowledge baseline mismatch: keywords'; END IF;
END $$;
-- Exported service-role grants include unnecessary whole-table operations.
-- Keep data privileges needed by existing trusted server workflows; owner retains
-- administrative control. Column REFERENCES is independent of the table grant.
DO $service_acl$ DECLARE t text; cols text; BEGIN
 FOREACH t IN ARRAY ARRAY['profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events'] LOOP
  EXECUTE format('REVOKE TRUNCATE,REFERENCES,TRIGGER,MAINTAIN ON TABLE public.%I FROM service_role',t);
  SELECT string_agg(quote_ident(attname),',') INTO cols FROM pg_attribute
   WHERE attrelid=format('public.%I',t)::regclass AND attnum>0 AND NOT attisdropped;
  EXECUTE format('REVOKE REFERENCES (%s) ON TABLE public.%I FROM service_role',cols,t);
 END LOOP;
END $service_acl$;
-- Knowledge is read-only for API/server roles in Phase 1. RLS does not govern
-- TRUNCATE or MAINTAIN; clear table AND residual column/default grants explicitly.
-- Existing/future object default ACLs are inspected, not changed schema-wide here.
DO $knowledge_acl$ DECLARE t text; cols text; seq_name text; id_column text; BEGIN
 FOREACH t IN ARRAY ARRAY['categories','knowledge_entries','keywords'] LOOP
  EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC,anon,authenticated,service_role',t);
  SELECT string_agg(quote_ident(attname),',') INTO cols FROM pg_attribute
   WHERE attrelid=format('public.%I',t)::regclass AND attnum>0 AND NOT attisdropped;
  EXECUTE format('REVOKE ALL (%s) ON TABLE public.%I FROM PUBLIC,anon,authenticated,service_role',cols,t);
  EXECUTE format('GRANT SELECT ON TABLE public.%I TO authenticated,service_role',t);
  id_column := CASE t WHEN 'categories' THEN 'category_id' WHEN 'knowledge_entries' THEN 'entry_id' ELSE 'keyword_id' END;
  seq_name := pg_get_serial_sequence(format('public.%I',t),id_column);
  IF seq_name IS NULL THEN RAISE EXCEPTION 'Missing expected knowledge identity sequence: %',t; END IF;
  EXECUTE format('REVOKE ALL ON SEQUENCE %s FROM PUBLIC,anon,authenticated,service_role',seq_name);
 END LOOP;
END $knowledge_acl$;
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

CREATE OR REPLACE FUNCTION public.current_app_role() RETURNS text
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
CREATE OR REPLACE FUNCTION public.can_view_profile(target uuid) RETURNS boolean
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
CREATE OR REPLACE FUNCTION public.touch_conversation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN UPDATE public.conversations SET updated_at=now() WHERE id=NEW.conversation_id; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.touch_conversation() FROM PUBLIC,anon,authenticated,service_role;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.direct_messages'::regclass AND tgname='dm_touch') THEN CREATE TRIGGER dm_touch AFTER INSERT ON public.direct_messages FOR EACH ROW EXECUTE FUNCTION public.touch_conversation(); END IF; END $$;
-- Existing ledger tables are retained, including every row and duplicate usage event.
DO $$ DECLARE t text; cols text; BEGIN
 FOREACH t IN ARRAY ARRAY['ai_chat_requests','ai_usage_events'] LOOP
 EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC,anon,authenticated,service_role',t);
 SELECT string_agg(quote_ident(attname),',') INTO cols FROM pg_attribute WHERE attrelid=format('public.%I',t)::regclass AND attnum>0 AND NOT attisdropped;
 EXECUTE format('REVOKE ALL (%s) ON TABLE public.%I FROM PUBLIC,anon,authenticated,service_role',cols,t);
 END LOOP;
END $$;
GRANT SELECT(request_id,attempt_id,status),UPDATE(status) ON public.ai_chat_requests TO service_role;
-- Only known FK definitions passed the guard; preserve names and change deletion action.
DO $$ DECLARE c record; BEGIN
 FOR c IN SELECT co.oid,co.conname,co.conrelid::regclass AS tbl,co.confdeltype FROM pg_constraint co WHERE co.contype='f' AND co.conrelid IN ('public.ai_chat_requests'::regclass,'public.ai_usage_events'::regclass) LOOP
 IF c.confdeltype='a' THEN
 EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I',c.tbl,c.conname);
 EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY(student_id) REFERENCES public.profiles(id) ON DELETE CASCADE',c.tbl,c.conname);
 END IF;
 END LOOP;
 IF (SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid='public.ai_chat_requests'::regclass AND conname='ai_chat_requests_message_check') IS DISTINCT FROM $check$CHECK (((length(message) >= 1) AND (length(message) <= 4000) AND (message ~ '[^[:space:]]'::text)))$check$ THEN
 ALTER TABLE public.ai_chat_requests DROP CONSTRAINT ai_chat_requests_message_check;
 ALTER TABLE public.ai_chat_requests ADD CONSTRAINT ai_chat_requests_message_check CHECK(length(message) BETWEEN 1 AND 4000 AND message ~ '[^[:space:]]');
 END IF;
END $$;
CREATE INDEX IF NOT EXISTS ai_requests_usage ON public.ai_chat_requests(student_id,started_at);
CREATE INDEX IF NOT EXISTS ai_usage_budget ON public.ai_usage_events(student_id,created_at);
COMMENT ON TABLE public.ai_chat_requests IS 'Private idempotency ledger; contains chat text. Cascades with session/account deletion. Retain replay protection for session lifetime.';
COMMENT ON TABLE public.ai_usage_events IS 'Private usage metadata; survives session deletion, cascades with account deletion. No automated purge in 005.';
CREATE OR REPLACE FUNCTION public.claim_ai_request(p_request uuid,p_session uuid,p_message text,p_attempt uuid) RETURNS jsonb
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
 INSERT INTO public.ai_messages(session_id,role,content,created_at) VALUES(r.session_id,'user',r.message,clock_timestamp()) RETURNING * INTO u;
 INSERT INTO public.ai_messages(session_id,role,content,needs_teacher,created_at) VALUES(r.session_id,'assistant',p_text,p_needs_teacher,greatest(clock_timestamp(),u.created_at+interval '1 microsecond')) RETURNING * INTO a;
 UPDATE public.ai_chat_sessions SET updated_at=now(),title=CASE WHEN title='New Chat' THEN left(r.message,50) ELSE title END WHERE id=r.session_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'session missing'; END IF;
 result=jsonb_build_object('content',p_text,'needsTeacher',p_needs_teacher,'userMessage',to_jsonb(u),'assistantMessage',to_jsonb(a));
 UPDATE public.ai_chat_requests SET status='complete',response=result WHERE request_id=p_request;
 RETURN result; END $$;
REVOKE ALL ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.finish_ai_request(uuid,uuid,text,boolean) TO service_role;
-- Commit only if effective permissions, policy set, RLS and definer configuration
-- meet the target. This also catches unexpected inherited role privileges.
DO $verify$ BEGIN
 IF EXISTS(SELECT 1 FROM (WITH knowledge AS (SELECT c.oid,c.relname FROM pg_class c WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('categories','knowledge_entries','keywords')),
privileges AS (
 SELECT k.relname AS object,r.role,p.privilege,
   (p.privilege='SELECT' AND r.role IN ('authenticated','service_role')) AS expected,
   has_table_privilege(r.role,k.oid,p.privilege) AS actual
 FROM knowledge k CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(role)
 CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) p(privilege)
 UNION ALL
 SELECT k.relname||'.'||a.attname,r.role,p.privilege,
   (p.privilege='SELECT' AND r.role IN ('authenticated','service_role')),
   has_column_privilege(r.role,k.oid,a.attnum,p.privilege)
 FROM knowledge k JOIN pg_attribute a ON a.attrelid=k.oid AND a.attnum>0 AND NOT a.attisdropped
 CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(role)
 CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE'),('REFERENCES')) p(privilege)
 UNION ALL
 SELECT k.relname||'.identity_sequence',r.role,p.privilege,false,
   has_sequence_privilege(r.role,pg_get_serial_sequence('public.'||k.relname,CASE k.relname WHEN 'categories' THEN 'category_id' WHEN 'knowledge_entries' THEN 'entry_id' ELSE 'keyword_id' END),p.privilege)
 FROM knowledge k CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(role)
 CROSS JOIN (VALUES ('SELECT'),('USAGE'),('UPDATE')) p(privilege)
)
SELECT object,role,privilege,expected,actual,CASE WHEN actual IS NOT DISTINCT FROM expected THEN 'PASS' ELSE 'FAIL' END AS result FROM privileges) q WHERE q.result='FAIL') THEN RAISE EXCEPTION '005 knowledge privilege postcondition failed'; END IF;
 IF EXISTS(SELECT 1 FROM (WITH expected(table_name,policy_name) AS (VALUES ('profiles','profile_read'),('profiles','profile_edit'),('subjects','subject_read'),('subjects','subject_create'),('subjects','subject_edit'),('subjects','subject_delete'),('subject_info','info_read'),('subject_info','info_write'),('ai_chat_sessions','session_read'),('ai_chat_sessions','session_create'),('ai_chat_sessions','session_delete'),('ai_messages','ai_read'),('conversations','conversation_read'),('conversations','conversation_create'),('direct_messages','dm_read'),('direct_messages','dm_create'),('direct_messages','dm_read_status')), actual AS (
 SELECT tablename::text AS table_name,policyname::text AS policy_name,roles FROM pg_policies WHERE schemaname='public' AND tablename IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events'))
SELECT 'POST13_POLICY_SET' AS check_id,COALESCE(e.table_name,a.table_name) AS table_name,COALESCE(e.policy_name,a.policy_name) AS policy_name,
 CASE WHEN e.policy_name IS NULL THEN 'FAIL: unexpected policy' WHEN a.policy_name IS NULL THEN 'FAIL: missing policy' WHEN a.roles::text<>'{authenticated}' THEN 'FAIL: wrong roles' ELSE 'PASS' END AS result
 FROM expected e FULL JOIN actual a USING(table_name,policy_name) ORDER BY table_name,policy_name) q WHERE q.result LIKE 'FAIL%') THEN RAISE EXCEPTION '005 effective security postcondition failed: inspect inherited grants/roles'; END IF;
 IF EXISTS(SELECT 1 FROM (WITH expected(signature,auth_exec,service_exec) AS (VALUES
 ('current_app_role()',true,false),('can_view_profile(uuid)',true,false),('claim_ai_request(uuid,uuid,text,uuid)',true,false),('finish_ai_request(uuid,uuid,text,boolean)',false,true),('handle_new_user()',false,false),('touch_conversation()',false,false))
SELECT 'POST14_FUNCTION_SECURITY' AS check_id,e.signature,
 CASE WHEN p.oid IS NULL THEN 'FAIL: missing function' WHEN pg_has_role('anon',p.proowner,'USAGE') OR pg_has_role('authenticated',p.proowner,'USAGE') THEN 'FAIL: untrusted definer owner' WHEN NOT p.prosecdef OR NOT (COALESCE(p.proconfig,ARRAY[]::text[]) @> ARRAY['search_path=""']) THEN 'FAIL: unsafe definer config'
 WHEN has_function_privilege('anon',p.oid,'EXECUTE') OR has_function_privilege('authenticated',p.oid,'EXECUTE')<>e.auth_exec OR has_function_privilege('service_role',p.oid,'EXECUTE')<>e.service_exec THEN 'FAIL: execution ACL'
 ELSE 'PASS' END AS result
 FROM expected e LEFT JOIN pg_proc p ON p.oid=to_regprocedure('public.'||e.signature) ORDER BY e.signature) q WHERE q.result LIKE 'FAIL%') THEN RAISE EXCEPTION '005 effective security postcondition failed: inspect inherited grants/roles'; END IF;
 IF EXISTS(SELECT 1 FROM (WITH columns AS (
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
 CASE WHEN has_column_privilege(role,attrelid,attnum,privilege)=expected THEN 'PASS' ELSE 'FAIL' END AS result FROM matrix ORDER BY role,relname,attname,privilege) q WHERE q.result LIKE 'FAIL%') THEN RAISE EXCEPTION '005 effective security postcondition failed: inspect inherited grants/roles'; END IF;
 IF EXISTS(SELECT 1 FROM (WITH objects AS (SELECT oid,relname FROM pg_class WHERE relnamespace='public'::regnamespace AND relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events')),
checks AS (SELECT o.*,r.role,p.privilege,(r.role='authenticated' AND p.privilege='DELETE' AND o.relname IN ('subjects','subject_info','ai_chat_sessions')) AS expected
FROM objects o CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(role) CROSS JOIN (VALUES ('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) p(privilege) WHERE r.role<>'service_role' OR p.privilege<>'DELETE')
SELECT 'POST17_TABLE_EFFECTIVE_ACL' AS check_id,role,relname,privilege,expected,CASE WHEN privilege='REFERENCES' THEN has_any_column_privilege(role,oid,privilege) ELSE has_table_privilege(role,oid,privilege) END AS actual,
 CASE WHEN (CASE WHEN privilege='REFERENCES' THEN has_any_column_privilege(role,oid,privilege) ELSE has_table_privilege(role,oid,privilege) END)=expected THEN 'PASS' ELSE 'FAIL' END AS result FROM checks ORDER BY role,relname,privilege) q WHERE q.result LIKE 'FAIL%') THEN RAISE EXCEPTION '005 effective security postcondition failed: inspect inherited grants/roles'; END IF;
 IF EXISTS(SELECT 1 FROM (SELECT 'POST18_RLS' AS check_id,relname,CASE WHEN relrowsecurity AND NOT relforcerowsecurity THEN 'PASS' ELSE 'FAIL' END AS result FROM pg_class
WHERE relnamespace='public'::regnamespace AND relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events') ORDER BY relname) q WHERE q.result LIKE 'FAIL%') THEN RAISE EXCEPTION '005 effective security postcondition failed: inspect inherited grants/roles'; END IF;
 IF EXISTS(SELECT 1 FROM (SELECT 'POST19_API_ROLE_FLAGS' AS check_id,rolname,CASE WHEN rolsuper OR rolbypassrls THEN 'FAIL: API role bypasses RLS' ELSE 'PASS' END AS result FROM pg_roles WHERE rolname IN ('anon','authenticated')) q WHERE q.result LIKE 'FAIL%') THEN RAISE EXCEPTION '005 effective security postcondition failed: inspect inherited grants/roles'; END IF;
 IF EXISTS(SELECT 1 FROM (SELECT 'POST20_API_TABLE_OWNERSHIP' AS check_id,r.role,c.relname,CASE WHEN pg_has_role(r.role,c.relowner,'USAGE') THEN 'FAIL: API role inherits owner' ELSE 'PASS' END AS result
FROM pg_class c CROSS JOIN (VALUES ('anon'),('authenticated')) r(role) WHERE c.relnamespace='public'::regnamespace AND c.relname IN ('profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','ai_chat_requests','ai_usage_events') ORDER BY r.role,c.relname) q WHERE q.result LIKE 'FAIL%') THEN RAISE EXCEPTION '005 effective security postcondition failed: inspect inherited grants/roles'; END IF;
END $verify$;
DO $$ DECLARE t text; n bigint; h text; before record; BEGIN
 FOR before IN SELECT * FROM pg_temp.phase1_005_preservation LOOP
 EXECUTE format('SELECT count(*),md5(string_agg(md5(to_jsonb(t)::text),''|'' ORDER BY md5(to_jsonb(t)::text))) FROM public.%I t',before.table_name) INTO n,h;
 IF n IS DISTINCT FROM before.records OR h IS DISTINCT FROM before.content_hash THEN RAISE EXCEPTION '005 preservation failure: %',before.table_name; END IF;
 END LOOP;
END $$;
COMMIT;
