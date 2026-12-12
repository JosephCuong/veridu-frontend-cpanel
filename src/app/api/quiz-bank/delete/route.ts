import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { applyRefreshedAuthCookies, verifyApiAuth } from '@/lib/apiAuth';

export async function DELETE(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'admin');
    if (!auth.authenticated) {
      return auth.response!;
    }
    const supabase = getSupabaseServerClient();
    const { searchParams } = new URL(req.url);
    const singleId = searchParams.get('id');
    const multiIdsParam = searchParams.get('ids');

    let ids: number[] = [];
    if (singleId) {
      const parsed = Number(singleId);
      if (!Number.isNaN(parsed)) ids.push(parsed);
    }
    if (multiIdsParam) {
      ids = ids.concat(
        multiIdsParam
          .split(',')
          .map((s) => Number(s.trim()))
          .filter((n) => !Number.isNaN(n))
      );
    }

    if (ids.length === 0) {
      try {
        const body = await req.json();
        if (Array.isArray(body?.ids)) {
          ids = body.ids.map((v: any) => Number(v)).filter((n: number) => !Number.isNaN(n));
        }
      } catch {
        // Ignore empty body
      }
    }

    const uniqueIds = Array.from(new Set(ids));
    if (uniqueIds.length === 0) {
      return NextResponse.json({ success: false, error: 'Thiếu ID câu hỏi cần xóa.' }, { status: 400 });
    }

    const { error } = await supabase
      .from('catechism_quiz_bank')
      .delete()
      .in('id', uniqueIds);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({
      success: true,
      deletedCount: uniqueIds.length,
      message: `Đã xóa ${uniqueIds.length} câu hỏi thành công.`,
    });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
