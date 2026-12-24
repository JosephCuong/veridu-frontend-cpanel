import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const resolved = await params;
    const slug = resolved.slug;

    if (!slug) {
      return NextResponse.json({ error: 'Thiếu slug tác phẩm' }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();

    // 1. Lấy thông tin tệp từ Supabase
    const { data: item, error: itemError } = await supabase
      .from('library_items')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (itemError || !item) {
      return NextResponse.json({ error: 'Không tìm thấy tài liệu trong thư viện' }, { status: 404 });
    }

    let verifiedUserId: string | null = null;
    let refreshedSession = undefined;

    // 2. Kiểm tra đăng nhập & hạn mức tải phía server nếu tài liệu yêu cầu đăng nhập
    if (item.download_permission_level !== 'public') {
      const auth = await verifyApiAuth(request, 'any');
      if (!auth.authenticated || !auth.user) {
        return NextResponse.json(
          { error: 'Vui lòng đăng nhập tài khoản để tải tài liệu này' },
          { status: 401 }
        );
      }

      verifiedUserId = auth.user.id;
      refreshedSession = auth.refreshedSession;

      const isUnlimited = auth.user.isAdmin || auth.user.isAuthor;
      if (!isUnlimited) {
        const maxQuota = 5;
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { count } = await supabase
          .from('download_logs')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', verifiedUserId)
          .gte('downloaded_at', oneDayAgo);

        if ((count || 0) >= maxQuota) {
          return NextResponse.json(
            {
              error: 'Bạn đã sử dụng hết 5 lượt tải miễn phí trong hôm nay. Hạn mức sẽ tự động đặt lại sau 24h.',
              remainingQuota: 0,
              maxQuota,
            },
            { status: 429 }
          );
        }
      }
    }

    // 3. Ghi nhận lượt tải bằng service_role
    if (verifiedUserId) {
      await supabase.from('download_logs').insert({
        user_id: verifiedUserId,
        item_id: item.id,
        item_slug: item.slug,
      });
    }
    await supabase
      .from('library_items')
      .update({ download_count: (item.download_count || 0) + 1 })
      .eq('id', item.id);

    // 4. Trả về link tải tệp
    let downloadTarget = item.file_url || '';
    if (item.drive_file_id && (!downloadTarget || downloadTarget.includes('raw.githubusercontent.com'))) {
      downloadTarget = `https://drive.google.com/uc?export=download&id=${item.drive_file_id}`;
    }

    const formatLower = String(item.format || '').toLowerCase();
    const ext = formatLower.includes('docx') ? 'docx' : formatLower.includes('pptx') ? 'pptx' : 'pdf';

    const response = NextResponse.json({
      success: true,
      downloadUrl: downloadTarget,
      title: item.title,
      format: item.format,
      fileName: `${item.slug}.${ext}`,
    });
    return applyRefreshedAuthCookies(response, refreshedSession);
  } catch (err: any) {
    console.error('Lỗi khi xử lý tải tài liệu:', err);
    return NextResponse.json({ error: 'Lỗi máy chủ nội bộ' }, { status: 500 });
  }
}
