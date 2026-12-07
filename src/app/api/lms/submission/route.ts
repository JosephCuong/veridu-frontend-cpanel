import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { sendParentUdlChallengeNotice } from '@/lib/emailService';

export const dynamic = 'force-dynamic';

function generateVerifyToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const { searchParams } = new URL(req.url);
    const sectionId = Number(searchParams.get('sectionId'));
    const courseId = Number(searchParams.get('courseId'));

    const supabase = getSupabaseServerClient();
    let query = supabase
      .from('lms_section_submissions')
      .select('*')
      .eq('user_id', auth.user.id);

    if (sectionId) {
      query = query.eq('section_id', sectionId);
    } else if (courseId) {
      query = query.eq('course_id', courseId);
    }

    const { data, error } = sectionId ? await query.maybeSingle() : await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({
      success: true,
      submission: sectionId ? data : null,
      submissions: sectionId ? undefined : data || [],
    });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tải bài nộp.' }, { status: 500 });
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
    const submissionType = String(body.submissionType || '').trim();
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};
    const parentEmail = typeof body.parentEmail === 'string' ? body.parentEmail.trim() : '';

    if (!courseId || !lessonId || !sectionId || !['silence_journal', 'udl_challenge'].includes(submissionType)) {
      return NextResponse.json(
        { success: false, error: 'Dữ liệu bài nộp không hợp lệ.' },
        { status: 400 }
      );
    }

    // Silence journal is STRICTLY private (never exposed to class or teachers)
    const isPrivate = submissionType === 'silence_journal';

    const supabase = getSupabaseServerClient();
    const { data: existing } = await supabase
      .from('lms_section_submissions')
      .select('id, parent_verify_token')
      .eq('section_id', sectionId)
      .eq('user_id', auth.user.id)
      .maybeSingle();

    const parentVerifyToken =
      submissionType === 'udl_challenge'
        ? existing?.parent_verify_token || generateVerifyToken()
        : null;

    const nowIso = new Date().toISOString();
    const { data: saved, error } = await supabase
      .from('lms_section_submissions')
      .upsert(
        {
          course_id: courseId,
          lesson_id: lessonId,
          section_id: sectionId,
          user_id: auth.user.id,
          submission_type: submissionType,
          is_private: isPrivate,
          payload,
          parent_verify_token: parentVerifyToken,
          catechist_status: 'submitted',
          updated_at: nowIso,
        },
        { onConflict: 'section_id,user_id' }
      )
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    let emailSent = false;
    if (submissionType === 'udl_challenge' && parentEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail)) {
      const emailResult = await sendParentUdlChallengeNotice({
        parentEmail,
        studentName: auth.user.displayName || auth.user.email,
        courseTitle: String(body.courseTitle || 'Khóa học Giáo lý VERIDU'),
        challengeTitle: String(body.challengeTitle || 'Thử thách thực hành 7 ngày'),
        selectedOptionTitle: String(body.selectedOptionTitle || ''),
        selectedOptionDescription: String(body.selectedOptionDescription || ''),
      });
      emailSent = Boolean(emailResult?.success);
    }

    const res = NextResponse.json({
      success: true,
      submission: saved,
      emailSent,
    });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi lưu bài nộp.' }, { status: 500 });
  }
}
