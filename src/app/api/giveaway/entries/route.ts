import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { MARIAN_CAMPAIGN_SLUG } from '@/config/marianQuizData';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await verifyApiAuth(request, 'admin');
  if (!auth.authenticated || !auth.user) {
    return auth.response!;
  }

  try {
    const campaignSlug =
      request.nextUrl.searchParams.get('campaign')?.trim() || MARIAN_CAMPAIGN_SLUG;
    const supabase = getSupabaseServerClient();

    const [{ data: campaign }, { data: entries, error: entErr }, { data: drawResults }] =
      await Promise.all([
        supabase
          .from('giveaway_campaigns')
          .select('slug, title, facebook_post_url, deadline_at, is_active, updated_at')
          .eq('slug', campaignSlug)
          .maybeSingle(),
        supabase
          .from('christmas_quiz_entries')
          .select(
            'id, entry_code, christian_name, full_name, facebook_name, parish_diocese, score, total_questions, eligible_for_draw, facebook_verified, user_id, created_at'
          )
          .eq('campaign_slug', campaignSlug)
          .order('created_at', { ascending: false })
          .limit(2000),
        supabase
          .from('giveaway_draw_results')
          .select(
            'id, campaign_slug, prize_order, prize_rank, entry_id, entry_code, winner_display_name, winner_facebook_name, winner_parish, drawn_at'
          )
          .eq('campaign_slug', campaignSlug)
          .order('prize_order', { ascending: true }),
      ]);

    if (entErr) {
      return NextResponse.json({ success: false, error: entErr.message }, { status: 500 });
    }

    const rows = entries || [];
    const response = NextResponse.json({
      success: true,
      campaign: campaign || null,
      entries: rows,
      drawResults: drawResults || [],
      stats: {
        total: rows.length,
        eligible: rows.filter((e: any) => e.eligible_for_draw).length,
        verified: rows.filter((e: any) => e.eligible_for_draw && e.facebook_verified).length,
        perfectScore: rows.filter((e: any) => e.score === 5).length,
      },
    });
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Lỗi tải dữ liệu dự thưởng.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyApiAuth(request, 'admin');
  if (!auth.authenticated || !auth.user) {
    return auth.response!;
  }

  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body?.action || '').trim();
    const supabase = getSupabaseServerClient();

    if (action === 'toggle_verify') {
      const entryId = String(body?.entryId || '').trim();
      const facebookVerified = Boolean(body?.facebookVerified);
      if (!entryId) {
        return NextResponse.json({ success: false, error: 'Thiếu entryId.' }, { status: 400 });
      }
      const { data: updated, error } = await supabase
        .from('christmas_quiz_entries')
        .update({ facebook_verified: facebookVerified })
        .eq('id', entryId)
        .select('id, facebook_verified')
        .maybeSingle();

      if (error || !updated) {
        return NextResponse.json(
          { success: false, error: error?.message || 'Không tìm thấy mã dự thưởng.' },
          { status: error ? 500 : 404 }
        );
      }

      const res = NextResponse.json({ success: true, entry: updated });
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }

    if (action === 'update_campaign') {
      const campaignSlug = String(body?.campaignSlug || MARIAN_CAMPAIGN_SLUG).trim();
      const rawUrl = String(body?.facebookPostUrl || '').trim();
      let safeUrl = 'https://www.facebook.com';
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          throw new Error('bad protocol');
        }
        safeUrl = parsed.toString();
      } catch {
        return NextResponse.json(
          { success: false, error: 'Đường link bài viết Facebook không hợp lệ (cần bắt đầu bằng https://).' },
          { status: 400 }
        );
      }

      const updates: Record<string, any> = {
        facebook_post_url: safeUrl,
        updated_at: new Date().toISOString(),
      };
      if (typeof body?.deadlineAt === 'string' && !Number.isNaN(new Date(body.deadlineAt).getTime())) {
        updates.deadline_at = new Date(body.deadlineAt).toISOString();
      }

      const { data: campaign, error } = await supabase
        .from('giveaway_campaigns')
        .update(updates)
        .eq('slug', campaignSlug)
        .select('slug, title, facebook_post_url, deadline_at, is_active, updated_at')
        .maybeSingle();

      if (error || !campaign) {
        return NextResponse.json(
          { success: false, error: error?.message || 'Không tìm thấy chiến dịch.' },
          { status: error ? 500 : 404 }
        );
      }

      const res = NextResponse.json({
        success: true,
        campaign,
        message: 'Đã lưu đường link bài viết Facebook & cập nhật ngay trên website!',
      });
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }

    return NextResponse.json({ success: false, error: 'Hành động không hợp lệ.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Lỗi cập nhật dữ liệu.' },
      { status: 500 }
    );
  }
}
