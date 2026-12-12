import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { applyRefreshedAuthCookies, verifyApiAuth } from '@/lib/apiAuth';

const LETTER_TO_INDEX: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
const INDEX_TO_LETTER = ['A', 'B', 'C', 'D'];

export async function PUT(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'quiz_manager');
    if (!auth.authenticated) {
      return auth.response!;
    }
    const supabase = getSupabaseServerClient();
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Thiếu ID câu hỏi.' }, { status: 400 });
    }

    const allowedUpdates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (typeof body.title === 'string') {
      const trimmed = body.title.trim();
      if (!trimmed) {
        return NextResponse.json({ success: false, error: 'Tiêu đề câu hỏi không được để trống.' }, { status: 400 });
      }
      allowedUpdates.title = trimmed;
    }

    if (typeof body.subject === 'string' && body.subject.trim()) {
      allowedUpdates.subject = body.subject.trim();
    }
    if (typeof body.difficulty === 'string' && body.difficulty.trim()) {
      allowedUpdates.difficulty = body.difficulty.trim() === 'Thường' ? 'Trung Bình' : body.difficulty.trim();
    }
    if (typeof body.grade_level === 'string' && body.grade_level.trim()) {
      allowedUpdates.grade_level = body.grade_level.trim();
    }
    if (typeof body.bible_book === 'string') {
      allowedUpdates.bible_book = body.bible_book.trim() || null;
    }
    if (typeof body.bible_topic === 'string') {
      allowedUpdates.bible_topic = body.bible_topic.trim() || null;
    }
    if (typeof body.explanation === 'string') {
      allowedUpdates.explanation = body.explanation.trim() || null;
    }
    if (typeof body.hint === 'string') {
      allowedUpdates.hint = body.hint.trim() || null;
    }
    if (typeof body.status === 'string' && ['published', 'draft', 'archived'].includes(body.status)) {
      allowedUpdates.status = body.status;
    }

    if (Array.isArray(body.options)) {
      const cleanedOptions = body.options.map((o: any) => String(o ?? '').trim()).filter(Boolean);
      if (cleanedOptions.length < 2) {
        return NextResponse.json({ success: false, error: 'Câu hỏi cần ít nhất 2 phương án trả lời.' }, { status: 400 });
      }
      allowedUpdates.options = cleanedOptions;
    }

    if (typeof body.correct_answer === 'string') {
      const letter = body.correct_answer.toUpperCase().trim();
      if (letter in LETTER_TO_INDEX) {
        allowedUpdates.correct_answer = letter;
        allowedUpdates.answer_index = LETTER_TO_INDEX[letter];
      }
    } else if (typeof body.answer_index === 'number' && body.answer_index >= 0 && body.answer_index <= 3) {
      allowedUpdates.answer_index = body.answer_index;
      allowedUpdates.correct_answer = INDEX_TO_LETTER[body.answer_index];
    }

    const { data, error } = await supabase
      .from('catechism_quiz_bank')
      .update(allowedUpdates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({ success: true, question: data });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
