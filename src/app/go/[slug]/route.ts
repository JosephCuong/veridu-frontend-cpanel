import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { BUILTIN_SPONSOR_LINKS, isSafeRedirectTarget } from '@/lib/sponsorLinks';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const cleanSlug = (slug || '').trim().toLowerCase();

    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      return NextResponse.redirect(new URL('/', request.url), { status: 302 });
    }

    let targetUrl = '';
    let dbRowId: number | null = null;
    let currentClicks = 0;

    // 1. Try dynamic Supabase table `public.sponsor_links` first
    try {
      const db = getSupabaseServerClient();
      const { data, error } = await db
        .from('sponsor_links')
        .select('id, target_url, click_count, is_active')
        .eq('slug', cleanSlug)
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data?.target_url) {
        targetUrl = String(data.target_url).trim();
        dbRowId = Number(data.id);
        currentClicks = Number(data.click_count || 0);
      }
    } catch {
      // Gracefully fall back to built-in links if table is not yet migrated
    }

    // 2. Fallback to built-in VERIDU links
    if (!targetUrl && BUILTIN_SPONSOR_LINKS[cleanSlug]?.is_active) {
      targetUrl = BUILTIN_SPONSOR_LINKS[cleanSlug].target_url;
    }

    if (!targetUrl || !isSafeRedirectTarget(targetUrl)) {
      return NextResponse.redirect(new URL('/', request.url), { status: 302 });
    }

    // 3. Increment click counter when backed by Supabase row
    if (dbRowId !== null) {
      try {
        const db = getSupabaseServerClient();
        await db
          .from('sponsor_links')
          .update({
            click_count: currentClicks + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', dbRowId);
      } catch {
        // Non-blocking analytics failure
      }
    }

    const destination = targetUrl.startsWith('/')
      ? new URL(targetUrl, request.url)
      : targetUrl;

    const res = NextResponse.redirect(destination, { status: 302 });
    res.headers.set('Cache-Control', 'private, no-store, max-age=0');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Referrer-Policy', 'no-referrer-when-downgrade');
    return res;
  } catch {
    return NextResponse.redirect(new URL('/', request.url), { status: 302 });
  }
}
