import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ success: false, error: 'Thiếu slug' }, { status: 400 });
    }

    const db = getSupabaseServerClient();
    const { data, error } = await db
      .from('posts')
      .select('views')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy bài viết' }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        views: Number(data.views || 0),
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err) {
    console.error('GET /api/posts/view error:', err);
    return NextResponse.json({ success: false, error: 'Lỗi máy chủ' }, { status: 500 });
  }
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug || slug.length > 250) {
      return NextResponse.json({ success: false, error: 'Slug không hợp lệ' }, { status: 400 });
    }

    const db = getSupabaseServerClient();
    const { data: rpcRows, error: rpcError } = await db.rpc('increment_post_view', {
      p_slug: slug,
    });

    if (!rpcError && Array.isArray(rpcRows) && rpcRows.length > 0) {
      return NextResponse.json(
        {
          success: true,
          views: Number(rpcRows[0].views || 0),
        },
        {
          headers: {
            'Cache-Control': 'no-store, max-age=0',
          },
        }
      );
    }

    // Safe fallback if RPC returned empty
    const { data: current } = await db
      .from('posts')
      .select('id, views')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (!current) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy bài viết' }, { status: 404 });
    }

    const nextViews = Number(current.views || 0) + 1;
    await db.from('posts').update({ views: nextViews }).eq('id', current.id);

    return NextResponse.json(
      {
        success: true,
        views: nextViews,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err) {
    console.error('POST /api/posts/view error:', err);
    return NextResponse.json({ success: false, error: 'Lỗi máy chủ' }, { status: 500 });
  }
}
