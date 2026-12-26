import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth } from '@/lib/apiAuth';
import {
  MARIAN_BLESSING_VERSES,
  MARIAN_CAMPAIGN_SLUG,
  MARIAN_DEADLINE_ISO_UTC,
  MARIAN_PASS_SCORE,
  MARIAN_QUIZ_QUESTIONS,
} from '@/config/marianQuizData';

export const dynamic = 'force-dynamic';

function generateEntryCode(prefix: string): string {
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  const num = 1000 + (((bytes[0] << 8) | bytes[1]) % 9000);
  return `${prefix}-${num}`;
}

function escapeIlikeLiteral(input: string): string {
  return input.replace(/[\\%_]/g, '\\$&');
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const campaignSlug =
      typeof body?.campaignSlug === 'string' && body.campaignSlug.trim()
        ? body.campaignSlug.trim()
        : MARIAN_CAMPAIGN_SLUG;

    if (campaignSlug !== MARIAN_CAMPAIGN_SLUG) {
      return NextResponse.json(
        { success: false, error: 'Chương trình đố vui không hợp lệ hoặc đã kết thúc.' },
        { status: 400 }
      );
    }

    const fullName = String(body?.fullName || '').trim().slice(0, 120);
    const christianName = String(body?.christianName || '').trim().slice(0, 80);
    const facebookName = String(body?.facebookName || '').trim().slice(0, 120);
    const parishDiocese = String(body?.parishDiocese || '').trim().slice(0, 160);
    const answers = Array.isArray(body?.answers) ? body.answers : [];

    if (fullName.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Vui lòng nhập Họ và Tên (tối thiểu 2 ký tự).' },
        { status: 400 }
      );
    }
    if (facebookName.length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: 'Vui lòng nhập Tên tài khoản Facebook để Ban Tổ Chức đối chiếu trao quà.',
        },
        { status: 400 }
      );
    }
    if (answers.length !== MARIAN_QUIZ_QUESTIONS.length) {
      return NextResponse.json(
        { success: false, error: 'Vui lòng trả lời đầy đủ cả 5 câu đố trước khi nộp bài.' },
        { status: 400 }
      );
    }

    // Server-side grading (never trust client score)
    let score = 0;
    const results = MARIAN_QUIZ_QUESTIONS.map((q, idx) => {
      const chosen = Number(answers[idx]);
      const isCorrect = Number.isInteger(chosen) && chosen === q.correctIndex;
      if (isCorrect) score += 1;
      return {
        id: q.id,
        order: q.order,
        chosenIndex: Number.isInteger(chosen) ? chosen : -1,
        correctIndex: q.correctIndex,
        isCorrect,
        scriptureRef: q.scriptureRef,
        cccRef: q.cccRef,
        explanation: q.explanation,
        readMoreHref: q.readMoreHref,
        readMoreLabel: q.readMoreLabel,
      };
    });

    const supabase = getSupabaseServerClient();

    // Load live campaign deadline & Facebook post URL from DB
    const { data: campaign } = await supabase
      .from('giveaway_campaigns')
      .select('slug, deadline_at, facebook_post_url, is_active')
      .eq('slug', campaignSlug)
      .maybeSingle();

    const deadlineIso = campaign?.deadline_at || MARIAN_DEADLINE_ISO_UTC;
    const facebookPostUrl = campaign?.facebook_post_url || 'https://www.facebook.com';
    const isBeforeDeadline = Date.now() <= new Date(deadlineIso).getTime();
    const passed = score >= MARIAN_PASS_SCORE;
    const eligibleForDraw = passed && isBeforeDeadline;

    // Optional session verification (never fails guests)
    const auth = await verifyApiAuth(request, 'any');
    const userId = auth.authenticated && auth.user ? auth.user.id : null;

    const blessingVerse =
      MARIAN_BLESSING_VERSES[Math.floor(Math.random() * MARIAN_BLESSING_VERSES.length)];

    let entryCode: string | null = null;
    let alreadyRegistered = false;
    let bonusAwarded = false;

    if (passed) {
      // Anti-duplicate: reuse existing ballot code for same Facebook account (case-insensitive)
      const { data: existing } = await supabase
        .from('christmas_quiz_entries')
        .select('entry_code, eligible_for_draw, score')
        .eq('campaign_slug', campaignSlug)
        .ilike('facebook_name', escapeIlikeLiteral(facebookName))
        .gte('score', MARIAN_PASS_SCORE)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (existing?.entry_code) {
        entryCode = existing.entry_code;
        alreadyRegistered = true;
      } else {
        for (let attempt = 0; attempt < 8; attempt++) {
          const candidate = generateEntryCode('MARIA');
          const { error: insErr } = await supabase
            .from('christmas_quiz_entries')
            .insert({
              entry_code: candidate,
              christian_name: christianName,
              full_name: fullName,
              facebook_name: facebookName,
              parish_diocese: parishDiocese,
              score,
              total_questions: MARIAN_QUIZ_QUESTIONS.length,
              eligible_for_draw: eligibleForDraw,
              user_id: userId,
              campaign_slug: campaignSlug,
            });

          if (!insErr) {
            entryCode = candidate;
            break;
          }
          if (insErr.code !== '23505') {
            console.error('[giveaway/submit] Insert error:', insErr);
            return NextResponse.json(
              { success: false, error: 'Không thể lưu mã dự thưởng lúc này. Vui lòng thử lại.' },
              { status: 500 }
            );
          }
        }
      }

      // Award +200 Manna / XP & badge once per logged-in user
      if (userId) {
        try {
          const { data: prof } = await supabase
            .from('profiles')
            .select('points, manna, badges, full_name')
            .eq('id', userId)
            .maybeSingle();

          const currentBadges: string[] = Array.isArray(prof?.badges)
            ? [...prof.badges]
            : ['tan_tong'];
          if (!currentBadges.includes('theotokos_2027')) {
            currentBadges.push('theotokos_2027');
            const newPoints = (prof?.points ?? 100) + 200;
            const newManna = (prof?.manna ?? 100) + 200;
            const nowIso = new Date().toISOString();

            await Promise.all([
              supabase
                .from('profiles')
                .update({
                  points: newPoints,
                  manna: newManna,
                  badges: currentBadges,
                  updated_at: nowIso,
                })
                .eq('id', userId),
              supabase.from('game_profiles').upsert(
                {
                  user_id: userId,
                  display_name: prof?.full_name || fullName,
                  total_xp: newPoints,
                  manna: newManna,
                  badges: currentBadges,
                  updated_at: nowIso,
                },
                { onConflict: 'user_id' }
              ),
            ]);
            bonusAwarded = true;
          }
        } catch (bonusErr) {
          console.warn('[giveaway/submit] Bonus warning:', bonusErr);
        }
      }
    }

    return NextResponse.json({
      success: true,
      score,
      total: MARIAN_QUIZ_QUESTIONS.length,
      passed,
      isBeforeDeadline,
      eligibleForDraw: alreadyRegistered ? true : eligibleForDraw,
      alreadyRegistered,
      entryCode,
      facebookPostUrl,
      bonusAwarded,
      blessingVerse,
      results,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Lỗi máy chủ khi chấm bài đố vui.' },
      { status: 500 }
    );
  }
}
