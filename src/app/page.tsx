import React from 'react';
import type { Metadata } from 'next';
import EditorialLandingHome from '@/components/EditorialLandingHome';
import { fetchCourses, fetchHomepageData } from '@/lib/api';
import { supabase } from '@/lib/supabaseClient';
import { getGoogleDriveImageUrl } from '@/lib/driveHelper';
import { sanitizePublicSacredMusic } from '@/lib/sacredMusic';
import {
  fetchLiturgicalDay,
  mapCalendarSeasonToHomepageSeason,
} from '@/lib/liturgical';
import {
  ACTIVE_LITURGICAL_SEASON,
  ActiveLiturgicalSeason,
  ADVENT_CURATED_POST_SLUGS,
  CHRISTMAS_CURATED_POST_SLUGS,
  AdventShowcaseItem,
  getCurrentAdventWeekIndex,
  getCurrentChristmasFeastIndex,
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

export const revalidate = 300; // ISR 5m cache so seasonal articles & hymns surface promptly

function toCompactCardThumb(url: string | null | undefined, width = 480): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('drive.google.com') || trimmed.includes('docs.google.com')) {
    return getGoogleDriveImageUrl(trimmed, width);
  }
  const lh3Match = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match && lh3Match[1]) {
    return `https://lh3.googleusercontent.com/d/${lh3Match[1]}=w${width}`;
  }
  if (trimmed.includes('images.unsplash.com')) {
    return trimmed.replace(/([?&])w=\d+/g, `$1w=${Math.max(600, width)}`);
  }
  return trimmed;
}

async function fetchSeasonalShowcaseItems(
  activeSeason: ActiveLiturgicalSeason
): Promise<AdventShowcaseItem[]> {
  const isChristmas = activeSeason === 'christmas';
  const isAdvent = activeSeason === 'advent';
  if (!isChristmas && !isAdvent) return [];

  const items: AdventShowcaseItem[] = [];
  const seenKeys = new Set<string>();
  const curatedSlugs = isChristmas ? CHRISTMAS_CURATED_POST_SLUGS : ADVENT_CURATED_POST_SLUGS;

  try {
    const musicQuery = isChristmas
      ? supabase
          .from('sacred_music')
          .select('*')
          .eq('status', 'published')
          .in('liturgical_season', ['Mùa Giáng Sinh', 'Mùa Vọng'])
          .order('created_at', { ascending: false })
          .limit(6)
      : supabase
          .from('sacred_music')
          .select('*')
          .eq('status', 'published')
          .eq('liturgical_season', 'Mùa Vọng')
          .order('created_at', { ascending: false })
          .limit(6);

    const [{ data: musicRows }, { data: postRows }] = await Promise.all([
      musicQuery,
      supabase
        .from('posts')
        .select('id, slug, title, category, excerpt, featured_image, published_at, created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(40),
    ]);

    const allPosts = Array.isArray(postRows) ? postRows : [];
    const seasonalKeywords = isChristmas
      ? /giáng sinh|noel|ngài đến thế gian|nhập thể|bê-lem|emmanuel|điệp ca o|mùa vọng|vầng đông|chồi non|vua muôn dân/i
      : /mùa vọng|vọng giáng sinh|giáng sinh|điệp ca o|o adonai|o sapientia|nhập thể|bê-lem|đấng toàn năng|emmanuel|advent/i;

    const matchedPosts = allPosts.filter(
      (p: any) =>
        curatedSlugs.includes(p.slug) ||
        seasonalKeywords.test(`${p.title || ''} ${p.excerpt || ''} ${p.category || ''}`)
    );

    const badgePrefix = isChristmas ? 'Giáng Sinh' : 'Mùa Vọng';

    for (const post of matchedPosts.slice(0, 8)) {
      if (!post?.slug || seenKeys.has(`post:${post.slug}`)) continue;
      seenKeys.add(`post:${post.slug}`);
      const rawThumb = post.featured_image || null;
      const thumbUrl = rawThumb ? toCompactCardThumb(rawThumb, 480) : null;

      items.push({
        id: `post-${post.id || post.slug}`,
        kind: 'article',
        badge: post.category ? `${badgePrefix} · ${post.category}` : `Suy Niệm ${badgePrefix}`,
        title: String(post.title || `Bài viết ${badgePrefix} VERIDU`).replace(/<[^>]*>/g, ''),
        excerpt: String(post.excerpt || '').replace(/<[^>]*>/g, ''),
        href: `/${post.slug}`,
        thumbnailUrl: thumbUrl,
        meta: 'Bài viết suy niệm',
        publishedAt: post.published_at || post.created_at || null,
      });
    }

    const seasonalMusic = (musicRows || []).map(sanitizePublicSacredMusic);
    for (const song of seasonalMusic) {
      if (!song.slug || seenKeys.has(`music:${song.slug}`)) continue;
      seenKeys.add(`music:${song.slug}`);
      items.push({
        id: `music-${song.id}`,
        kind: 'music',
        badge: `Thánh Nhạc · ${song.mass_part}`,
        title: song.title,
        excerpt:
          song.description ||
          `Đáp Ca ${badgePrefix} (${song.composer}) — Video hát mẫu YouTube kèm sheet nhạc PDF chuẩn phụng vụ.`,
        href: `/thanh-nhac/${song.slug}`,
        thumbnailUrl: song.thumbnail_url,
        meta: song.has_pdf ? `${song.composer} · Có PDF` : song.composer,
        publishedAt: song.created_at || song.updated_at || null,
      });
    }

    items.sort((a, b) => {
      const tA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const tB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return tB - tA;
    });
  } catch (err) {
    console.error('[Home] Failed to load seasonal showcase items:', err);
  }

  return items.slice(0, 6);
}

export default async function Home() {
  const [courses, homepageData, liturgyToday] = await Promise.all([
    fetchCourses(),
    fetchHomepageData(),
    fetchLiturgicalDay(),
  ]);

  const compactHomepageData = homepageData
    ? {
        ...homepageData,
        articles: Array.isArray(homepageData.articles)
          ? homepageData.articles.slice(0, 8).map((article: any) => ({
              ...article,
              thumbnail: toCompactCardThumb(article.thumbnail || article.featured_image, 480),
              featured_image: toCompactCardThumb(article.featured_image || article.thumbnail, 480),
            }))
          : [],
      }
    : homepageData;

  const activeSeason: ActiveLiturgicalSeason =
    mapCalendarSeasonToHomepageSeason(liturgyToday) ?? ACTIVE_LITURGICAL_SEASON;
  const seasonalItems = await fetchSeasonalShowcaseItems(activeSeason);

  const currentAdventWeekIndex = getCurrentAdventWeekIndex();
  const currentChristmasFeastIndex = getCurrentChristmasFeastIndex();

  const youtubeUrl = homepageData?.settings?.youtube_url;
  let embedUrl = null;
  if (youtubeUrl) {
    const match = youtubeUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
    if (match && match[1]) {
      embedUrl = `https://www.youtube.com/embed/${match[1]}`;
    } else {
      embedUrl = youtubeUrl;
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-[var(--accent-gold)] selection:text-[#12100C] flex flex-col font-sans transition-colors duration-300">
      <EditorialLandingHome
        courses={courses}
        homepageData={compactHomepageData}
        embedUrl={embedUrl}
        adventItems={seasonalItems}
        activeSeason={activeSeason}
        currentAdventWeekIndex={currentAdventWeekIndex}
        currentChristmasFeastIndex={currentChristmasFeastIndex}
      />
    </div>
  );
}
