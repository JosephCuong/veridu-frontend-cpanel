import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { MARIAN_CAMPAIGN_SLUG, MARIAN_PRIZE_SLOTS } from '@/config/marianQuizData';

export const dynamic = 'force-dynamic';

function pickSecureRandomIndex(length: number): number {
  if (length <= 1) return 0;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % length);
  const arr = new Uint32Array(1);
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % length;
}

export async function POST(request: NextRequest) {
  const auth = await verifyApiAuth(request, 'admin');
  if (!auth.authenticated || !auth.user) {
    return auth.response!;
  }

  try {
    const body = await request.json().catch(() => ({}));
    const campaignSlug = String(body?.campaignSlug || MARIAN_CAMPAIGN_SLUG).trim();
    const prizeOrder = Number(body?.prizeOrder);
    const onlyVerified = Boolean(body?.onlyVerified);
    const dryRun = Boolean(body?.dryRun);

    const prizeSlot = MARIAN_PRIZE_SLOTS.find((s) => s.prizeOrder === prizeOrder);
    if (!prizeSlot) {
      return NextResponse.json(
        { success: false, error: 'Hạng giải quay số không hợp lệ (1–6).' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();

    // Load existing winners for this campaign
    const { data: existingResults } = await supabase
      .from('giveaway_draw_results')
      .select('id, prize_order, entry_id, winner_facebook_name')
      .eq('campaign_slug', campaignSlug);

    const alreadyDrawnRows = existingResults || [];
    if (!dryRun && alreadyDrawnRows.some((r: any) => r.prize_order === prizeOrder)) {
      return NextResponse.json(
        {
          success: false,
          error: `${prizeSlot.prizeRank} đã có người trúng thưởng. Vui lòng bấm "Hủy & Quay lại" nếu muốn quay lại hạng giải này.`,
        },
        { status: 409 }
      );
    }

    const wonEntryIds = new Set(alreadyDrawnRows.map((r: any) => r.entry_id));
    const wonFbNames = new Set(
      alreadyDrawnRows.map((r: any) => String(r.winner_facebook_name || '').trim().toLowerCase())
    );

    // Load eligible entries
    let query = supabase
      .from('christmas_quiz_entries')
      .select('id, entry_code, christian_name, full_name, facebook_name, parish_diocese, score, facebook_verified')
      .eq('campaign_slug', campaignSlug)
      .eq('eligible_for_draw', true);

    if (onlyVerified) {
      query = query.eq('facebook_verified', true);
    }

    const { data: allEligible, error: poolErr } = await query;
    if (poolErr) {
      return NextResponse.json({ success: false, error: poolErr.message }, { status: 500 });
    }

    const pool = (allEligible || []).filter((e: any) => {
      if (wonEntryIds.has(e.id)) return false;
      const fbNorm = String(e.facebook_name || '').trim().toLowerCase();
      if (fbNorm && wonFbNames.has(fbNorm)) return false;
      return true;
    });

    if (pool.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: onlyVerified
            ? 'Không còn mã nào đã xác minh Facebook trong rổ quay số. Hãy xác minh thêm ở bảng danh sách hoặc tắt bộ lọc "Chỉ quay mã đã xác minh FB".'
            : 'Hiện không còn mã dự thưởng hợp lệ nào để quay.',
        },
        { status: 400 }
      );
    }

    const chosenIdx = pickSecureRandomIndex(pool.length);
    const chosen: any = pool[chosenIdx];
    const displayName =
      [chosen.christian_name, chosen.full_name].filter(Boolean).join(' ').trim() ||
      chosen.full_name;

    const winnerPayload = {
      campaign_slug: campaignSlug,
      prize_rank: prizeSlot.prizeRank,
      prize_order: prizeSlot.prizeOrder,
      entry_id: chosen.id,
      entry_code: chosen.entry_code,
      winner_display_name: displayName,
      winner_facebook_name: chosen.facebook_name,
      winner_parish: chosen.parish_diocese || '',
      drawn_by: auth.user.id,
      drawn_at: new Date().toISOString(),
    };

    let savedWinner: any = winnerPayload;
    if (!dryRun) {
      const { data: inserted, error: insErr } = await supabase
        .from('giveaway_draw_results')
        .insert(winnerPayload)
        .select('*')
        .single();

      if (insErr) {
        return NextResponse.json({ success: false, error: insErr.message }, { status: 500 });
      }
      savedWinner = inserted;
    }

    const poolCodes = pool.map((e: any) => ({
      code: e.entry_code,
      name: [e.christian_name, e.full_name].filter(Boolean).join(' ').trim() || e.full_name,
      fb: e.facebook_name,
    }));

    const response = NextResponse.json({
      success: true,
      dryRun,
      winner: savedWinner,
      remainingPoolCount: Math.max(0, pool.length - (dryRun ? 0 : 1)),
      totalPoolCount: pool.length,
      poolCodes: poolCodes.slice(0, 60),
    });
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Lỗi quay số ngẫu nhiên.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await verifyApiAuth(request, 'admin');
  if (!auth.authenticated || !auth.user) {
    return auth.response!;
  }

  try {
    const id = request.nextUrl.searchParams.get('id')?.trim();
    const campaignSlug = request.nextUrl.searchParams.get('campaign')?.trim();
    const resetAll = request.nextUrl.searchParams.get('resetAll') === '1';
    const supabase = getSupabaseServerClient();

    if (id) {
      const { error } = await supabase.from('giveaway_draw_results').delete().eq('id', id);
      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      const res = NextResponse.json({ success: true, removedId: id });
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }

    if (resetAll && campaignSlug) {
      const { error } = await supabase
        .from('giveaway_draw_results')
        .delete()
        .eq('campaign_slug', campaignSlug);
      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      const res = NextResponse.json({ success: true, resetCampaign: campaignSlug });
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }

    return NextResponse.json({ success: false, error: 'Thiếu tham số xóa kết quả quay số.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Lỗi xóa kết quả quay số.' },
      { status: 500 }
    );
  }
}
