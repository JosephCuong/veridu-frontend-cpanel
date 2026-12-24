import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { SectionProgressState } from '@/types/lms';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const { searchParams } = new URL(req.url);
    const courseIdParam = searchParams.get('courseId');
    const supabase = getSupabaseServerClient();

    if (!courseIdParam) {
      const { data: rows, error: listErr } = await supabase
        .from('user_course_progress')
        .select('*, courses(id, slug, title, category, thumbnail)')
        .eq('user_id', auth.user.id)
        .order('last_accessed_at', { ascending: false });

      if (listErr) {
        return NextResponse.json({ success: false, error: listErr.message }, { status: 500 });
      }

      const courses = (rows || []).map((item: any) => ({
        id: item.id,
        courseId: item.course_id,
        title: item.courses?.title || 'Khóa học Giáo lý',
        slug: item.courses?.slug || 'khoa-hoc',
        category: item.courses?.category || '',
        thumbnail: item.courses?.thumbnail || '',
        progress: item.progress_percent || 0,
        completedLessons: item.completed_lessons || 0,
        totalLessons: item.total_lessons || 10,
      }));

      const listRes = NextResponse.json({ success: true, courses });
      return applyRefreshedAuthCookies(listRes, auth.refreshedSession);
    }

    const courseId = Number(courseIdParam);
    if (!courseId) {
      return NextResponse.json({ success: false, error: 'courseId không hợp lệ.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('user_course_progress')
      .select('*')
      .eq('user_id', auth.user.id)
      .eq('course_id', courseId)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({
      success: true,
      progress: data
        ? {
            courseId: data.course_id,
            userId: data.user_id,
            progressPercent: data.progress_percent || 0,
            completedSections: Array.isArray(data.completed_sections) ? data.completed_sections : [],
            sectionStates: data.section_states && typeof data.section_states === 'object' ? data.section_states : {},
            currentLessonId: data.current_lesson_id,
            currentSectionId: data.current_section_id,
            isCertified: Boolean(data.is_certified),
          }
        : null,
    });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tải tiến độ.' }, { status: 500 });
  }
}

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
    const totalSectionsCount = Math.max(1, Number(body.totalSectionsCount) || 1);
    const isCompleted = body.isCompleted !== false;
    const sectionStatePatch =
      body.sectionStatePatch && typeof body.sectionStatePatch === 'object'
        ? (body.sectionStatePatch as Partial<SectionProgressState>)
        : undefined;

    if (!courseId || !sectionId) {
      return NextResponse.json({ success: false, error: 'Thiếu courseId hoặc sectionId.' }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { data: existing } = await supabase
      .from('user_course_progress')
      .select('*')
      .eq('user_id', auth.user.id)
      .eq('course_id', courseId)
      .maybeSingle();

    let completedSections: Array<number | string> = Array.isArray(existing?.completed_sections)
      ? [...existing.completed_sections]
      : [];

    if (isCompleted && !completedSections.some((id) => String(id) === String(sectionId))) {
      completedSections = [...completedSections, sectionId];
    }

    const prevStates: Record<string, SectionProgressState> =
      existing?.section_states && typeof existing.section_states === 'object'
        ? { ...existing.section_states }
        : {};

    const nowIso = new Date().toISOString();
    if (sectionStatePatch) {
      const key = String(sectionId);
      prevStates[key] = {
        ...(prevStates[key] || {}),
        ...sectionStatePatch,
        updatedAt: nowIso,
      };
    }

    const progressPercent = Math.min(
      100,
      Math.round((completedSections.length / totalSectionsCount) * 100)
    );

    const { error } = await supabase
      .from('user_course_progress')
      .upsert(
        {
          user_id: auth.user.id,
          course_id: courseId,
          completed_sections: completedSections,
          section_states: prevStates,
          current_lesson_id: lessonId || existing?.current_lesson_id || null,
          current_section_id: sectionId,
          progress_percent: progressPercent,
          is_certified: progressPercent >= 100,
          last_accessed_at: nowIso,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,course_id' }
      );

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({
      success: true,
      progress: {
        courseId,
        userId: auth.user.id,
        progressPercent,
        completedSections,
        sectionStates: prevStates,
        currentLessonId: lessonId,
        currentSectionId: sectionId,
        isCertified: progressPercent >= 100,
      },
    });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi lưu tiến độ.' }, { status: 500 });
  }
}
