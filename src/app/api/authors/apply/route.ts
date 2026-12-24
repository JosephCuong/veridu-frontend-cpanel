import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth } from '@/lib/apiAuth';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { sendAdminNewApplicationAlert } from '@/lib/emailService';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      full_name,
      christian_name,
      email,
      phone,
      diocese,
      parish,
      role_applied,
      bio,
      specialty,
      sample_work_url,
      turnstileToken,
    } = body || {};

    // 1. Verify Cloudflare Turnstile anti-bot protection
    const turnstile = await verifyTurnstileToken(request, turnstileToken, 'author_apply');
    if (!turnstile.ok) {
      return NextResponse.json(
        { error: turnstile.error || 'Xác thực chống bot Cloudflare không thành công.' },
        { status: 403 }
      );
    }

    if (!full_name || !email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Vui lòng điền họ tên và email hợp lệ!' }, { status: 400 });
    }

    // 2. Derive user_id strictly from verified server session (never trust body.user_id)
    const auth = await verifyApiAuth(request, 'any');
    const verifiedUserId = auth.authenticated && auth.user ? auth.user.id : null;

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from('author_applications')
      .insert([
        {
          user_id: verifiedUserId,
          full_name: String(full_name).trim().slice(0, 120),
          christian_name: christian_name ? String(christian_name).trim().slice(0, 80) : null,
          email: email.trim().toLowerCase().slice(0, 160),
          phone: phone ? String(phone).trim().slice(0, 32) : null,
          diocese: diocese ? String(diocese).trim().slice(0, 120) : null,
          parish: parish ? String(parish).trim().slice(0, 120) : null,
          role_applied: role_applied ? String(role_applied).trim().slice(0, 40) : 'author',
          bio: bio ? String(bio).trim().slice(0, 1500) : null,
          specialty: specialty ? String(specialty).trim().slice(0, 200) : null,
          sample_work_url: sample_work_url ? String(sample_work_url).trim().slice(0, 500) : null,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Lỗi khi nộp đơn tác giả:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Gửi email thông báo cho Quản Trị Viên (non-blocking)
    sendAdminNewApplicationAlert({
      id: data?.id,
      full_name: data?.full_name || full_name,
      christian_name: data?.christian_name || christian_name,
      email: data?.email || email,
      phone: data?.phone || phone,
      diocese: data?.diocese || diocese,
      parish: data?.parish || parish,
      role_applied: data?.role_applied || role_applied,
      bio: data?.bio || bio,
      specialty: data?.specialty || specialty,
      sample_work_url: data?.sample_work_url || sample_work_url,
    }).catch((err) => console.error('[API apply] Lỗi gửi email cảnh báo cho Admin:', err));

    return NextResponse.json({
      success: true,
      message: 'Đơn đăng ký của bạn đã được gửi thành công! Ban Quản Trị VERIDU sẽ liên hệ sớm nhất.',
      data,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Lỗi máy chủ' }, { status: 500 });
  }
}
