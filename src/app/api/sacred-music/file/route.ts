import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { extractGoogleDriveId } from '@/lib/sacredMusic';
import { verifyPdfStreamToken } from '@/lib/sacredMusicToken';

export const dynamic = 'force-dynamic';

const FETCH_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/pdf,*/*;q=0.8',
};

async function fetchPdfFromDrive(fileId: string): Promise<Response> {
  const initialUrl = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
  let res = await fetch(initialUrl, { headers: FETCH_HEADERS, redirect: 'follow' });
  const ctype = (res.headers.get('content-type') || '').toLowerCase();

  if (ctype.includes('text/html')) {
    const html = await res.text();
    // Handle Google Drive virus scan confirmation interstitial for larger files
    const confirmMatch =
      html.match(/confirm=([0-9A-Za-z_-]+)/) ||
      html.match(/name="confirm"\s+value="([^"]+)"/);
    const uuidMatch = html.match(/name="uuid"\s+value="([^"]+)"/);

    if (confirmMatch && confirmMatch[1]) {
      const params = new URLSearchParams({
        export: 'download',
        id: fileId,
        confirm: confirmMatch[1],
      });
      if (uuidMatch && uuidMatch[1]) {
        params.set('uuid', uuidMatch[1]);
      }
      const confirmedUrl = `https://drive.usercontent.google.com/download?${params.toString()}`;
      res = await fetch(confirmedUrl, { headers: FETCH_HEADERS, redirect: 'follow' });
    } else {
      // Try direct usercontent endpoint before failing
      const directUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;
      const retryRes = await fetch(directUrl, { headers: FETCH_HEADERS, redirect: 'follow' });
      const retryType = (retryRes.headers.get('content-type') || '').toLowerCase();
      if (!retryType.includes('text/html')) {
        res = retryRes;
      } else {
        throw new Error('GOOGLE_DRIVE_AUTH_REQUIRED');
      }
    }
  }

  return res;
}

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token') || '';
    const payload = await verifyPdfStreamToken(token);
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: 'Liên kết xem/tải bản nhạc đã hết hạn (quá 10 phút) hoặc không hợp lệ. Vui lòng bấm lại nút xem/tải.',
        },
        { status: 401 }
      );
    }

    const db = getSupabaseServerClient();
    const { data: item, error } = await db
      .from('sacred_music')
      .select('id, slug, title, pdf_url, pdf_drive_id, status')
      .eq('slug', payload.slug)
      .maybeSingle();

    if (error || !item) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy bản nhạc PDF.' }, { status: 404 });
    }

    const rawPdfUrl = (item.pdf_url || '').trim();
    const driveId = extractGoogleDriveId(item.pdf_drive_id || rawPdfUrl);

    if (!driveId && !rawPdfUrl) {
      return NextResponse.json({ success: false, error: 'Bài Thánh Ca này chưa có tệp PDF.' }, { status: 404 });
    }

    let upstreamRes: Response;
    if (rawPdfUrl && !rawPdfUrl.includes('drive.google.com') && !rawPdfUrl.includes('docs.google.com')) {
      // Direct CDN / cdn.cruxveritatis.org / HTTPS PDF file
      upstreamRes = await fetch(rawPdfUrl, { headers: FETCH_HEADERS, redirect: 'follow' });
    } else if (driveId) {
      upstreamRes = await fetchPdfFromDrive(driveId);
    } else {
      return NextResponse.json({ success: false, error: 'Nguồn tệp PDF không hợp lệ.' }, { status: 400 });
    }

    const upstreamType = (upstreamRes.headers.get('content-type') || '').toLowerCase();
    if (!upstreamRes.ok || upstreamType.includes('text/html')) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Không thể tải tệp PDF từ kho lưu trữ (tệp có thể chưa bật quyền chia sẻ công khai hoặc bị Google Drive giới hạn). Vui lòng báo Ban Quản Trị VERIDU.',
        },
        { status: 502 }
      );
    }

    const safeFileName = `${item.slug.replace(/[^a-zA-Z0-9_-]/g, '-')}.pdf`;
    const disposition = payload.mode === 'download' ? 'attachment' : 'inline';

    const headers = new Headers();
    headers.set('Content-Type', 'application/pdf');
    headers.set('Content-Disposition', `${disposition}; filename="${safeFileName}"`);
    headers.set('Cache-Control', 'private, no-store, max-age=0');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    headers.set('X-Robots-Tag', 'noindex, nofollow');

    const contentLength = upstreamRes.headers.get('content-length');
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }

    return new NextResponse(upstreamRes.body as any, {
      status: 200,
      headers,
    });
  } catch (err: any) {
    const isDriveAuth = err?.message === 'GOOGLE_DRIVE_AUTH_REQUIRED';
    return NextResponse.json(
      {
        success: false,
        error: isDriveAuth
          ? 'Tệp PDF trên Google Drive chưa mở quyền chia sẻ ("Anyone with the link"). Vui lòng báo Ban Quản Trị kiểm tra lại tệp nguồn.'
          : 'Lỗi máy chủ khi truyền tải tệp PDF.',
      },
      { status: isDriveAuth ? 502 : 500 }
    );
  }
}
