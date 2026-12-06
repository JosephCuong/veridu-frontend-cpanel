import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { extractGoogleDriveId } from '@/lib/sacredMusic';
import { signPdfStreamToken } from '@/lib/sacredMusicToken';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ success: false, error: 'Thiếu mã bài Thánh Ca.' }, { status: 400 });
    }

    // Strict login requirement for PDF sheet music access & download
    const auth = await verifyApiAuth(request, 'any');
    if (!auth.authenticated || !auth.user) {
      return NextResponse.json(
        {
          success: false,
          requiresAuth: true,
          error: 'Phiên đăng nhập đã hết hạn hoặc chưa đăng nhập. Vui lòng đăng nhập tài khoản VERIDU để xem trước và tải bản nhạc PDF.',
        },
        { status: 401 }
      );
    }

    const db = getSupabaseServerClient();
    const [{ data: item, error }, { data: entitlements }] = await Promise.all([
      db
        .from('sacred_music')
        .select('id, slug, title, pdf_url, pdf_drive_id, downloads, status')
        .eq('slug', slug)
        .maybeSingle(),
      db
        .from('user_entitlements')
        .select('id')
        .eq('user_id', auth.user.id)
        .limit(1),
    ]);

    if (error || !item || (item.status !== 'published' && !auth.user.isAdmin)) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy bản nhạc này.' }, { status: 404 });
    }

    const driveId = extractGoogleDriveId(item.pdf_drive_id || item.pdf_url);
    const rawPdfUrl = (item.pdf_url || '').trim();

    if (!driveId && !rawPdfUrl) {
      return NextResponse.json(
        { success: false, error: 'Bài Thánh Ca này hiện chưa có tệp PDF đính kèm.' },
        { status: 404 }
      );
    }

    const mode = request.nextUrl.searchParams.get('mode') === 'preview' ? 'preview' : 'download';

    // Increment downloads counter atomically via SECURITY DEFINER RPC only on actual download (not mere preview)
    let nextDownloads = Number(item.downloads || 0);
    if (mode === 'download') {
      const { data: rpcRows, error: rpcErr } = await db.rpc('increment_sacred_music_download', {
        p_slug: slug,
      });

      if (!rpcErr && Array.isArray(rpcRows) && rpcRows.length > 0) {
        nextDownloads = Number(rpcRows[0].downloads || nextDownloads + 1);
      } else {
        nextDownloads += 1;
        await db
          .from('sacred_music')
          .update({ downloads: nextDownloads })
          .eq('id', item.id);
      }

      try {
        revalidatePath('/thanh-nhac');
        revalidatePath(`/thanh-nhac/${slug}`);
      } catch {}
    }

    // Mint short-lived (10 min) signed stream URLs — never expose raw Google Drive links to browser
    const [previewToken, downloadToken] = await Promise.all([
      signPdfStreamToken({ sub: auth.user.id, slug: item.slug, mode: 'preview' }),
      signPdfStreamToken({ sub: auth.user.id, slug: item.slug, mode: 'download' }),
    ]);

    const previewUrl = `/api/sacred-music/file?token=${encodeURIComponent(previewToken)}`;
    const downloadUrl = `/api/sacred-music/file?token=${encodeURIComponent(downloadToken)}`;

    // Admins and supporters with active entitlements skip the 5-second preparation gate
    const skipWait = Boolean(auth.user.isAdmin || (Array.isArray(entitlements) && entitlements.length > 0));

    const res = NextResponse.json(
      {
        success: true,
        title: item.title,
        fileName: `${item.slug}.pdf`,
        downloadUrl,
        previewUrl,
        downloads: nextDownloads,
        skipWait,
        expiresInSec: 600,
      },
      {
        headers: {
          'Cache-Control': 'private, no-store, max-age=0',
        },
      }
    );

    // If caller authenticated via Bearer fallback (e.g. client session healed stale cookie), sync access cookie
    if (auth.refreshedSession) {
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }
    if (auth.accessToken && request.headers.get('authorization')?.startsWith('Bearer ')) {
      const isProd = process.env.NODE_ENV === 'production';
      res.cookies.set('veridu_auth_token', auth.accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 72 * 60 * 60,
      });
    }

    return res;
  } catch (err: any) {
    console.error('API /api/sacred-music/download error:', err);
    return NextResponse.json({ success: false, error: 'Lỗi hệ thống khi xử lý tải PDF.' }, { status: 500 });
  }
}
