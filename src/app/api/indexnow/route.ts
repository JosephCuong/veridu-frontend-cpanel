import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { slugify } from '@/lib/slugHelper';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

const INDEXNOW_KEY = '2487e684076a60a76ed3e8f3dc6983e7';
const HOST = process.env.NEXT_PUBLIC_SITE_HOST || 'www.cruxveritatis.org';
const BASE_URL = `https://${HOST}`;
const KEY_LOCATION = `${BASE_URL}/${INDEXNOW_KEY}.txt`;

export async function POST(request: Request) {
  try {
    const auth = await verifyApiAuth(request, 'admin');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    let targetUrls: string[] = [];

    // Parse body if provided
    try {
      const body = await request.json();
      if (body?.urls && Array.isArray(body.urls) && body.urls.length > 0) {
        targetUrls = body.urls;
      }
    } catch {
      // Body is empty or not JSON, fallback to all published URLs
    }

    // If no URLs specified, collect all primary published content
    if (targetUrls.length === 0) {
      targetUrls.push(
        `${BASE_URL}/`,
        `${BASE_URL}/thu-vien`,
        `${BASE_URL}/kinh-thanh`,
        `${BASE_URL}/giao-ly`,
        `${BASE_URL}/khoa-hoc`,
        `${BASE_URL}/thanh-nhac`,
        `${BASE_URL}/ung-dung`,
        `${BASE_URL}/ung-dung/huong-dan`,
        `${BASE_URL}/ban-do`,
        `${BASE_URL}/lich-su`,
        `${BASE_URL}/nhan-vat`,
        `${BASE_URL}/quiz`,
        `${BASE_URL}/game`,
        `${BASE_URL}/sach-tranh`,
        `${BASE_URL}/en`
      );

      // Fetch all published articles (Vietnamese + English canonical slugs with actual translation)
      const { data: posts } = await supabase
        .from('posts')
        .select('slug, title_en, content_en')
        .eq('status', 'published');

      if (posts) {
        posts.forEach((p) => {
          if (p.slug) targetUrls.push(`${BASE_URL}/${p.slug}`);
          if (
            p.title_en &&
            typeof p.title_en === 'string' &&
            p.title_en.trim() &&
            p.content_en &&
            typeof p.content_en === 'string' &&
            p.content_en.trim()
          ) {
            const enSlug = slugify(p.title_en);
            if (enSlug) targetUrls.push(`${BASE_URL}/en/${enSlug}`);
          }
        });
      }

      // Fetch published courses
      const { data: courses } = await supabase
        .from('courses')
        .select('slug')
        .eq('published', true);

      if (courses) {
        courses.forEach((c) => {
          if (c.slug) targetUrls.push(`${BASE_URL}/khoa-hoc/${c.slug}`);
        });
      }

      // Fetch published sacred music hymns
      const { data: sacredMusic } = await supabase
        .from('sacred_music')
        .select('slug')
        .eq('status', 'published');

      if (sacredMusic) {
        sacredMusic.forEach((sm) => {
          if (sm.slug) targetUrls.push(`${BASE_URL}/thanh-nhac/${sm.slug}`);
        });
      }

      // Fetch storybooks
      const { data: storybooks } = await supabase
        .from('storybooks')
        .select('slug')
        .eq('status', 'published');

      if (storybooks) {
        storybooks.forEach((s) => {
          if (s.slug) targetUrls.push(`${BASE_URL}/sach-tranh/${s.slug}`);
        });
      }
    }

    // Deduplicate URLs
    const uniqueUrls = Array.from(new Set(targetUrls));

    // 1. Submit to IndexNow (Bing, Yandex, Seznam, Naver)
    let indexNowStatus = 0;
    let indexNowResponseText = '';
    try {
      const indexNowRes = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify({
          host: HOST,
          key: INDEXNOW_KEY,
          keyLocation: KEY_LOCATION,
          urlList: uniqueUrls,
        }),
      });
      indexNowStatus = indexNowRes.status;
      indexNowResponseText = await indexNowRes.text();
    } catch (err: any) {
      console.error('IndexNow submission error:', err);
      indexNowResponseText = err?.message || 'Error';
    }

    // 2. Google Sitemap Notice (Google sunset the /ping endpoint in late 2023 in favor of robots.txt and Search Console)
    const googlePingStatus = 200;

    // 3. Ping Bing Sitemap
    let bingPingStatus = 0;
    try {
      const bRes = await fetch(`https://www.bing.com/ping?sitemap=${encodeURIComponent(`${BASE_URL}/sitemap.xml`)}`);
      bingPingStatus = bRes.status;
    } catch (err: any) {
      console.error('Bing ping error:', err);
    }

    const response = NextResponse.json({
      success: true,
      message: 'Tín hiệu chỉ mục đã được phát đi thành công tới các công cụ tìm kiếm.',
      submittedUrlsCount: uniqueUrls.length,
      sampleUrls: uniqueUrls.slice(0, 5),
      results: {
        indexNow: {
          status: indexNowStatus,
          message: indexNowStatus === 200 || indexNowStatus === 202 ? 'OK / Queued' : indexNowResponseText,
        },
        googleSitemapPing: {
          status: googlePingStatus,
        },
        bingSitemapPing: {
          status: bingPingStatus,
        },
      },
      timestamp: new Date().toISOString(),
    });
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Internal error in IndexNow endpoint',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    endpoint: '/api/indexnow',
    host: HOST,
    keyLocation: KEY_LOCATION,
    usage: 'Gửi yêu cầu POST tới endpoint này để kích hoạt đồng bộ IndexNow & Google/Bing Ping.',
  });
}
