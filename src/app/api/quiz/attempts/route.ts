import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { applyRefreshedAuthCookies, verifyApiAuth } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope') || 'leaderboard';
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10', 10) || 10));

    const adminDb = getSupabaseServerClient();

    if (scope === 'me') {
      const auth = await verifyApiAuth(req, 'any');
      if (!auth.authenticated || !auth.user) {
        return auth.response!;
      }

      const { data, error } = await adminDb
        .from('quiz_attempts')
        .select('id, title, score, total, percentage, category, room_code, created_at')
        .eq('user_id', auth.user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      const res = NextResponse.json({ success: true, attempts: data || [] });
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }

    const { data, error } = await adminDb
      .from('quiz_attempts')
      .select('id, user_name, character_avatar, title, score, total, percentage, category, room_code, created_at')
      .order('score', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, leaderboard: data || [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tải kết quả đấu trường.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const body = await req.json();
    const score = Math.max(0, Math.round(Number(body?.score) || 0));
    const total = Math.max(1, Math.round(Number(body?.total) || 10));
    const rawPct = typeof body?.percentage === 'number' ? body.percentage : Math.round((score / total) * 100);
    const percentage = Math.min(100, Math.max(0, Math.round(rawPct)));

    const adminDb = getSupabaseServerClient();
    const { data, error } = await adminDb
      .from('quiz_attempts')
      .insert({
        user_id: auth.user.id,
        user_name: String(body?.userName || auth.user.displayName || 'Thí Sinh').trim().slice(0, 120),
        character_avatar: typeof body?.characterAvatar === 'string' ? body.characterAvatar : null,
        title: String(body?.title || 'Đấu Trường Tri Thức VERIDU').trim().slice(0, 200),
        score,
        total,
        percentage,
        category: String(body?.category || 'Tất cả').trim().slice(0, 80),
        room_code: typeof body?.roomCode === 'string' && body.roomCode.trim() ? body.roomCode.trim().slice(0, 16) : null,
      })
      .select('id')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({ success: true, id: data?.id });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi lưu kết quả thi đấu.' }, { status: 500 });
  }
}
