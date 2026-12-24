import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

function clampInt(value: unknown, min: number, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(min, Math.min(max, Math.trunc(num)));
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const body = await req.json();
    const userId = auth.user.id;
    const gameSlug = typeof body?.gameSlug === 'string' ? body.gameSlug.trim().slice(0, 80) : '';
    const zoneId = body?.zoneId;
    const stageId = body?.stageId;
    const stars = clampInt(body?.stars ?? 3, 0, 3);
    const highScore = clampInt(body?.highScore ?? 0, 0, 1_000_000);
    const addXp = clampInt(body?.addXp ?? 0, -1000, 500);
    const addManna = clampInt(body?.addManna ?? 0, -5000, 500);
    const newTitle = typeof body?.newTitle === 'string' ? body.newTitle.trim().slice(0, 100) : '';
    const newBadge = typeof body?.newBadge === 'string' ? body.newBadge.trim().slice(0, 80) : '';
    const streak = body?.streak !== undefined ? clampInt(body.streak, 1, 36500) : undefined;
    const lastActiveDate =
      typeof body?.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.lastActiveDate)
        ? body.lastActiveDate
        : undefined;

    const supabase = getSupabaseServerClient();
    const nowIso = new Date().toISOString();

    // 1. Update Game Stage Progress (if a stage is reported)
    if (gameSlug && zoneId && stageId) {
      await supabase.from('game_progress').upsert(
        {
          user_id: userId,
          game_slug: gameSlug,
          zone_id: zoneId,
          stage_id: stageId,
          stars,
          high_score: highScore,
          is_unlocked: true,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,game_slug,zone_id,stage_id' }
      );
    }

    // 2. Sync XP, Manna, Title, Badges & Streak atomically to game_profiles AND profiles
    const shouldSyncProfile =
      addXp !== 0 || addManna !== 0 || Boolean(newTitle) || Boolean(newBadge) || streak !== undefined || Boolean(lastActiveDate);

    let updatedProfileSummary: any = null;

    if (shouldSyncProfile) {
      const [{ data: existingGame }, { data: existingProfile }] = await Promise.all([
        supabase.from('game_profiles').select('*').eq('user_id', userId).maybeSingle(),
        supabase
          .from('profiles')
          .select('points, manna, badges, current_title, streak, full_name, email')
          .eq('id', userId)
          .maybeSingle(),
      ]);

      const baseXp = existingGame?.total_xp ?? existingProfile?.points ?? 100;
      const baseManna = existingGame?.manna ?? existingProfile?.manna ?? 100;
      const curXp = Math.max(100, baseXp + addXp);
      const curManna = Math.max(0, baseManna + addManna);
      const calculatedLevel = Math.floor(curXp / 500) + 1;

      const existingBadges: string[] = Array.isArray(existingProfile?.badges)
        ? [...existingProfile.badges]
        : Array.isArray(existingGame?.badges)
          ? [...existingGame.badges]
          : ['tan_tong'];
      if (newBadge && !existingBadges.includes(newBadge)) {
        existingBadges.push(newBadge);
      }

      let derivedTitle = existingProfile?.current_title || existingGame?.current_title || 'Tân Tòng Nhỏ';
      if (newTitle) {
        derivedTitle = newTitle;
      } else if (addXp > 0 && !existingProfile?.current_title) {
        if (calculatedLevel >= 10) derivedTitle = 'Tiến Sĩ Hội Thánh';
        else if (calculatedLevel >= 6) derivedTitle = 'Giáo Lý Viên';
        else if (calculatedLevel >= 3) derivedTitle = 'Lễ Sinh Siêng Năng';
        else if (calculatedLevel >= 2) derivedTitle = 'Tông Đồ Nhí';
      }

      const profileUpdates: Record<string, any> = {
        points: curXp,
        manna: curManna,
        badges: existingBadges,
        current_title: derivedTitle,
        updated_at: nowIso,
      };
      if (streak !== undefined) profileUpdates.streak = streak;
      if (lastActiveDate) profileUpdates.last_active_date = lastActiveDate;

      await Promise.all([
        supabase.from('profiles').update(profileUpdates).eq('id', userId),
        supabase.from('game_profiles').upsert(
          {
            user_id: userId,
            username: auth.user.email.split('@')[0] || auth.user.email,
            display_name: auth.user.displayName || existingProfile?.full_name || auth.user.email,
            level: calculatedLevel,
            total_xp: curXp,
            manna: curManna,
            current_title: derivedTitle,
            badges: existingBadges,
            updated_at: nowIso,
          },
          { onConflict: 'user_id' }
        ),
      ]);

      updatedProfileSummary = {
        points: curXp,
        total_xp: curXp,
        manna: curManna,
        level: calculatedLevel,
        current_title: derivedTitle,
        badges: existingBadges,
      };
    }

    const response = NextResponse.json({
      success: true,
      ...(updatedProfileSummary ? { profile: updatedProfileSummary } : {}),
    });
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || 'Lỗi lưu tiến độ game.' }, { status: 500 });
  }
}
