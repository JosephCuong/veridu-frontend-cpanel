import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

async function buildPollStats(
  supabase: ReturnType<typeof getSupabaseServerClient>,
  sectionId: number,
  userId?: string | null,
  sessionHash?: string | null
) {
  const { data: rows, error } = await supabase
    .from('lms_poll_responses')
    .select('option_key, user_id, session_hash')
    .eq('section_id', sectionId);

  if (error) {
    throw new Error(error.message);
  }

  const counts: Record<string, number> = {};
  let userVote: string | null = null;
  const list = rows || [];

  for (const row of list) {
    const key = String(row.option_key || '');
    counts[key] = (counts[key] || 0) + 1;
    if (userId && row.user_id === userId) {
      userVote = key;
    } else if (!userId && sessionHash && row.session_hash === sessionHash) {
      userVote = key;
    }
  }

  const totalVotes = list.length;
  const percentages: Record<string, number> = {};
  for (const [k, count] of Object.entries(counts)) {
    percentages[k] = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
  }

  return { totalVotes, counts, percentages, userVote };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sectionId = Number(searchParams.get('sectionId'));
    const sessionHash = searchParams.get('sessionHash')?.trim() || null;

    if (!sectionId || Number.isNaN(sectionId)) {
      return NextResponse.json({ success: false, error: 'Thiếu sectionId hợp lệ.' }, { status: 400 });
    }

    const auth = await verifyApiAuth(req, 'any');
    const userId = auth.authenticated && auth.user ? auth.user.id : null;
    const supabase = getSupabaseServerClient();

    const stats = await buildPollStats(supabase, sectionId, userId, sessionHash);
    const res = NextResponse.json({ success: true, ...stats });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tải thống kê thăm dò.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const courseId = Number(body.courseId);
    const sectionId = Number(body.sectionId);
    const optionKey = String(body.optionKey || '').trim().slice(0, 16);
    const sessionHash = body.sessionHash ? String(body.sessionHash).trim().slice(0, 80) : null;

    if (!courseId || !sectionId || !optionKey) {
      return NextResponse.json(
        { success: false, error: 'Thiếu courseId, sectionId hoặc optionKey.' },
        { status: 400 }
      );
    }

    const auth = await verifyApiAuth(req, 'any');
    const userId = auth.authenticated && auth.user ? auth.user.id : null;

    if (!userId && !sessionHash) {
      return NextResponse.json(
        { success: false, error: 'Thiếu định danh phiên học.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();

    // Update existing vote or insert new vote cleanly (handles partial unique indexes)
    if (userId) {
      const { data: existing } = await supabase
        .from('lms_poll_responses')
        .select('id')
        .eq('section_id', sectionId)
        .eq('user_id', userId)
        .maybeSingle();

      if (existing?.id) {
        await supabase
          .from('lms_poll_responses')
          .update({ option_key: optionKey })
          .eq('id', existing.id);
      } else {
        await supabase.from('lms_poll_responses').insert({
          course_id: courseId,
          section_id: sectionId,
          user_id: userId,
          session_hash: null,
          option_key: optionKey,
        });
      }
    } else if (sessionHash) {
      const { data: existing } = await supabase
        .from('lms_poll_responses')
        .select('id')
        .eq('section_id', sectionId)
        .is('user_id', null)
        .eq('session_hash', sessionHash)
        .maybeSingle();

      if (existing?.id) {
        await supabase
          .from('lms_poll_responses')
          .update({ option_key: optionKey })
          .eq('id', existing.id);
      } else {
        await supabase.from('lms_poll_responses').insert({
          course_id: courseId,
          section_id: sectionId,
          user_id: null,
          session_hash: sessionHash,
          option_key: optionKey,
        });
      }
    }

    const stats = await buildPollStats(supabase, sectionId, userId, sessionHash);
    const res = NextResponse.json({ success: true, ...stats });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi lưu bình chọn.' }, { status: 500 });
  }
}
