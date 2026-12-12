-- ============================================================================
-- VERIDU Quiz Arena & GLV (Catechist) RBAC Hardening Migration
-- Date: 2026-12-12
-- Fixes:
--   1. Create public.is_quiz_manager() (SECURITY INVOKER) for Admin + GLV/Instructor
--   2. Grant quiz.manage permission to catechist & instructor roles
--   3. Harden RLS on public.catechism_quiz_bank, public.quiz_rooms, public.quiz_attempts
--   4. Add quiz_rooms.is_locked and expand quiz_rooms_status_check to match live flow
--   5. Normalize legacy 'Thường' difficulty to 'Trung Bình' and remove exact duplicate question
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_quiz_manager()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND LOWER(COALESCE(p.role, '')) IN (
          'giáo lý viên',
          'catechist',
          'giảng viên thần học',
          'instructor'
        )
    )
    OR EXISTS (
      SELECT 1
      FROM public.user_roles ur
      WHERE ur.user_id = (SELECT auth.uid())
        AND ur.role_id IN ('catechist', 'instructor')
    )
    OR EXISTS (
      SELECT 1
      FROM public.user_roles ur
      JOIN public.role_permissions rp ON rp.role_id = ur.role_id
      WHERE ur.user_id = (SELECT auth.uid())
        AND rp.permission_id = 'quiz.manage'
    );
$$;

-- 2. Grant quiz.manage to catechist & instructor
INSERT INTO public.role_permissions (role_id, permission_id)
VALUES
  ('catechist', 'quiz.manage'),
  ('instructor', 'quiz.manage')
ON CONFLICT DO NOTHING;

-- 3. Update quiz_rooms schema & status check constraint
ALTER TABLE public.quiz_rooms
  ADD COLUMN IF NOT EXISTS is_locked boolean NOT NULL DEFAULT false;

ALTER TABLE public.quiz_rooms
  DROP CONSTRAINT IF EXISTS quiz_rooms_status_check;

ALTER TABLE public.quiz_rooms
  ADD CONSTRAINT quiz_rooms_status_check
  CHECK (
    status = ANY (
      ARRAY[
        'waiting'::text,
        'playing'::text,
        'question_active'::text,
        'showing_answer'::text,
        'leaderboard'::text,
        'finished'::text,
        'ended'::text
      ]
    )
  );

-- 4. Harden RLS on public.catechism_quiz_bank
DROP POLICY IF EXISTS "Public Read Quiz Bank" ON public.catechism_quiz_bank;
DROP POLICY IF EXISTS "Allow Insert Quiz Bank" ON public.catechism_quiz_bank;
DROP POLICY IF EXISTS "Allow Update Quiz Bank" ON public.catechism_quiz_bank;
DROP POLICY IF EXISTS "Allow Delete Quiz Bank" ON public.catechism_quiz_bank;
DROP POLICY IF EXISTS "Public Read Published Quiz Bank" ON public.catechism_quiz_bank;
DROP POLICY IF EXISTS "Quiz Managers Insert Quiz Bank" ON public.catechism_quiz_bank;
DROP POLICY IF EXISTS "Quiz Managers Update Quiz Bank" ON public.catechism_quiz_bank;
DROP POLICY IF EXISTS "Admin Delete Quiz Bank" ON public.catechism_quiz_bank;

CREATE POLICY "Public Read Published Quiz Bank"
  ON public.catechism_quiz_bank
  FOR SELECT
  USING (status = 'published' OR (SELECT public.is_quiz_manager()));

CREATE POLICY "Quiz Managers Insert Quiz Bank"
  ON public.catechism_quiz_bank
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.is_quiz_manager())
    AND title IS NOT NULL
    AND length(trim(title)) > 0
  );

CREATE POLICY "Quiz Managers Update Quiz Bank"
  ON public.catechism_quiz_bank
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_quiz_manager()))
  WITH CHECK (
    (SELECT public.is_quiz_manager())
    AND title IS NOT NULL
    AND length(trim(title)) > 0
  );

CREATE POLICY "Admin Delete Quiz Bank"
  ON public.catechism_quiz_bank
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- 5. Harden RLS on public.quiz_rooms
DROP POLICY IF EXISTS "Public Read Quiz Rooms" ON public.quiz_rooms;
DROP POLICY IF EXISTS "Allow Insert Quiz Rooms" ON public.quiz_rooms;
DROP POLICY IF EXISTS "Allow Update Quiz Rooms" ON public.quiz_rooms;
DROP POLICY IF EXISTS "Allow Delete Quiz Rooms" ON public.quiz_rooms;
DROP POLICY IF EXISTS "Quiz Managers Insert Quiz Rooms" ON public.quiz_rooms;
DROP POLICY IF EXISTS "Host Or Admin Update Quiz Rooms" ON public.quiz_rooms;
DROP POLICY IF EXISTS "Host Or Admin Delete Quiz Rooms" ON public.quiz_rooms;

CREATE POLICY "Public Read Quiz Rooms"
  ON public.quiz_rooms
  FOR SELECT
  USING (true);

CREATE POLICY "Quiz Managers Insert Quiz Rooms"
  ON public.quiz_rooms
  FOR INSERT
  TO authenticated
  WITH CHECK (
    room_code IS NOT NULL
    AND length(trim(room_code)) > 0
    AND (
      (SELECT public.is_quiz_manager())
      AND (
        (SELECT auth.uid()) = host_id
        OR (SELECT auth.uid()) = created_by
        OR (SELECT public.is_admin())
      )
    )
  );

CREATE POLICY "Host Or Admin Update Quiz Rooms"
  ON public.quiz_rooms
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = host_id
    OR (SELECT auth.uid()) = created_by
    OR (SELECT public.is_admin())
  )
  WITH CHECK (
    room_code IS NOT NULL
    AND length(trim(room_code)) > 0
    AND (
      (SELECT auth.uid()) = host_id
      OR (SELECT auth.uid()) = created_by
      OR (SELECT public.is_admin())
    )
  );

CREATE POLICY "Host Or Admin Delete Quiz Rooms"
  ON public.quiz_rooms
  FOR DELETE
  TO authenticated
  USING (
    (SELECT auth.uid()) = host_id
    OR (SELECT auth.uid()) = created_by
    OR (SELECT public.is_admin())
  );

-- 6. Harden RLS on public.quiz_attempts
DROP POLICY IF EXISTS "quiz_attempts_select" ON public.quiz_attempts;
DROP POLICY IF EXISTS "quiz_attempts_insert" ON public.quiz_attempts;
DROP POLICY IF EXISTS "quiz_attempts_delete" ON public.quiz_attempts;

CREATE POLICY "quiz_attempts_select"
  ON public.quiz_attempts
  FOR SELECT
  USING (true);

CREATE POLICY "quiz_attempts_insert"
  ON public.quiz_attempts
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "quiz_attempts_delete"
  ON public.quiz_attempts
  FOR DELETE
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR (SELECT public.is_admin())
  );

-- 7. Data hygiene on catechism_quiz_bank: normalize 'Thường' -> 'Trung Bình' and remove exact title duplicates
UPDATE public.catechism_quiz_bank
SET difficulty = 'Trung Bình', updated_at = now()
WHERE difficulty = 'Thường';

DELETE FROM public.catechism_quiz_bank a
USING public.catechism_quiz_bank b
WHERE a.id > b.id
  AND trim(lower(a.title)) = trim(lower(b.title));
