import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyRoleCookie, resolveUserRoleInfo, type SignedRoleTier } from '@/lib/roles';

const SUPABASE_URL_FALLBACK = 'https://cljglzhuwdniynfkzkxc.supabase.co';
const SUPABASE_ANON_FALLBACK =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsamdsemh1d2RuaXluZmt6a3hjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU4MTUwMjMsImV4cCI6MjEwMTM5MTAyM30.vcZhNT-2NVkggDWCIlGGhqR9az30ASbAGOUly5-zAZI';

async function verifyLegacyAdminRoleFromServer(
  accessToken: string | undefined,
  refreshToken: string | undefined
): Promise<SignedRoleTier | null> {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || SUPABASE_URL_FALLBACK).replace(/\/$/, '');
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || SUPABASE_ANON_FALLBACK;
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  try {
    let activeToken = accessToken && accessToken.split('.').length === 3 ? accessToken : '';
    let userId = '';

    if (activeToken) {
      const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
        method: 'GET',
        headers: { apikey: anonKey, Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (userRes.ok) {
        const u: any = await userRes.json();
        userId = String(u?.id || '');
      }
    }

    if (!userId && refreshToken && refreshToken.length > 10) {
      const refRes = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { apikey: anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: 'no-store',
      });
      if (refRes.ok) {
        const data: any = await refRes.json();
        userId = String(data?.user?.id || '');
        activeToken = String(data?.access_token || activeToken);
      }
    }

    if (!userId) return null;

    const dbKey = serviceKey || anonKey;
    const dbAuth = serviceKey ? `Bearer ${serviceKey}` : `Bearer ${activeToken}`;
    const [profRes, rolesRes] = await Promise.all([
      fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=role,is_verified_author`, {
        headers: { apikey: dbKey, Authorization: dbAuth },
        cache: 'no-store',
      }),
      fetch(`${supabaseUrl}/rest/v1/user_roles?user_id=eq.${encodeURIComponent(userId)}&select=role_id`, {
        headers: { apikey: dbKey, Authorization: dbAuth },
        cache: 'no-store',
      }),
    ]);

    const profArr: any[] = profRes.ok ? await profRes.json() : [];
    const rolesArr: any[] = rolesRes.ok ? await rolesRes.json() : [];
    const prof = profArr?.[0];
    const roleIds = rolesArr.map((r) => String(r?.role_id || '').toLowerCase());
    return resolveUserRoleInfo(prof?.role, roleIds, prof?.is_verified_author).tier;
  } catch {
    return null;
  }
}

// Routes requiring user authentication
const AUTH_REQUIRED_ROUTES = [
  '/ho-so',
  '/cai-dat',
  '/soan-bai',
  '/tac-gia/dashboard'
];

// Routes requiring administrator or catechist/instructor role
const ADMIN_REQUIRED_ROUTES = [
  '/admin',
  '/admin/quiz-bank',
  '/admin/sach-tranh',
  '/admin/khoa-hoc',
  '/admin/thanh-nhac',
  '/admin/quang-ba',
  '/admin/quay-so',
  '/admin/soan-bai',
  '/quiz/control',
  '/quiz/studio',
  '/sach-tranh/studio',
  '/khoa-hoc/studio'
];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const cleanPath = pathname.replace(/\/$/, '') || '/';

  // 0. Canonical host unification: thapgia.com, www.thapgia.com, cruxveritatis.org -> www.cruxveritatis.org
  const reqHost = (request.headers.get('host') || request.nextUrl.hostname || '').toLowerCase().split(':')[0];
  if (reqHost === 'thapgia.com' || reqHost === 'www.thapgia.com' || reqHost === 'cruxveritatis.org') {
    const targetUrl = `https://www.cruxveritatis.org${pathname}${search}`;
    const redirectStatus = request.method === 'GET' || request.method === 'HEAD' ? 301 : 308;
    return NextResponse.redirect(targetUrl, { status: redirectStatus });
  }

  // 0a. Block legacy WordPress / scanner probes (.php, .asp, .env, wp-login, xmlrpc) before hitting /[slug]
  if (
    /\.(php|asp|aspx|env|git|sql|bak|ini|sh)$/i.test(cleanPath) ||
    cleanPath.startsWith('/wp-login') ||
    cleanPath.startsWith('/wp-includes') ||
    cleanPath.startsWith('/wp-content') ||
    cleanPath.startsWith('/xmlrpc')
  ) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // 0b. Redirect /admin/soan-bai -> /soan-bai (protected by AUTH_REQUIRED_ROUTES)
  if (cleanPath === '/admin/soan-bai' || cleanPath.startsWith('/admin/soan-bai/')) {
    const search = request.nextUrl.search;
    const subPath = cleanPath.replace(/^\/admin\/soan-bai/, '');
    return NextResponse.redirect(new URL(`/soan-bai${subPath}${search}`, request.url), { status: 301 });
  }

  // 1. Redirect legacy wp-admin or general admin paths (except allowed admin dashboard and studios)
  if (
    pathname.startsWith('/wp-admin') ||
    (pathname.startsWith('/admin') && 
     !ADMIN_REQUIRED_ROUTES.some(r => cleanPath === r || cleanPath.startsWith(`${r}/`)))
  ) {
    return NextResponse.redirect(new URL('/', request.url), { status: 301 });
  }

  // 2. 301 Permanent Redirects for Old URLs -> Modern Short SEO URLs
  if (cleanPath === '/ban-do-kinh-thanh') {
    return NextResponse.redirect(new URL('/ban-do', request.url), { status: 301 });
  }
  if (cleanPath === '/dong-thoi-gian') {
    return NextResponse.redirect(new URL('/lich-su', request.url), { status: 301 });
  }
  if (cleanPath === '/thu-vien/dang-bai') {
    return NextResponse.redirect(new URL('/soan-bai', request.url), { status: 301 });
  }
  if (cleanPath === '/dang-bai' || cleanPath.startsWith('/dang-bai/')) {
    const search = request.nextUrl.search;
    const subPath = cleanPath.replace(/^\/dang-bai/, '');
    return NextResponse.redirect(new URL(`/soan-bai${subPath}${search}`, request.url), { status: 301 });
  }
  if (
    cleanPath === '/to-phu-ap-ra-ham-hanh-trinh-bo-xu-di-theo-tieng-chua-lekh-lekha-5867' ||
    cleanPath === '/thu-vien/to-phu-ap-ra-ham-hanh-trinh-bo-xu-di-theo-tieng-chua-lekh-lekha-5867'
  ) {
    const search = request.nextUrl.search;
    return NextResponse.redirect(new URL(`/to-phu-ap-ra-ham-hanh-trinh-bo-xu-di-theo-tieng-chua-lekh-lekha${search}`, request.url), { status: 301 });
  }
  if (cleanPath === '/courses') {
    return NextResponse.redirect(new URL('/khoa-hoc', request.url), { status: 301 });
  }
  if (cleanPath.startsWith('/courses/')) {
    const subPath = cleanPath.replace('/courses/', '');
    return NextResponse.redirect(new URL(`/khoa-hoc/${subPath}`, request.url), { status: 301 });
  }
  if (cleanPath === '/doc-kinh-thanh') {
    return NextResponse.redirect(new URL('/kinh-thanh', request.url), { status: 301 });
  }
  if (cleanPath.startsWith('/doc-kinh-thanh/')) {
    const subPath = cleanPath.replace('/doc-kinh-thanh/', '');
    return NextResponse.redirect(new URL(`/kinh-thanh/${subPath}`, request.url), { status: 301 });
  }
  if (cleanPath === '/bible_chapter' || cleanPath.startsWith('/bible_chapter/')) {
    return NextResponse.redirect(new URL('/kinh-thanh', request.url), { status: 301 });
  }

  // Strip redundant default translation param ?t=ntt on /kinh-thanh/* to prevent duplicate canonical URLs
  if (cleanPath.startsWith('/kinh-thanh/') && request.nextUrl.searchParams.get('t') === 'ntt') {
    const cleanUrl = new URL(request.url);
    cleanUrl.searchParams.delete('t');
    return NextResponse.redirect(cleanUrl, { status: 301 });
  }

  // Legacy thapgia.com citation URLs -> canonical VERIDU article slugs
  if (cleanPath === '/bai-viet/giai-ma-sach-levi-nam-hong-an') {
    return NextResponse.redirect(new URL('/giai-ma-sach-levi-y-nghia-than-hoc-cua-nam-hong-an-yovel-va-su-chuoc-lai-dat-dai-geullah', request.url), { status: 301 });
  }
  if (cleanPath === '/bai-viet/boi-canh-ane-va-luat-phap-ngu-kinh') {
    return NextResponse.redirect(new URL('/boi-canh-can-dong-co-dai-ane-va-luat-phap-trong-bo-ngu-kinh-khao-co-cau-truc-than-phuc-va-su-kien-toan-thien-sai', request.url), { status: 301 });
  }
  if (cleanPath === '/nghien-cuu-tu-ngu-hipri-hesed') {
    return NextResponse.redirect(new URL('/giai-ma-tu-ngu-hipri-hesed-trai-tim-giao-uoc-mau-nhiem-long-thuong-xot-va-su-kien-toan-trong-duc-kito', request.url), { status: 301 });
  }


  // Preserve dedicated library subpages like /thu-vien/sach/*, /thu-vien/tai-lieu/*, and /thu-vien/doc/*
  if (
    cleanPath.startsWith('/thu-vien/') && 
    cleanPath !== '/thu-vien' && 
    !cleanPath.startsWith('/thu-vien/sach') && 
    !cleanPath.startsWith('/thu-vien/tai-lieu') &&
    !cleanPath.startsWith('/thu-vien/doc')
  ) {
    const slug = cleanPath.replace('/thu-vien/', '');
    return NextResponse.redirect(new URL(`/${slug}`, request.url), { status: 301 });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 3. SERVER-SIDE ROUTE GUARD (AUTHENTICATION & AUTHORIZATION ENFORCEMENT)
  // ══════════════════════════════════════════════════════════════════════════
  const tokenCookie =
    request.cookies.get('veridu_auth_token')?.value ||
    request.cookies.get('veridu_token')?.value;
  const refreshCookie = request.cookies.get('veridu_refresh_token')?.value;
  const roleSigCookie = request.cookies.get('veridu_role_sig')?.value;
  const isWellFormedJwt = Boolean(tokenCookie && tokenCookie.split('.').length === 3);
  const hasValidAuthToken = Boolean(
    (tokenCookie &&
      tokenCookie !== 'guest_token' &&
      tokenCookie !== 'sb_session_active' &&
      tokenCookie !== 'veridu_active_session' &&
      isWellFormedJwt) ||
      (refreshCookie && refreshCookie.length > 10)
  );

  // Check if route requires login
  const isAuthRequired = AUTH_REQUIRED_ROUTES.some(route => cleanPath === route || cleanPath.startsWith(`${route}/`));
  const isAdminRequired = ADMIN_REQUIRED_ROUTES.some(route => cleanPath === route || cleanPath.startsWith(`${route}/`));

  if (isAuthRequired && !hasValidAuthToken) {
    const loginRedirectUrl = new URL('/dang-nhap', request.url);
    loginRedirectUrl.searchParams.set('redirect', cleanPath);
    return NextResponse.redirect(loginRedirectUrl);
  }

  if (isAdminRequired) {
    if (!hasValidAuthToken) {
      const loginRedirectUrl = new URL('/dang-nhap', request.url);
      loginRedirectUrl.searchParams.set('redirect', cleanPath);
      return NextResponse.redirect(loginRedirectUrl);
    }

    // Strict server-verified role check: prefer HMAC-signed HttpOnly veridu_role_sig cookie.
    // Never trust mutable client-writable veridu_user cookie for admin/instructor route access.
    let verifiedTier: SignedRoleTier | null = null;
    if (roleSigCookie) {
      const verified = await verifyRoleCookie(roleSigCookie);
      if (!verified) {
        const loginRedirectUrl = new URL('/dang-nhap', request.url);
        loginRedirectUrl.searchParams.set('redirect', cleanPath);
        loginRedirectUrl.searchParams.set('error', 'session_expired');
        return NextResponse.redirect(loginRedirectUrl);
      }
      verifiedTier = verified.tier;
    } else {
      // Legacy fallback ONLY when veridu_role_sig is completely absent (session minted before deploy)
      verifiedTier = await verifyLegacyAdminRoleFromServer(tokenCookie, refreshCookie);
    }

    const isAdmin = verifiedTier === 'admin';
    const isInstructor = verifiedTier === 'admin' || verifiedTier === 'quiz_manager';
    const requiresInstructorOnly =
      cleanPath.startsWith('/admin/khoa-hoc') ||
      cleanPath.startsWith('/khoa-hoc/studio') ||
      cleanPath.startsWith('/admin/quiz-bank') ||
      cleanPath.startsWith('/quiz/studio') ||
      cleanPath.startsWith('/quiz/control');

    const isAuthorized = requiresInstructorOnly ? isInstructor : isAdmin;

    if (!isAuthorized) {
      return NextResponse.redirect(new URL('/ho-so?error=forbidden', request.url));
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 4. ATTACH HARDENED SECURITY HEADERS
  // ══════════════════════════════════════════════════════════════════════════
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // ══════════════════════════════════════════════════════════════════════════
  // CACHE-CONTROL HEADERS (ROLE-BASED & ROUTE SECURITY)
  // ══════════════════════════════════════════════════════════════════════════
  if (isAdminRequired || cleanPath.startsWith('/admin')) {
    // Admin routes: Strict zero-cache policy (no storage in browser or CDN proxies)
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
  } else if (
    cleanPath === '/dang-nhap' ||
    cleanPath === '/dang-ky' ||
    cleanPath === '/quen-mat-khau' ||
    cleanPath === '/dat-lai-mat-khau' ||
    cleanPath === '/update-password' ||
    cleanPath === '/auth/callback'
  ) {
    // Auth screens: Never cache credentials or login state
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
  } else if (isAuthRequired) {
    // Personal user areas: Short 60s private browser cache for smooth back/forward, never cached at edge CDN
    response.headers.set('Cache-Control', 'private, max-age=60, stale-while-revalidate=30');
  }

  // Content Security Policy (CSP) - Hardened & Tailored for VERIDU Catholic Platform
  if (!pathname.startsWith('/api/raw-html')) {
    const cspDirectives = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://va.vercel-scripts.com https://www.googletagmanager.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://static.cloudflareinsights.com https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://www.youtube.com https://s.ytimg.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com https://translate.googleapis.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com",
      "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com",
      "img-src 'self' data: blob: https:",
      "media-src 'self' data: blob: https:",
      "connect-src 'self' https: wss: https://*.google-analytics.com https://*.analytics.google.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://*.adtrafficquality.google https://cloudflareinsights.com",
      "frame-src 'self' https://challenges.cloudflare.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://drive.google.com https://docs.google.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://tpc.googlesyndication.com https://*.googlesyndication.com https://ep2.adtrafficquality.google https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://www.google.com https://translate.google.com",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ];
    response.headers.set('Content-Security-Policy', cspDirectives.join('; '));
  }

  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Skip static asset directories, media files, SEO files, and lightweight telemetry/proxy endpoints
     * to avoid unnecessary Middleware CPU execution on every asset or bot request.
     */
    '/((?!_next/static|_next/image|favicon\\.ico|images/|docs/|models/|storybooks/|vendor/|audio/|api/ping|api/health|api/og|api/proxy-image|api/veridu-feed\\.json|api/desktop/embed-video|api/posts/view/|api/sacred-music/view/|robots\\.txt|sitemap\\.xml|ads\\.txt|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|woff|woff2|ttf|eot|mp3|mp4|webm|glb|gltf|css|js|map|txt|pdf)$).*)',
  ],
};
