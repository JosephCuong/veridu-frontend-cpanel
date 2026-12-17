import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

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
  const userCookie = request.cookies.get('veridu_user')?.value;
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

    // Role check from user cookie + auth token validation (API routes independently verify DB role)
    let isAuthorized = false;
    if (userCookie && hasValidAuthToken) {
      try {
        let decoded = userCookie;
        for (let i = 0; i < 2 && decoded.includes('%'); i++) {
          try {
            decoded = decodeURIComponent(decoded);
          } catch {
            break;
          }
        }
        const parsed = JSON.parse(decoded);
        const userRole = (parsed?.role || '').toLowerCase();
        const isAdmin = userRole.includes('quản trị') || userRole === 'admin';
        const isInstructor = userRole.includes('giảng viên') || userRole === 'instructor' || userRole.includes('giáo lý') || userRole === 'catechist';

        if (
          cleanPath.startsWith('/admin/khoa-hoc') ||
          cleanPath.startsWith('/khoa-hoc/studio') ||
          cleanPath.startsWith('/admin/quiz-bank') ||
          cleanPath.startsWith('/quiz/studio') ||
          cleanPath.startsWith('/quiz/control')
        ) {
          isAuthorized = isAdmin || isInstructor;
        } else {
          isAuthorized = isAdmin;
        }
      } catch (e) {}
    }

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
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://va.vercel-scripts.com https://www.googletagmanager.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://fundingchoicesmessages.google.com https://static.cloudflareinsights.com https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://www.youtube.com https://s.ytimg.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com https://translate.googleapis.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com",
      "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com",
      "img-src 'self' data: blob: https:",
      "media-src 'self' data: blob: https:",
      "connect-src 'self' https: wss: https://*.google-analytics.com https://*.analytics.google.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://cloudflareinsights.com",
      "frame-src 'self' https://challenges.cloudflare.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://drive.google.com https://docs.google.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep2.adtrafficquality.google https://fundingchoicesmessages.google.com https://www.google.com https://translate.google.com",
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
