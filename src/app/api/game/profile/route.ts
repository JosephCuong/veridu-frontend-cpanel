import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

const GUEST_DEFAULT_PROFILE = {
  level: 1,
  total_xp: 0,
  manna: 100,
  current_title: 'Tân Tòng Nhỏ',
  badges: ['tan_tong'],
  unlocked_items: [],
};

export async function GET(req: NextRequest) {
  const auth = await verifyApiAuth(req, 'any');
  if (!auth.authenticated || !auth.user) {
    return NextResponse.json({
      success: true,
      authenticated: false,
      profile: GUEST_DEFAULT_PROFILE,
    });
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from('game_profiles')
      .select('*')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    const response = NextResponse.json({
      success: true,
      authenticated: true,
      profile: error || !data
        ? { user_id: auth.user.id, ...GUEST_DEFAULT_PROFILE }
        : data,
    });
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tải hồ sơ game.' }, { status: 500 });
  }
}
