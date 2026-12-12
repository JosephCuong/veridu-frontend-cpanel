import { NextRequest, NextResponse } from 'next/server';
import { applyRefreshedAuthCookies, verifyApiAuth } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'quiz_manager');
    if (!auth.authenticated) {
      return auth.response!;
    }

    const body = await req.json();
    const rawUrl = String(body?.url || '').trim();
    if (!rawUrl) {
      return NextResponse.json({ success: false, error: 'Vui lòng nhập đường dẫn Google Sheets.' }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json({ success: false, error: 'Đường dẫn URL không hợp lệ.' }, { status: 400 });
    }

    if (parsedUrl.protocol !== 'https:' || parsedUrl.hostname !== 'docs.google.com' || !parsedUrl.pathname.startsWith('/spreadsheets/')) {
      return NextResponse.json(
        { success: false, error: 'Chỉ hỗ trợ đường dẫn Google Sheets hợp lệ (https://docs.google.com/spreadsheets/...).' },
        { status: 400 }
      );
    }

    let csvUrl = rawUrl;
    if (rawUrl.includes('/edit')) {
      const gidMatch = rawUrl.match(/[?&#]gid=(\d+)/);
      const base = rawUrl.replace(/\/edit.*$/, '/export?format=csv');
      csvUrl = gidMatch ? `${base}&gid=${gidMatch[1]}` : base;
    }

    const upstream = await fetch(csvUrl, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          success: false,
          error: `Không thể đọc Google Sheets (HTTP ${upstream.status}). Hãy bật chia sẻ quyền "Bất kỳ ai có liên kết đều có thể xem".`,
        },
        { status: 400 }
      );
    }

    const csvText = await upstream.text();
    if (csvText.trim().startsWith('<!DOCTYPE html') || csvText.includes('accounts.google.com')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Google Sheets yêu cầu đăng nhập. Vui lòng bật chia sẻ công khai "Bất kỳ ai có liên kết đều có thể xem".',
        },
        { status: 400 }
      );
    }

    const res = NextResponse.json({ success: true, csv: csvText });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi khi tải Google Sheets.' }, { status: 500 });
  }
}
