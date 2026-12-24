import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyApiAuth(request, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const { searchParams } = new URL(request.url);
    const requestedUserId = searchParams.get('userId');
    const scope = searchParams.get('scope');
    const fetchAllAsAdmin = auth.user.isAdmin && scope === 'all';
    const targetUserId =
      auth.user.isAdmin && requestedUserId ? requestedUserId : auth.user.id;

    const supabase = getSupabaseServerClient();

    let postsQuery = supabase
      .from('posts')
      .select('id, slug, title, category, status, views, created_at, article_type')
      .order('created_at', { ascending: false });
    if (!fetchAllAsAdmin) {
      postsQuery = postsQuery.eq('author_id', targetUserId);
    }

    let resourcesQuery = supabase
      .from('library_items')
      .select('id, slug, title, category, item_type, format, status, view_count, download_count, created_at')
      .order('created_at', { ascending: false });
    if (!fetchAllAsAdmin) {
      resourcesQuery = resourcesQuery.eq('author_id', targetUserId);
    }

    let coursesQuery = supabase
      .from('courses')
      .select('id, slug, title, thumbnail, category, published, level, total_duration, status, updated_at, created_at, lessons(count)')
      .order('created_at', { ascending: false });
    if (!fetchAllAsAdmin) {
      coursesQuery = coursesQuery.eq('author_id', targetUserId);
    }

    const [{ data: posts }, { data: resources }, { data: courses }] = await Promise.all([
      postsQuery.limit(fetchAllAsAdmin ? 40 : 100),
      resourcesQuery.limit(fetchAllAsAdmin ? 40 : 100),
      coursesQuery.limit(fetchAllAsAdmin ? 40 : 100),
    ]);

    const response = NextResponse.json({
      posts: posts || [],
      resources: resources || [],
      courses: courses || [],
    });
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
