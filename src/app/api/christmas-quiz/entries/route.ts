import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { CHRISTMAS_GIVEAWAY_CAMPAIGN_SLUG } from '@/config/christmasQuizData';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await verifyApiAuth(request, 'admin');
  if (!auth.authenticated || !auth.user) {
    return auth.response!;
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from('christmas_quiz_entries')
      .select('id, entry_code, christian_name, full_name, facebook_name, parish_diocese, score, total_questions, eligible_for_draw, user_id, created_at')
      .eq('campaign_slug', CHRISTMAS_GIVEAWAY_CAMPAIGN_SLUG)
      .order('created_at', { ascending: false })
      .limit(1000);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const entries = data || [];
    const response = NextResponse.json({
      success: true,
      entries,
      stats: {
        total: entries.length,
        eligible: entries.filter((e: any) => e.eligible_for_draw).length,
        perfectScore: entries.filter((e: any) => e.score === 5).length,
      },
    });
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Lỗi tải danh sách tham gia.' },
      { status: 500 }
    );
  }
}
