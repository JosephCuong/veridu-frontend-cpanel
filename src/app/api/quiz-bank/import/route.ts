import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { applyRefreshedAuthCookies, verifyApiAuth } from '@/lib/apiAuth';

const LETTER_TO_INDEX: Record<string, number> = {
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  '1': 0,
  '2': 1,
  '3': 2,
  '4': 3,
};
const INDEX_TO_LETTER = ['A', 'B', 'C', 'D'];

export async function POST(req: NextRequest) {
  try {
    const authResult = await verifyApiAuth(req, 'quiz_manager');
    if (!authResult.authenticated) {
      return authResult.response!;
    }
    const supabase = getSupabaseServerClient();

    const body = await req.json();
    const { questions } = body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ success: false, error: 'Danh sách câu hỏi trống.' }, { status: 400 });
    }

    if (questions.length > 500) {
      return NextResponse.json({ success: false, error: 'Mỗi lần nhập tối đa 500 câu hỏi.' }, { status: 400 });
    }

    const formatted: any[] = [];
    for (const q of questions) {
      const title = String(q.title || q.TieuDe || q['Câu hỏi'] || q.CauHoi || '').trim();
      const rawOptions = Array.isArray(q.options)
        ? q.options
        : [
            q.DapAnA ?? q['Đáp án A'] ?? q.A,
            q.DapAnB ?? q['Đáp án B'] ?? q.B,
            q.DapAnC ?? q['Đáp án C'] ?? q.C,
            q.DapAnD ?? q['Đáp án D'] ?? q.D,
          ];
      const options = rawOptions.map((o: any) => String(o ?? '').trim()).filter(Boolean);

      if (!title || options.length < 2) {
        continue;
      }

      const rawAns = String(q.correct_answer ?? q.DapAnDung ?? q['Đáp án đúng'] ?? q.Correct ?? 'A')
        .toUpperCase()
        .trim();
      let ansIndex = typeof q.answer_index === 'number' ? q.answer_index : (LETTER_TO_INDEX[rawAns] ?? 0);
      if (ansIndex < 0 || ansIndex >= options.length) {
        ansIndex = 0;
      }
      const correctAns = INDEX_TO_LETTER[ansIndex] || 'A';

      const rawDifficulty = String(q.difficulty || q.DoKho || q['Độ khó'] || 'Dễ').trim();
      const difficulty = rawDifficulty === 'Thường' ? 'Trung Bình' : rawDifficulty;

      formatted.push({
        title,
        question_type: String(q.question_type || q.Loai || 'trac_nghiem_1').trim(),
        subject: String(q.subject || q.PhanMon || q['Phân môn'] || q['Chủ đề'] || 'Giáo Lý').trim(),
        difficulty,
        grade_level: String(q.grade_level || q.KhoiLop || q['Khối lớp'] || 'song-dao').trim(),
        bible_book: String(q.bible_book || q.SachKT || q['Trích dẫn'] || '').trim() || null,
        bible_topic: String(q.bible_topic || q.ChuDeKT || '').trim() || null,
        options,
        correct_answer: correctAns,
        answer_index: ansIndex,
        explanation: String(q.explanation || q.GiaiThich || q['Giải thích'] || '').trim() || null,
        hint: String(q.hint || q.GoiY || q['Gợi ý'] || '').trim() || null,
        media_type: String(q.media_type || q.LoaiMedia || 'none').trim(),
        media_url: q.media_url || q.LinkMedia || null,
        game_modes: Array.isArray(q.game_modes) ? q.game_modes : ['quiz_arena', 'millionaire', 'zone_quest', 'exam'],
        status: String(q.status || 'published').trim(),
        created_by: authResult.user?.id || null,
      });
    }

    if (formatted.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Không có câu hỏi hợp lệ nào (mỗi câu cần tiêu đề và tối thiểu 2 đáp án).' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('catechism_quiz_bank')
      .insert(formatted)
      .select('id');

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({
      success: true,
      message: `Đã nạp thành công ${data.length} câu hỏi vào Ngân hàng đề VERIDU.`,
      count: data.length,
    });
    return applyRefreshedAuthCookies(res, authResult.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
