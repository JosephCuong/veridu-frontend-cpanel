import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export const dynamic = 'force-dynamic';

const SUBJECT_ALIASES: Record<string, string> = {
  'giao-ly': 'Giáo Lý',
  'cuu-uoc': 'Cựu Ước',
  'tan-uoc': 'Tân Ước',
  'phung-vu': 'Phụng Vụ',
  'kinh-thanh': 'Kinh Thánh',
  'hanh-cac-thanh': 'Hành Các Thánh',
  'lich-su-giao-hoi': 'Lịch Sử Giáo Hội',
};

const DIFFICULTY_ALIASES: Record<string, string> = {
  easy: 'Dễ',
  medium: 'Trung Bình',
  hard: 'Khó',
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawSubject = (searchParams.get('subject') || '').trim();
    const rawDifficulty = (searchParams.get('difficulty') || '').trim();
    const gradeLevel = (searchParams.get('grade_level') || '').trim();
    const search = (searchParams.get('search') || '').trim();
    const includeStats = searchParams.get('includeStats') === '1';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(1000, Math.max(1, parseInt(searchParams.get('limit') || '50', 10) || 50));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const subject = SUBJECT_ALIASES[rawSubject.toLowerCase()] || rawSubject;
    const difficulty = DIFFICULTY_ALIASES[rawDifficulty.toLowerCase()] || rawDifficulty;

    let query = supabase
      .from('catechism_quiz_bank')
      .select('*', { count: 'exact' });

    if (subject && subject !== 'all' && subject !== 'Tất cả') {
      if (subject === 'Kinh Thánh') {
        query = query.in('subject', ['Kinh Thánh', 'Cựu Ước', 'Tân Ước']);
      } else {
        query = query.eq('subject', subject);
      }
    }
    if (difficulty && difficulty !== 'all' && difficulty !== 'Tất cả') {
      query = query.eq('difficulty', difficulty);
    }
    if (gradeLevel && gradeLevel !== 'all' && gradeLevel !== 'Tất cả') {
      query = query.eq('grade_level', gradeLevel);
    }
    if (search) {
      const safe = search.replace(/[%_,()]/g, ' ').trim();
      if (safe) {
        query = query.or(`title.ilike.%${safe}%,explanation.ilike.%${safe}%,bible_book.ilike.%${safe}%`);
      }
    }

    const { data, error, count } = await query
      .order('id', { ascending: false })
      .range(from, to);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    let stats: {
      totalAll: number;
      bySubject: Record<string, number>;
      byDifficulty: Record<string, number>;
      byGrade: Record<string, number>;
    } | undefined;

    if (includeStats) {
      const { data: metaRows } = await supabase
        .from('catechism_quiz_bank')
        .select('subject, difficulty, grade_level');

      if (Array.isArray(metaRows)) {
        const bySubject: Record<string, number> = {};
        const byDifficulty: Record<string, number> = {};
        const byGrade: Record<string, number> = {};
        for (const r of metaRows) {
          const s = r.subject || 'Khác';
          const d = r.difficulty || 'Trung Bình';
          const g = r.grade_level || 'song-dao';
          bySubject[s] = (bySubject[s] || 0) + 1;
          byDifficulty[d] = (byDifficulty[d] || 0) + 1;
          byGrade[g] = (byGrade[g] || 0) + 1;
        }
        stats = {
          totalAll: metaRows.length,
          bySubject,
          byDifficulty,
          byGrade,
        };
      }
    }

    return NextResponse.json({
      success: true,
      questions: data || [],
      total: count || 0,
      page,
      limit,
      ...(stats ? { stats } : {}),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
