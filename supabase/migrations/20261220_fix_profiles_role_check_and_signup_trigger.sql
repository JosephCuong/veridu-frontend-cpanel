-- Fix profiles_role_check mismatch with handle_new_user() trigger & auth API routes
-- Previously profiles_role_check only allowed ('student','teacher','admin') while handle_new_user() inserted 'Học Viên',
-- causing HTTP 500 (SQLSTATE 23514) on all new email signups and first-time Google OAuth logins.

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check CHECK (
    role = ANY (ARRAY[
      'student'::text,
      'teacher'::text,
      'catechist'::text,
      'instructor'::text,
      'author'::text,
      'admin'::text,
      'super_admin'::text,
      'Học Viên'::text,
      'Giáo Lý Viên'::text,
      'Giảng Viên'::text,
      'Quản Trị Viên'::text,
      'Người Đóng Góp'::text,
      'Học Giả VERIDU'::text
    ])
  );

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  meta jsonb := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  v_full_name text := COALESCE(
    NULLIF(TRIM(meta->>'full_name'), ''),
    NULLIF(TRIM(meta->>'name'), ''),
    NULLIF(TRIM(meta->>'displayName'), ''),
    split_part(COALESCE(NEW.email, ''), '@', 1)
  );
  v_christian_name text := COALESCE(
    NULLIF(TRIM(meta->>'christian_name'), ''),
    NULLIF(TRIM(meta->>'christianName'), ''),
    ''
  );
  v_parish text := COALESCE(NULLIF(TRIM(meta->>'parish'), ''), '');
  v_diocese text := COALESCE(NULLIF(TRIM(meta->>'diocese'), ''), '');
  v_vocation text := COALESCE(NULLIF(TRIM(meta->>'vocation'), ''), 'layperson');
  v_avatar text := COALESCE(
    NULLIF(TRIM(meta->>'avatar_url'), ''),
    NULLIF(TRIM(meta->>'picture'), ''),
    ''
  );
BEGIN
  INSERT INTO public.profiles (
    id, email, full_name, christian_name, parish, diocese, vocation,
    avatar_url, role, points, manna, streak, current_title, badges, profile_completed
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    v_full_name,
    v_christian_name,
    v_parish,
    v_diocese,
    v_vocation,
    v_avatar,
    'student',
    100,
    100,
    1,
    'NGƯỜI TÌM HIỂU',
    '["tan_tong"]'::jsonb,
    (v_christian_name <> '' OR v_parish <> '' OR v_diocese <> '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    RETURN NEW;
END;
$function$;
