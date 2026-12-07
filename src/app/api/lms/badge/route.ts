import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const { searchParams } = new URL(req.url);
    const courseId = Number(searchParams.get('courseId'));

    const supabase = getSupabaseServerClient();
    let query = supabase
      .from('user_lms_badges')
      .select('*')
      .eq('user_id', auth.user.id)
      .order('awarded_at', { ascending: false });

    if (courseId) {
      query = query.eq('course_id', courseId);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({ success: true, badges: data || [] });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tải huy hiệu.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const body = await req.json();
    const courseId = Number(body.courseId) || null;
    const lessonId = Number(body.lessonId) || null;
    const badgeSlug = String(body.badgeSlug || '').trim().slice(0, 80);
    const badgeName = String(body.badgeName || '').trim().slice(0, 120);
    const badgeDescription = String(body.badgeDescription || '').trim().slice(0, 300);
    const badgeIcon = String(body.badgeIcon || 'candle_hope').trim().slice(0, 40);

    if (!badgeSlug || !badgeName) {
      return NextResponse.json({ success: false, error: 'Thiếu thông tin huy hiệu.' }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { data: badge, error } = await supabase
      .from('user_lms_badges')
      .upsert(
        {
          user_id: auth.user.id,
          course_id: courseId,
          lesson_id: lessonId,
          badge_slug: badgeSlug,
          badge_name: badgeName,
          badge_description: badgeDescription,
          badge_icon: badgeIcon,
        },
        { onConflict: 'user_id,badge_slug' }
      )
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({ success: true, badge });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi cấp huy hiệu.' }, { status: 500 });
  }
}
