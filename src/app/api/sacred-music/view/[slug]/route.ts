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
      .from('sacred_music')
      .select('views, downloads')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy bản nhạc' }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        views: Number(data.views || 0),
        downloads: Number(data.downloads || 0),
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err) {
    console.error('GET /api/sacred-music/view error:', err);
    return NextResponse.json({ success: false, error: 'Lỗi máy chủ' }, { status: 500 });
  }
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ success: false, error: 'Thiếu slug' }, { status: 400 });
    }

    const db = getSupabaseServerClient();
    const { data: rpcRows, error: rpcError } = await db.rpc('increment_sacred_music_view', {
      p_slug: slug,
    });

    if (!rpcError && Array.isArray(rpcRows) && rpcRows.length > 0) {
      return NextResponse.json(
        {
          success: true,
          views: Number(rpcRows[0].views || 0),
          downloads: Number(rpcRows[0].downloads || 0),
        },
        {
          headers: {
            'Cache-Control': 'no-store, max-age=0',
          },
        }
      );
    }

    // Fallback if RPC returned empty or errored
    const { data: current } = await db
      .from('sacred_music')
      .select('id, views, downloads')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (!current) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy bản nhạc' }, { status: 404 });
    }

    const nextViews = Number(current.views || 0) + 1;
    await db.from('sacred_music').update({ views: nextViews }).eq('id', current.id);

    return NextResponse.json(
      {
        success: true,
        views: nextViews,
        downloads: Number(current.downloads || 0),
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err) {
    console.error('POST /api/sacred-music/view error:', err);
    return NextResponse.json({ success: false, error: 'Lỗi máy chủ' }, { status: 500 });
  }
}
