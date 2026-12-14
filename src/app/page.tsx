import React from 'react';
import type { Metadata } from 'next';
import EditorialLandingHome from '@/components/EditorialLandingHome';
import { fetchCourses, fetchHomepageData } from '@/lib/api';
import { supabase } from '@/lib/supabaseClient';
import { getGoogleDriveImageUrl } from '@/lib/driveHelper';
import { sanitizePublicSacredMusic } from '@/lib/sacredMusic';
import {
  ACTIVE_LITURGICAL_SEASON,
  ADVENT_CURATED_POST_SLUGS,
  AdventShowcaseItem,
  getCurrentAdventWeekIndex,
} from '@/config/liturgicalSeasonConfig';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  alternates: {
    canonical: SITE_URL,
    languages: {
      'vi-VN': SITE_URL,
      'en-US': `${SITE_URL}/en`,
    },
  },
};

export const revalidate = 300; // ISR 5m cache so new Advent articles & hymns surface promptly on homepage

async function fetchAdventShowcaseItems(): Promise<AdventShowcaseItem[]> {
  if (ACTIVE_LITURGICAL_SEASON !== 'advent') return [];

  const items: AdventShowcaseItem[] = [];
  const seenKeys = new Set<string>();

  try {
    const [{ data: musicRows }, { data: postRows }] = await Promise.all([
      supabase
        .from('sacred_music')
        .select('*')
        .eq('status', 'published')
        .eq('liturgical_season', 'Mùa Vọng')
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('posts')
        .select('id, slug, title, category, excerpt, featured_image, published_at, created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(40),
    ]);

    const allPosts = Array.isArray(postRows) ? postRows : [];
    const adventKeywords =
      /mùa vọng|vọng giáng sinh|giáng sinh|điệp ca o|o adonai|o sapientia|nhập thể|bê-lem|đấng toàn năng|emmanuel|advent/i;

    const matchedPosts = allPosts.filter(
      (p: any) =>
        ADVENT_CURATED_POST_SLUGS.includes(p.slug) ||
        adventKeywords.test(`${p.title || ''} ${p.excerpt || ''} ${p.category || ''}`)
    );

    for (const post of matchedPosts.slice(0, 8)) {
      if (!post?.slug || seenKeys.has(`post:${post.slug}`)) continue;
      seenKeys.add(`post:${post.slug}`);
      const rawThumb = post.featured_image || null;
      const thumbUrl = rawThumb
        ? rawThumb.includes('drive.google.com')
          ? getGoogleDriveImageUrl(rawThumb, 900)
          : rawThumb
        : null;

      items.push({
        id: `post-${post.id || post.slug}`,
        kind: 'article',
        badge: post.category ? `Mùa Vọng · ${post.category}` : 'Suy Niệm Mùa Vọng',
        title: String(post.title || 'Bài viết Mùa Vọng VERIDU').replace(/<[^>]*>/g, ''),
        excerpt: String(post.excerpt || '').replace(/<[^>]*>/g, ''),
        href: `/${post.slug}`,
        thumbnailUrl: thumbUrl,
        meta: 'Bài viết suy niệm',
        publishedAt: post.published_at || post.created_at || null,
      });
    }

    const adventMusic = (musicRows || []).map(sanitizePublicSacredMusic);
    for (const song of adventMusic) {
      if (!song.slug || seenKeys.has(`music:${song.slug}`)) continue;
      seenKeys.add(`music:${song.slug}`);
      items.push({
        id: `music-${song.id}`,
        kind: 'music',
        badge: `Thánh Nhạc · ${song.mass_part}`,
        title: song.title,
        excerpt:
          song.description ||
          `Đáp Ca Mùa Vọng (${song.composer}) — Video hát mẫu YouTube kèm sheet nhạc PDF chuẩn phụng vụ.`,
        href: `/thanh-nhac/${song.slug}`,
        thumbnailUrl: song.thumbnail_url,
        meta: song.has_pdf ? `${song.composer} · Có PDF` : song.composer,
        publishedAt: song.created_at || song.updated_at || null,
      });
    }

    // Sort ALL Advent posts and Sacred Music chronologically newest-first
    items.sort((a, b) => {
      const tA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const tB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return tB - tA;
    });
  } catch (err) {
    console.error('[Home] Failed to load Advent showcase items:', err);
  }

  return items.slice(0, 10);
}

export default async function Home() {
  // Fetch live courses, homepage data, and seasonal Advent showcase from Supabase
  const [courses, homepageData, adventItems] = await Promise.all([
    fetchCourses(),
    fetchHomepageData(),
    fetchAdventShowcaseItems(),
  ]);

  const currentAdventWeekIndex = getCurrentAdventWeekIndex();

  const youtubeUrl = homepageData?.settings?.youtube_url;
  let embedUrl = null;
  if (youtubeUrl) {
    const match = youtubeUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
    if (match && match[1]) {
      embedUrl = `https://www.youtube.com/embed/${match[1]}`;
    } else {
      embedUrl = youtubeUrl; // Fallback
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-amber-500 selection:text-slate-950 flex flex-col font-sans transition-colors duration-300">
      <EditorialLandingHome 
        courses={courses}
        homepageData={homepageData}
        embedUrl={embedUrl}
        adventItems={adventItems}
        currentAdventWeekIndex={currentAdventWeekIndex}
      />
    </div>
  );
}
