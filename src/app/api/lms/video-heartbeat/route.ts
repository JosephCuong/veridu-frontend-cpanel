import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { SectionProgressState } from '@/types/lms';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const body = await req.json();
    const courseId = Number(body.courseId);
    const lessonId = Number(body.lessonId);
    const sectionId = Number(body.sectionId);
    const incomingWatched = Math.max(0, Number(body.maxWatchedSec) || 0);
    const durationSec = Math.max(0, Number(body.durationSec) || 0);
    const incomingCheckpoints: string[] = Array.isArray(body.passedCheckpoints)
      ? body.passedCheckpoints.map((x: any) => String(x))
      : [];
    const incomingCompleted = Boolean(body.videoCompleted);
    const totalSectionsCount = Math.max(1, Number(body.totalSectionsCount) || 1);

    if (!courseId || !sectionId) {
      return NextResponse.json({ success: false, error: 'Thiếu courseId hoặc sectionId.' }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { data: existing } = await supabase
      .from('user_course_progress')
      .select('completed_sections, section_states, progress_percent, is_certified')
      .eq('user_id', auth.user.id)
      .eq('course_id', courseId)
      .maybeSingle();

    const prevStates: Record<string, SectionProgressState> =
      existing?.section_states && typeof existing.section_states === 'object'
        ? { ...existing.section_states }
        : {};

    const secKey = String(sectionId);
    const prevSec: SectionProgressState = prevStates[secKey] || {};

    // Monotonic watch progress & merged checkpoint set
    const mergedWatched = Math.max(Number(prevSec.maxWatchedSec) || 0, Math.round(incomingWatched));
    const mergedDuration = Math.max(Number(prevSec.durationSec) || 0, Math.round(durationSec));
    const mergedCheckpoints = Array.from(
      new Set([...(prevSec.passedCheckpoints || []), ...incomingCheckpoints])
    );

    const isCompletedByRatio =
      mergedDuration > 0 ? mergedWatched / mergedDuration >= 0.93 : false;
    const videoCompleted = Boolean(prevSec.videoCompleted || (incomingCompleted && (mergedDuration === 0 || isCompletedByRatio)));

    const nowIso = new Date().toISOString();
    prevStates[secKey] = {
      ...prevSec,
      maxWatchedSec: mergedWatched,
      durationSec: mergedDuration,
      passedCheckpoints: mergedCheckpoints,
      videoCompleted,
      updatedAt: nowIso,
    };

    const completedSections: Array<number | string> = Array.isArray(existing?.completed_sections)
      ? [...existing.completed_sections]
      : [];

    const progressPercent = Math.min(
      100,
      Math.round((completedSections.length / totalSectionsCount) * 100)
    );

    const { error: upsertErr } = await supabase
      .from('user_course_progress')
      .upsert(
        {
          user_id: auth.user.id,
          course_id: courseId,
          current_lesson_id: lessonId || null,
          current_section_id: sectionId,
          completed_sections: completedSections,
          section_states: prevStates,
          progress_percent: Math.max(existing?.progress_percent || 0, progressPercent),
          is_certified: Boolean(existing?.is_certified || progressPercent >= 100),
          last_accessed_at: nowIso,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,course_id' }
      );

    if (upsertErr) {
      return NextResponse.json({ success: false, error: upsertErr.message }, { status: 500 });
    }

    const res = NextResponse.json({
      success: true,
      state: prevStates[secKey],
    });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi đồng bộ tiến độ video.' }, { status: 500 });
  }
}
