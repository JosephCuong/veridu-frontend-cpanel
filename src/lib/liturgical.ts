import { supabase } from '@/lib/supabaseClient';
import type { ActiveLiturgicalSeason } from '@/config/liturgicalSeasonConfig';

export interface LiturgicalSeason {
  id: 'ordinary' | 'advent' | 'christmas' | 'lent' | 'easter' | 'pentecost';
  nameVi: string;
  nameEn: string;
  colorHex: string;
  darkTextColorHex: string;
  glowHex: string;
  badgeBg: string;
  icon: string;
}

export interface LiturgicalCelebrationItem {
  name_vi: string;
  rank_code: string;
  rank_label_vi: string;
  level: number;
  colors: string[];
  en_saints: string[];
}

export interface LiturgicalCalendarDay {
  liturgical_date: string;
  year: number;
  month: number;
  day: number;
  weekday_iso: number;
  weekday_vi: string;
  liturgical_year: number;
  sunday_cycle: 'A' | 'B' | 'C';
  weekday_cycle: '1' | '2';
  season_code: 'advent' | 'christmas' | 'lent' | 'triduum' | 'easter' | 'ordinary';
  season_vi: string;
  psalter_week: 'I' | 'II' | 'III' | 'IV';
  primary_celebration_vi: string;
  rank_code: '' | 'T' | 'K' | 'N' | 'n';
  rank_label_vi: string;
  feast_level: number;
  liturgical_color: 'white' | 'green' | 'red' | 'violet' | 'rose' | 'black';
  liturgical_color_vi: string;
  all_colors: string[];
  is_sunday: boolean;
  is_solemnity: boolean;
  celebrations: LiturgicalCelebrationItem[];
  reading_1: string | null;
  responsorial_psalm: string | null;
  reading_2: string | null;
  gospel: string | null;
  readings_source: string;
  calendar_jurisdiction: string;
  source_url: string;
  notes: string | null;
}

export const LITURGICAL_CALENDAR_SELECT = [
  'liturgical_date',
  'year',
  'month',
  'day',
  'weekday_iso',
  'weekday_vi',
  'liturgical_year',
  'sunday_cycle',
  'weekday_cycle',
  'season_code',
  'season_vi',
  'psalter_week',
  'primary_celebration_vi',
  'rank_code',
  'rank_label_vi',
  'feast_level',
  'liturgical_color',
  'liturgical_color_vi',
  'all_colors',
  'is_sunday',
  'is_solemnity',
  'celebrations',
  'reading_1',
  'responsorial_psalm',
  'reading_2',
  'gospel',
  'readings_source',
  'calendar_jurisdiction',
  'source_url',
  'notes',
].join(', ');

/**
 * Returns the current date string (YYYY-MM-DD) in Vietnam timezone (UTC+7).
 */
