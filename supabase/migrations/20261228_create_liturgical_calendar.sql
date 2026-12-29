-- Create public.liturgical_calendar table for VERIDU Website & Desktop App
-- Source: GCatholic (VN-D-vi) + HDGMVN adjustments + VERIDU Master Lectionary readings

CREATE TABLE IF NOT EXISTS public.liturgical_calendar (
  liturgical_date DATE PRIMARY KEY,
  year SMALLINT NOT NULL,
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  day SMALLINT NOT NULL CHECK (day BETWEEN 1 AND 31),
  weekday_iso SMALLINT NOT NULL CHECK (weekday_iso BETWEEN 1 AND 7),
  weekday_vi TEXT NOT NULL,
  liturgical_year SMALLINT NOT NULL,
  sunday_cycle TEXT NOT NULL CHECK (sunday_cycle IN ('A', 'B', 'C')),
  weekday_cycle TEXT NOT NULL CHECK (weekday_cycle IN ('1', '2')),
  season_code TEXT NOT NULL CHECK (season_code IN ('advent', 'christmas', 'lent', 'triduum', 'easter', 'ordinary')),
  season_vi TEXT NOT NULL,
  psalter_week TEXT NOT NULL CHECK (psalter_week IN ('I', 'II', 'III', 'IV')),
  primary_celebration_vi TEXT NOT NULL,
  rank_code TEXT NOT NULL DEFAULT '' CHECK (rank_code IN ('', 'T', 'K', 'N', 'n')),
  rank_label_vi TEXT NOT NULL,
  feast_level SMALLINT NOT NULL DEFAULT 4 CHECK (feast_level BETWEEN 1 AND 5),
  liturgical_color TEXT NOT NULL CHECK (liturgical_color IN ('white', 'green', 'red', 'violet', 'rose', 'black')),
  liturgical_color_vi TEXT NOT NULL,
  all_colors TEXT[] NOT NULL DEFAULT ARRAY['green']::TEXT[],
  is_sunday BOOLEAN NOT NULL DEFAULT false,
  is_solemnity BOOLEAN NOT NULL DEFAULT false,
  celebrations JSONB NOT NULL DEFAULT '[]'::JSONB,
  reading_1 TEXT,
  responsorial_psalm TEXT,
  reading_2 TEXT,
  gospel TEXT,
  readings_source TEXT NOT NULL DEFAULT 'veridu_master',
  calendar_jurisdiction TEXT NOT NULL DEFAULT 'VN-HDGMVN',
  source_url TEXT NOT NULL DEFAULT 'https://gcatholic.org/calendar/2027/VN-D-vi',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_liturgical_calendar_year_month
  ON public.liturgical_calendar (year, month);

CREATE INDEX IF NOT EXISTS idx_liturgical_calendar_year_season
  ON public.liturgical_calendar (year, season_code);

ALTER TABLE public.liturgical_calendar ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.liturgical_calendar TO anon, authenticated;
GRANT ALL ON public.liturgical_calendar TO service_role;

DROP POLICY IF EXISTS "Public read liturgical_calendar" ON public.liturgical_calendar;
CREATE POLICY "Public read liturgical_calendar"
  ON public.liturgical_calendar
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage liturgical_calendar" ON public.liturgical_calendar;
DROP POLICY IF EXISTS "Admin insert liturgical_calendar" ON public.liturgical_calendar;
DROP POLICY IF EXISTS "Admin update liturgical_calendar" ON public.liturgical_calendar;
DROP POLICY IF EXISTS "Admin delete liturgical_calendar" ON public.liturgical_calendar;

CREATE POLICY "Admin insert liturgical_calendar"
  ON public.liturgical_calendar
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admin update liturgical_calendar"
  ON public.liturgical_calendar
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admin delete liturgical_calendar"
  ON public.liturgical_calendar
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));
