import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth } from '@/lib/apiAuth';
import { CHRISTMAS_HERO_CONFIG } from '@/config/liturgicalSeasonConfig';
import {
  CHRISTMAS_BLESSING_VERSES,
  CHRISTMAS_GIVEAWAY_CAMPAIGN_SLUG,
  CHRISTMAS_GIVEAWAY_PASS_SCORE,
  CHRISTMAS_QUIZ_QUESTIONS,
} from '@/config/christmasQuizData';

export const dynamic = 'force-dynamic';

function generateEntryCode(): string {
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  const num = 1000 + (((bytes[0] << 8) | bytes[1]) % 9000);
  return `NOEL-${num}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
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
        { success: false, error: 'Vui lòng nhập Tên tài khoản Facebook để Ban Tổ Chức đối chiếu trao quà.' },
        { status: 400 }
      );
    }
    if (answers.length !== CHRISTMAS_QUIZ_QUESTIONS.length) {
      return NextResponse.json(
        { success: false, error: 'Vui lòng trả lời đầy đủ cả 5 câu đố trước khi nộp bài.' },
        { status: 400 }
      );
    }

    // Server-side grading (never trust client score)
    let score = 0;
    const results = CHRISTMAS_QUIZ_QUESTIONS.map((q, idx) => {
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

    const deadlineMs = new Date(CHRISTMAS_HERO_CONFIG.giveawayDeadlineIsoUtc).getTime();
    const isBeforeDeadline = Date.now() <= deadlineMs;
    const passed = score >= CHRISTMAS_GIVEAWAY_PASS_SCORE;
    const eligibleForDraw = passed && isBeforeDeadline;

    // Optional auth check (attach logged-in user_id & award Manna bonus)
    const auth = await verifyApiAuth(request, 'any');
    const userId = auth.authenticated && auth.user ? auth.user.id : null;

    const blessingVerse =
      CHRISTMAS_BLESSING_VERSES[
        Math.floor(Math.random() * CHRISTMAS_BLESSING_VERSES.length)
      ];

    let entryCode: string | null = null;
    let bonusAwarded = false;

    if (passed) {
      const supabase = getSupabaseServerClient();

      // Insert with retry in case of rare 4-digit code collision
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = generateEntryCode();
        const { error: insErr } = await supabase
          .from('christmas_quiz_entries')
          .insert({
            entry_code: candidate,
            christian_name: christianName,
            full_name: fullName,
            facebook_name: facebookName,
            parish_diocese: parishDiocese,
            score,
            total_questions: CHRISTMAS_QUIZ_QUESTIONS.length,
            eligible_for_draw: eligibleForDraw,
            user_id: userId,
            campaign_slug: CHRISTMAS_GIVEAWAY_CAMPAIGN_SLUG,
          });

        if (!insErr) {
          entryCode = candidate;
          break;
        }
        if (insErr.code !== '23505') {
          console.error('[christmas-quiz/submit] Insert error:', insErr);
          return NextResponse.json(
            { success: false, error: 'Không thể lưu mã dự thưởng lúc này. Vui lòng thử lại.' },
            { status: 500 }
          );
        }
      }

      // Bonus +200 Manna / XP & Christmas badge once per logged-in user
      if (userId) {
        try {
          const { data: prof } = await supabase
            .from('profiles')
            .select('points, manna, badges, full_name')
            .eq('id', userId)
            .maybeSingle();

          const currentBadges: string[] = Array.isArray(prof?.badges) ? [...prof.badges] : ['tan_tong'];
          if (!currentBadges.includes('star_bethlehem_2026')) {
            currentBadges.push('star_bethlehem_2026');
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
          console.warn('[christmas-quiz/submit] Bonus warning:', bonusErr);
        }
      }
    }

    return NextResponse.json({
      success: true,
      score,
      total: CHRISTMAS_QUIZ_QUESTIONS.length,
      passed,
      isBeforeDeadline,
      eligibleForDraw,
      entryCode,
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
