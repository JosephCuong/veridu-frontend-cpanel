import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import {
  MARIAN_CAMPAIGN_SLUG,
  MARIAN_DEADLINE_ISO_UTC,
  MARIAN_RESULTS_PUBLISH_ISO_UTC,
} from '@/config/marianQuizData';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const campaignSlug =
      request.nextUrl.searchParams.get('campaign')?.trim() || MARIAN_CAMPAIGN_SLUG;

    const supabase = getSupabaseServerClient();
    const [
      { data: campaign },
      { count: totalEntries },
      { count: eligibleEntries },
      { data: winners },
    ] = await Promise.all([
      supabase
        .from('giveaway_campaigns')
        .select('slug, title, facebook_post_url, deadline_at, is_active')
        .eq('slug', campaignSlug)
        .maybeSingle(),
      supabase
        .from('christmas_quiz_entries')
        .select('id', { count: 'exact', head: true })
        .eq('campaign_slug', campaignSlug),
      supabase
        .from('christmas_quiz_entries')
        .select('id', { count: 'exact', head: true })
        .eq('campaign_slug', campaignSlug)
        .eq('eligible_for_draw', true),
      supabase
        .from('giveaway_draw_results')
        .select(
          'id, prize_order, prize_rank, entry_code, winner_display_name, winner_facebook_name, winner_parish, drawn_at'
        )
        .eq('campaign_slug', campaignSlug)
        .order('prize_order', { ascending: true }),
    ]);

    const publishAtIso =
      campaignSlug === MARIAN_CAMPAIGN_SLUG ? MARIAN_RESULTS_PUBLISH_ISO_UTC : null;
    const resultsPublished =
      !publishAtIso || Date.now() >= new Date(publishAtIso).getTime();
    const rawWinners = winners || [];
    const publicWinners = resultsPublished ? rawWinners : [];

    return NextResponse.json(
      {
        success: true,
        campaign: campaign || {
          slug: campaignSlug,
          title: 'Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027)',
          facebook_post_url: 'https://www.facebook.com',
          deadline_at: MARIAN_DEADLINE_ISO_UTC,
          is_active: true,
        },
        stats: {
          totalEntries: totalEntries || 0,
          eligibleEntries: eligibleEntries || 0,
        },
        winners: publicWinners,
        resultsPublishAt: publishAtIso,
        resultsPublished,
        hasPendingWinners: !resultsPublished && rawWinners.length > 0,
      },
      { headers: { 'Cache-Control': 'private, no-cache, no-store, must-revalidate' } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Lỗi tải thông tin chương trình.' },
      { status: 500 }
    );
  }
}