export function getVietnamIsoDate(now: Date = new Date()): string {
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const y = vnTime.getUTCFullYear();
  const m = String(vnTime.getUTCMonth() + 1).padStart(2, '0');
  const d = String(vnTime.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns the current Catholic Liturgical Season based on calendar date (heuristic fallback).
 */
export function getLiturgicalSeasonInfo(date: Date = new Date()): LiturgicalSeason {
  const month = date.getMonth() + 1; // 1 - 12
  const day = date.getDate();

  if (month === 12) {
    if (day >= 25) {
      return {
        id: 'christmas',
        nameVi: 'Mùa Giáng Sinh',
        nameEn: 'Christmas Season',
        colorHex: '#F5C518',
        darkTextColorHex: '#92400e',
        glowHex: 'rgba(245, 197, 24, 0.4)',
        badgeBg: 'rgba(245, 197, 24, 0.15)',
        icon: 'white',
      };
    }
    return {
      id: 'advent',
      nameVi: 'Mùa Vọng',
      nameEn: 'Advent Season',
      colorHex: '#A855F7',
      darkTextColorHex: '#6b21a8',
      glowHex: 'rgba(168, 85, 247, 0.4)',
      badgeBg: 'rgba(168, 85, 247, 0.15)',
      icon: 'violet',
    };
  }

  if (month === 3 || month === 4) {
    if (month === 4 && day >= 15) {
      return {
        id: 'easter',
        nameVi: 'Mùa Phục Sinh',
        nameEn: 'Easter Season',
        colorHex: '#EAB308',
        darkTextColorHex: '#854d0e',
        glowHex: 'rgba(234, 179, 8, 0.4)',
        badgeBg: 'rgba(234, 179, 8, 0.15)',
        icon: 'white',
      };
    }
    return {
      id: 'lent',
      nameVi: 'Mùa Chay',
      nameEn: 'Lenten Season',
      colorHex: '#9333EA',
      darkTextColorHex: '#581c87',
      glowHex: 'rgba(147, 51, 234, 0.4)',
      badgeBg: 'rgba(147, 51, 234, 0.15)',
      icon: 'violet',
    };
  }

  if (month === 6 || month === 11) {
    return {
      id: 'pentecost',
      nameVi: 'Mùa Ngũ Tuần & Các Thánh Tử Đạo',
      nameEn: 'Pentecost & Martyrs',
      colorHex: '#EF4444',
      darkTextColorHex: '#991b1b',
      glowHex: 'rgba(239, 68, 68, 0.4)',
      badgeBg: 'rgba(239, 68, 68, 0.15)',
      icon: 'red',
    };
  }

  // Default: Ordinary Time (Green)
  return {
    id: 'ordinary',
    nameVi: 'Mùa Thường Niên',
    nameEn: 'Ordinary Time',
    colorHex: '#10B981',
    darkTextColorHex: '#047857',
    glowHex: 'rgba(16, 185, 129, 0.4)',
    badgeBg: 'rgba(16, 185, 129, 0.15)',
    icon: 'green',
  };
}

/**
 * Resolves LiturgicalSeason UI metadata from an exact database calendar day.
 */
export function resolveSeasonFromCalendarDay(
  day: LiturgicalCalendarDay | null,
  fallbackDate: Date = new Date()
): LiturgicalSeason {
  if (!day) return getLiturgicalSeasonInfo(fallbackDate);

  switch (day.season_code) {
    case 'advent':
      return {
        id: 'advent',
        nameVi: day.season_vi || 'Mùa Vọng',
        nameEn: 'Advent Season',
        colorHex: '#A855F7',
        darkTextColorHex: '#6b21a8',
        glowHex: 'rgba(168, 85, 247, 0.4)',
        badgeBg: 'rgba(168, 85, 247, 0.15)',
        icon: 'violet',
      };
    case 'christmas':
      return {
        id: 'christmas',
        nameVi: day.season_vi || 'Mùa Giáng Sinh',
        nameEn: 'Christmas Season',
        colorHex: '#F5C518',
        darkTextColorHex: '#92400e',
        glowHex: 'rgba(245, 197, 24, 0.4)',
        badgeBg: 'rgba(245, 197, 24, 0.15)',
        icon: 'white',
      };
    case 'lent':
    case 'triduum':
      return {
        id: 'lent',
        nameVi: day.season_vi || (day.season_code === 'triduum' ? 'Tam Nhật Thánh' : 'Mùa Chay'),
        nameEn: day.season_code === 'triduum' ? 'Paschal Triduum' : 'Lenten Season',
        colorHex: day.liturgical_color === 'red' ? '#EF4444' : '#9333EA',
        darkTextColorHex: day.liturgical_color === 'red' ? '#991b1b' : '#581c87',
        glowHex: day.liturgical_color === 'red' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(147, 51, 234, 0.4)',
        badgeBg: day.liturgical_color === 'red' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(147, 51, 234, 0.15)',
        icon: day.liturgical_color || 'violet',
      };
    case 'easter':
      return {
        id: day.liturgical_color === 'red' ? 'pentecost' : 'easter',
        nameVi: day.season_vi || 'Mùa Phục Sinh',
        nameEn: 'Easter Season',
        colorHex: day.liturgical_color === 'red' ? '#EF4444' : '#EAB308',
        darkTextColorHex: day.liturgical_color === 'red' ? '#991b1b' : '#854d0e',
        glowHex: day.liturgical_color === 'red' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(234, 179, 8, 0.4)',
        badgeBg: day.liturgical_color === 'red' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(234, 179, 8, 0.15)',
        icon: day.liturgical_color || 'white',
      };
    case 'ordinary':
    default:
      return {
        id: 'ordinary',
        nameVi: day.season_vi || 'Mùa Thường Niên',
        nameEn: 'Ordinary Time',
        colorHex: '#10B981',
        darkTextColorHex: '#047857',
        glowHex: 'rgba(16, 185, 129, 0.4)',
        badgeBg: 'rgba(16, 185, 129, 0.15)',
        icon: day.liturgical_color || 'green',
      };
  }
}

/**
 * Maps a database calendar day's season_code to the homepage ActiveLiturgicalSeason union.
 */
export function mapCalendarSeasonToHomepageSeason(
  day: LiturgicalCalendarDay | null
): ActiveLiturgicalSeason | null {
  if (!day) return null;
  if (day.season_code === 'triduum') return 'lent';
  return day.season_code;
}

function normalizeCalendarRow(row: any): LiturgicalCalendarDay {
  return {
    ...row,
    all_colors: Array.isArray(row.all_colors) ? row.all_colors : [],
    celebrations: Array.isArray(row.celebrations) ? row.celebrations : [],
  } as LiturgicalCalendarDay;
}

/**
 * Fetches a single liturgical calendar day from Supabase. Defaults to today (Vietnam time).
 */
export async function fetchLiturgicalDay(isoDate?: string): Promise<LiturgicalCalendarDay | null> {
  const targetDate = (isoDate || getVietnamIsoDate()).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;

  try {
    const { data, error } = await supabase
      .from('liturgical_calendar')
      .select(LITURGICAL_CALENDAR_SELECT)
      .eq('liturgical_date', targetDate)
      .maybeSingle();

    if (error || !data) return null;
    return normalizeCalendarRow(data);
  } catch {
    return null;
  }
}

/**
 * Fetches all liturgical calendar days for a given year and month.
 */
export async function fetchLiturgicalMonth(year: number, month: number): Promise<LiturgicalCalendarDay[]> {
  try {
    const { data, error } = await supabase
      .from('liturgical_calendar')
      .select(LITURGICAL_CALENDAR_SELECT)
      .eq('year', year)
      .eq('month', month)
      .order('liturgical_date', { ascending: true });

    if (error || !Array.isArray(data)) return [];
    return data.map(normalizeCalendarRow);
  } catch {
    return [];
  }
}

/**
 * Fetches all liturgical calendar days for a given year.
 */
export async function fetchLiturgicalYear(year: number): Promise<LiturgicalCalendarDay[]> {
  try {
    const { data, error } = await supabase
      .from('liturgical_calendar')
      .select(LITURGICAL_CALENDAR_SELECT)
      .eq('year', year)
      .order('liturgical_date', { ascending: true });

    if (error || !Array.isArray(data)) return [];
    return data.map(normalizeCalendarRow);
  } catch {
    return [];
  }
}

/**
 * Fetches liturgical calendar days within an inclusive ISO date range (max 366 rows).
 */
export async function fetchLiturgicalRange(
  startIso: string,
  endIso: string
): Promise<LiturgicalCalendarDay[]> {
  try {
    const { data, error } = await supabase
      .from('liturgical_calendar')
      .select(LITURGICAL_CALENDAR_SELECT)
      .gte('liturgical_date', startIso)
      .lte('liturgical_date', endIso)
      .order('liturgical_date', { ascending: true })
      .limit(366);

    if (error || !Array.isArray(data)) return [];
    return data.map(normalizeCalendarRow);
  } catch {
    return [];
  }
}
