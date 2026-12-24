import { cache } from 'react';
// Updated api.ts with status = 'published' filter for public endpoints
import { supabase } from './supabaseClient';
import { formatImageUrl } from './htmlProcessor';
import { getCanonicalBookSlug } from './bibleData';
import { slugify, getArticleEnSlug } from './slugHelper';
export { supabase, slugify, getArticleEnSlug };

// In-Memory Cache Layer with TTL and Safe Execution to prevent timeout bottlenecks
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const apiCache = new Map<string, CacheEntry<any>>();

export function getFromCache<T>(key: string): T | null {
  const entry = apiCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    apiCache.delete(key);
    return null;
  }
  return entry.data;
}

export function setToCache<T>(key: string, data: T, ttlSeconds: number = 300): void {
  if (!data) return;
  if (apiCache.size > 500) {
    const firstKey = apiCache.keys().next().value;
    if (firstKey) apiCache.delete(firstKey);
  }
  apiCache.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
}

export async function cachedFetch<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttlSeconds: number = 300
): Promise<T> {
  const cached = getFromCache<T>(key);
  if (cached !== null) return cached;

  try {
    const result = await fetchFn();
    if (result !== null && result !== undefined) {
      setToCache(key, result, ttlSeconds);
    }
    return result;
  } catch (err) {
    console.warn(`cachedFetch failed for [${key}]:`, err);
    throw err;
  }
}



export interface Article {
  id: number | string;
  title: string;
  slug: string;
  excerpt?: string;
  contentHtml?: string;
  interactiveHtml?: string;
  content?: string;
  category?: string;
  featured_image?: string;
  thumbnail?: string;
  article_type?: string;
  scripture_quote?: string;
  prayer_text?: string;
  created_at?: string;
  updated_at?: string;
  author?: string;
  author_name?: string;
  author_id?: string;
  readingTime?: string;
  reading_time?: string;
  views?: number;
  likes?: number;
  tags?: string[];
  seo?: any;
  seo_title?: string;
  seo_description?: string;
  scriptureQuote?: string;
  prayerText?: string;
  status?: string;
  published_at?: string;
  audio_url?: string;
  video_url?: string;
  title_en?: string;
  excerpt_en?: string;
  content_en?: string;
  contentHtml_en?: string;
  available_languages?: string[];
  lang?: 'vi' | 'en' | 'la';
}

export interface AuthorProfile {
  id?: string;
  full_name: string;
  christian_name?: string;
  avatar_url?: string;
  role?: string;
  diocese?: string;
  parish?: string;
  bio?: string;
  specialty?: string;
  is_verified_author?: boolean;
}

export interface RelatedItem {
  id: string | number;
  type: 'article' | 'location' | 'timeline' | 'character';
  typeLabel: string;
  title: string;
  subtitle?: string;
  description: string;
  image_url?: string;
  url: string;
}

import {
  CourseLearningOutcome,
  LmsLiturgicalTheme,
  LmsSectionConfig,
  LmsSectionType,
  SectionProgressState,
} from '@/types/lms';

export interface LessonSection {
  id: number | string;
  lessonId: number | string;
  title: string;
  sectionType: LmsSectionType;
  orderIndex: number;
  mediaUrl?: string;
  contentHtml?: string;
  quizData?: Array<{
    id?: number | string;
    question?: string;
    q?: string;
    options: string[];
    correctAnswerIndex?: number;
    correct?: number;
    explanation?: string;
    explain?: string;
    [key: string]: any;
  }>;
  sectionConfig?: LmsSectionConfig;
  durationMinutes?: number;
  duration?: string;
  isCompleted?: boolean;
}

export interface Lesson {
  id: number | string;
  title: string;
  slug?: string;
  description?: string;
  orderIndex?: number;
  orderNumber?: number;
  chapterTitle?: string;
  videoUrl?: string;
  audioUrl?: string;
  content?: string;
  contentHtml?: string;
  lessonType?: string;
  scripture?: string;
  prayer?: string;
  documentUrl?: string;
  durationMinutes?: number;
  duration?: string;
  isFreePreview?: boolean;
  isCompleted?: boolean;
  sections?: LessonSection[];
}

export interface Course {
  id: number | string;
  slug: string;
  title: string;
  description: string;
  thumbnail?: string;
  featured_image?: string;
  category?: string;
  level?: string;
  instructor?: string;
  instructor_name?: string;
  instructor_title?: string;
  instructor_avatar?: string;
  duration?: string;
  total_duration?: string;
  certificate_enabled?: boolean;
  liturgical_theme?: LmsLiturgicalTheme;
  target_audience?: string;
  bible_translation?: string;
  learning_outcomes?: CourseLearningOutcome[];
  workbook_pdf_url?: string;
  teacher_guide_pdf_url?: string;
  badge_config?: Record<string, any>;
  lessonsCount?: number;
  totalLessons?: number;
  lessons?: Lesson[];
}

export interface CourseDetail extends Course {
  lessons: Lesson[];
}

export interface CharacterScripture {
  reference: string;
  book_slug: string;
  chapter: number;
  note?: string;
  text: string;
}

export interface CharacterRelationship {
  name: string;
  role: string;
  slug?: string;
}

export interface Character {
  id: string | number;
  slug: string;
  name: string;
  original_name?: string;
  meaning?: string;
  testament: 'cuu-uoc' | 'tan-uoc' | string;
  role: string;
  era: string;
  feast_day?: string;
  avatar_url?: string;
  cover_image?: string;
  short_description?: string;
  biography?: string;
  scriptures?: CharacterScripture[];
  theology?: string;
  virtues?: string[];
  relationships?: CharacterRelationship[];
  timeline_order?: number;
  created_at?: string;
}

export interface TimelineEventScripture {
  reference: string;
  book_slug: string;
  chapter: number;
  note?: string;
  text: string;
}

export interface TimelineEventEntity {
  name: string;
  slug?: string;
}

export interface TimelineEventData {
  id: string | number;
  slug: string;
  title: string;
  subtitle?: string;
  year_label: string;
  order_year: number;
  era_id: string;
  era_name: string;
  category: 'cuu-uoc' | 'tan-uoc' | 'giao-hoi' | string;
  image_url?: string;
  summary?: string;
  content?: string;
  theology?: string;
  key_figures?: TimelineEventEntity[];
  locations?: TimelineEventEntity[];
  scriptures?: TimelineEventScripture[];
  article_slug?: string;
  article_slugs?: string[];
  aliases?: string[];
  bible_references?: string[];
  biblical_anchor?: string;
  archaeological_anchor?: string;
  significance?: string;
  created_at?: string;
  // Compatibility aliases
  timePeriod?: string;
  eraId?: string;
  eraName?: string;
  thumbnail?: string;
  description?: string;
}

export interface MapLocationScripture {
  reference: string;
  book_slug: string;
  chapter: number;
  note?: string;
  text: string;
}

export interface MapLocation {
  id: string | number;
  slug: string;
  name: string;
  name_en?: string;
  name_original?: string;
  ancient_name?: string;
  meaning?: string;
  region: string;
  testament: 'cuu-uoc' | 'tan-uoc' | 'ca-hai' | string;
  era: string;
  latitude: number;
  longitude: number;
  importance_level?: number;
  image_url?: string;
  images?: string[];
  summary?: string;
  description?: string;
  events?: string[];
  scriptures?: MapLocationScripture[];
  theology?: string;
  historical_period?: string;
  archaeological_evidence?: string;
  bible_references?: string[];
  article_slugs?: string[];
  aliases?: string[];
  created_at?: string;
}

// Helper to normalize category names and determine layout type
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function determineArticleType(category?: string, dbArticleType?: string, contentHtml?: string): string {
  // Explicit interactive format
  if (dbArticleType === 'interactive') {
    return 'interactive';
  }

  // Auto-detect interactive full-page HTML documents by content signature
  if (contentHtml && typeof contentHtml === 'string') {
    const lower = contentHtml.toLowerCase();
    if (
      lower.includes('<!doctype html') || 
      lower.includes('<html') || 
      (lower.includes('<script') && lower.includes('<style'))
    ) {
      return 'interactive';
    }
  }

  if (category) {
    const norm = normalizeText(category);
    if (
      norm.includes('tuong tac') ||
      norm.includes('interactive') ||
      norm.includes('html 3d')
    ) {
      return 'interactive';
    }
  }

  // All other layouts map to standard rich editorial format
  return 'standard';
}

/**
 * Calculates estimated reading time based on actual word count (approx 220 words per minute).
 */
export function calculateReadingTime(content?: string | null): string {
  if (!content || typeof content !== 'string') return '5 phút';
  const clean = content
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '3 phút';
  const words = clean.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} phút`;
}

// ─── Library Articles (Supabase Integration) ───────────────────
export async function getLibraryArticles(includeContent: boolean = false): Promise<Article[]> {
  try {
    const selectQuery = includeContent
      ? '*'
      : 'id, slug, title, excerpt, category, featured_image, author_id, status, views, created_at, updated_at, article_type, author_name, reading_time, published_at, audio_url, video_url, title_en, excerpt_en, available_languages';

    const { data, error } = await supabase
      .from('posts')
      .select(selectQuery)
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error || !data) {
      console.error('Supabase getLibraryArticles error:', error);
      return [];
    }

    return data.map((item: any) => {
      const cleanFallbackExcerpt = item.excerpt
        ? item.excerpt
        : (item.content || '')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 200);

      return {
        id: item.id,
        title: item.title,
        slug: item.slug,
        excerpt: cleanFallbackExcerpt,
        contentHtml: includeContent ? (item.content || '') : '',
        interactiveHtml: includeContent ? (item.content || '') : '',
        category: item.category || 'Các Thánh',
        featured_image: item.featured_image || '',
        thumbnail: item.featured_image || '',
        article_type: determineArticleType(item.category, item.article_type, item.content),
        scripture_quote: item.scripture_quote || '',
        prayer_text: item.prayer_text || '',
        scriptureQuote: item.scripture_quote || '',
        prayerText: item.prayer_text || '',
        tags: item.tags || [],
        created_at: item.published_at || item.created_at,
        published_at: item.published_at || item.created_at,
        status: item.status,
        author: item.author_name || 'Ban Biên Tập VERIDU',
        author_name: item.author_name || 'Ban Biên Tập VERIDU',
        author_id: item.author_id || '',
        readingTime: item.reading_time || calculateReadingTime(item.content),
        reading_time: item.reading_time || calculateReadingTime(item.content),
        views: item.views || 0,
        likes: item.likes || 0,
        audio_url: item.audio_url || '',
        video_url: item.video_url || '',
        title_en: item.title_en || '',
        excerpt_en: item.excerpt_en || '',
        content_en: includeContent ? (item.content_en || '') : '',
        contentHtml_en: includeContent ? (item.content_en || '') : '',
        available_languages: item.available_languages || ['vi'],
      };
    });
  } catch (e) {
    console.error('getLibraryArticles error:', e);
    return [];
  }
}

export const getLibraryArticleBySlug = cache(async (slug: string): Promise<Article | null> => {
  try {
    let { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (!data) {
      // Fallback: check if slug has trailing digits or is base slug
      const baseSlug = slug.replace(/-\d+$/, '');
      const candidates = Array.from(new Set([baseSlug, `${baseSlug}-5867`])).filter(s => s !== slug);
      if (candidates.length > 0) {
        const { data: fallbackData } = await supabase
          .from('posts')
          .select('*')
          .in('slug', candidates)
          .eq('status', 'published')
          .limit(1)
          .maybeSingle();
        if (fallbackData) {
          data = fallbackData;
        }
      }
    }

    // 3. Dual-Slug Resolution: If not found by primary slug, search by English title slug (lightweight projection)
    if (!data) {
      const { data: enArticles } = await supabase
        .from('posts')
        .select('id, slug, title_en')
        .not('title_en', 'is', null)
        .eq('status', 'published')
        .limit(200);

      if (enArticles && enArticles.length > 0) {
        const cleanTargetSlug = slug.toLowerCase().trim();
        const baseTargetSlug = cleanTargetSlug.replace(/-\d+$/, '');

        const matched = enArticles.find((p) => {
          if (!p.title_en) return false;
          const enSlug = slugify(p.title_en);
          return enSlug === cleanTargetSlug || enSlug === baseTargetSlug;
        });

        if (matched) {
          const { data: singleArticle } = await supabase
            .from('posts')
            .select('*')
            .eq('id', matched.id)
            .maybeSingle();
          if (singleArticle) {
            data = singleArticle;
          }
        }
      }
    }

    if (!data) return null;

    const calculatedTime = data.reading_time || calculateReadingTime(data.content);
    const resolvedAuthor = data.author_name || 'Ban Biên Tập VERIDU';

    return {
      id: data.id,
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || '',
      contentHtml: data.content || '',
      interactiveHtml: data.content || '',
      category: data.category || 'Các Thánh',
      featured_image: data.featured_image || '',
      thumbnail: data.featured_image || '',
      article_type: determineArticleType(data.category, data.article_type, data.content),
      scripture_quote: data.scripture_quote || '',
      prayer_text: data.prayer_text || '',
      scriptureQuote: data.scripture_quote || '',
      prayerText: data.prayer_text || '',
      tags: data.tags || [],
      created_at: data.published_at || data.created_at,
      published_at: data.published_at || data.created_at,
      status: data.status,
      author: resolvedAuthor,
      author_name: resolvedAuthor,
      author_id: data.author_id || '',
      readingTime: calculatedTime,
      reading_time: calculatedTime,
      views: data.views || 0,
      likes: data.likes || 0,
      audio_url: data.audio_url || '',
      video_url: data.video_url || '',
      title_en: data.title_en || '',
      excerpt_en: data.excerpt_en || '',
      content_en: data.content_en || '',
      contentHtml_en: data.content_en || '',
      available_languages: data.available_languages || ['vi'],
    };
  } catch (e) {
    console.error('getLibraryArticleBySlug error:', e);
    return null;
  }
});

// ─── Article Author Profile Fetcher ────────────────────────────
export async function fetchArticleAuthorProfile(authorId?: string, authorName?: string): Promise<AuthorProfile> {
  try {
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (authorId && UUID_REGEX.test(authorId)) {
      const { data, error } = await supabase
        .from('public_author_profiles')
        .select('id, full_name, christian_name, avatar_url, role, diocese, parish, bio, specialty, is_verified_author')
        .eq('id', authorId)
        .maybeSingle();

      if (!error && data && data.full_name) {
        return {
          id: data.id,
          full_name: data.full_name,
          christian_name: data.christian_name || '',
          avatar_url: formatImageUrl(data.avatar_url, 'avatar'),
          role: data.role || 'Tác Giả & Giáo Lý Viên',
          diocese: data.diocese || '',
          parish: data.parish || '',
          bio: data.bio || 'Tác giả chia sẻ các nghiên cứu thần học, giáo lý và linh đạo sống đức tin trên nền tảng VERIDU.',
          specialty: data.specialty || '',
          is_verified_author: data.is_verified_author !== false
        };
      }
    }

    // Try finding by author name if specified
    if (authorName && authorName !== 'VERIDU Team' && authorName !== 'Ban Biên Tập VERIDU') {
      const { data: nameMatches } = await supabase
        .from('public_author_profiles')
        .select('id, full_name, christian_name, avatar_url, role, diocese, parish, bio, specialty, is_verified_author')
        .ilike('full_name', `%${authorName.trim()}%`)
        .limit(1);

      if (nameMatches && nameMatches.length > 0) {
        const data = nameMatches[0];
        return {
          id: data.id,
          full_name: data.full_name,
          christian_name: data.christian_name || '',
          avatar_url: formatImageUrl(data.avatar_url, 'avatar'),
          role: data.role || 'Tác Giả & Giáo Lý Viên',
          diocese: data.diocese || '',
          parish: data.parish || '',
          bio: data.bio || 'Tác giả chia sẻ các nghiên cứu thần học, giáo lý và linh đạo sống đức tin trên nền tảng VERIDU.',
          specialty: data.specialty || '',
          is_verified_author: true
        };
      }
    }

    // Default editorial team profile
    return {
      full_name: authorName && authorName !== 'VERIDU Team' ? authorName : 'Ban Biên Tập VERIDU',
      role: 'Ban Biên Tập & Nhóm Nghiên Cứu Thần Học',
      bio: 'Cộng tác viên nghiên cứu và phổ biến giáo lý, phụng vụ, Kinh Thánh và thần học Công giáo chuẩn mực trên nền tảng VERIDU.',
      is_verified_author: true
    };
  } catch (err) {
    console.error('fetchArticleAuthorProfile error:', err);
    return {
      full_name: authorName || 'Ban Biên Tập VERIDU',
      role: 'Ban Biên Tập & Nhóm Nghiên Cứu Thần Học',
      bio: 'Cộng tác viên nghiên cứu và phổ biến giáo lý, phụng vụ, Kinh Thánh và thần học Công giáo chuẩn mực trên nền tảng VERIDU.',
      is_verified_author: true
    };
  }
}

// ─── Article Related Content Fetcher ───────────────────────────
export async function fetchRelatedContent(
  article: Article,
  geoTimeline?: { locations: MapLocation[]; timelineEvents: TimelineEventData[] }
): Promise<RelatedItem[]> {
  const items: RelatedItem[] = [];

  try {
    // 1. Related Articles (same category or recent other published articles)
    let relatedPostsQuery = supabase
      .from('posts')
      .select('id, slug, title, excerpt, featured_image, category, created_at')
      .eq('status', 'published')
      .neq('slug', article.slug);

    if (article.category) {
      relatedPostsQuery = relatedPostsQuery.eq('category', article.category);
    }

    const { data: relatedPosts } = await relatedPostsQuery.limit(4);

    if (relatedPosts && relatedPosts.length > 0) {
      relatedPosts.forEach((p: any) => {
        items.push({
          id: `art-${p.id}`,
          type: 'article',
          typeLabel: 'Bài Viết',
          title: typeof p.title === 'string' ? p.title.replace(/<[^>]+>/g, '') : 'Bài Viết',
          subtitle: p.category || 'Thư Viện',
          description: (p.excerpt || '').replace(/<[^>]+>/g, '').slice(0, 150),
          image_url: formatImageUrl(p.featured_image),
          url: `/${p.slug}`
        });
      });
    }

    // 2. Related Map Locations (from geoTimeline or fallback)
    if (geoTimeline?.locations && geoTimeline.locations.length > 0) {
      geoTimeline.locations.forEach((loc) => {
        items.push({
          id: `loc-${loc.id}`,
          type: 'location',
          typeLabel: 'Địa Danh',
          title: loc.name,
          subtitle: loc.region || loc.ancient_name || 'Thánh Địa',
          description: (loc.summary || loc.description || '').replace(/<[^>]+>/g, '').slice(0, 150),
          image_url: formatImageUrl(loc.image_url),
          url: `/ban-do?loc=${loc.slug || loc.id}`
        });
      });
    }

    // 3. Related Timeline Events (from geoTimeline)
    if (geoTimeline?.timelineEvents && geoTimeline.timelineEvents.length > 0) {
      geoTimeline.timelineEvents.forEach((evt) => {
        items.push({
          id: `evt-${evt.id}`,
          type: 'timeline',
          typeLabel: 'Thời Gian',
          title: evt.title,
          subtitle: evt.year_label || evt.subtitle || 'Biến Cố',
          description: (evt.summary || evt.content || '').replace(/<[^>]+>/g, '').slice(0, 150),
          image_url: formatImageUrl(evt.image_url),
          url: `/lich-su?event=${evt.slug || evt.id}`
        });
      });
    }

    // 4. Related Characters (check if names mentioned or top characters)
    const { data: characters } = await supabase
      .from('characters')
      .select('id, slug, name, role, era, avatar_url, cover_image, short_description')
      .order('timeline_order', { ascending: true })
      .limit(30);

    if (characters && characters.length > 0) {
      const articleText = `${article.title} ${(article.tags || []).join(' ')} ${(article.excerpt || '')}`.toLowerCase();
      
      const matchedCharacters = characters.filter((c: any) => {
        const nameLower = (c.name || '').toLowerCase();
        const words = nameLower.split(' ').filter((w: string) => w.length > 2);
        return articleText.includes(nameLower) || words.some((w: string) => articleText.includes(w));
      });

      const selectedChars = matchedCharacters.length > 0 ? matchedCharacters.slice(0, 3) : characters.slice(0, 2);

      selectedChars.forEach((c: any) => {
        items.push({
          id: `char-${c.id}`,
          type: 'character',
          typeLabel: 'Nhân Vật',
          title: c.name,
          subtitle: c.role || c.era || 'Kinh Thánh',
          description: (c.short_description || '').replace(/<[^>]+>/g, '').slice(0, 150),
          image_url: formatImageUrl(c.avatar_url || c.cover_image, 'avatar'),
          url: `/nhan-vat/${c.slug}`
        });
      });
    }

  } catch (err) {
    console.error('fetchRelatedContent error:', err);
  }

  return items;
}

// ─── LMS Courses Fetchers ──────────────────────────────────────
export async function fetchCourses(): Promise<Course[]> {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select('id, slug, title, description, thumbnail, category, level, instructor_name, instructor_title, instructor_avatar, total_duration, certificate_enabled, created_at, lessons(id, duration_minutes)')
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data.map((c: any) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      description: c.description || '',
      thumbnail: c.thumbnail || '',
      featured_image: c.thumbnail || '',
      category: c.category || 'Kinh Thánh',
      level: c.level || 'Cơ Bản',
      instructor: c.instructor_name || c.instructor || 'VERIDU Team',
      instructor_name: c.instructor_name || c.instructor || 'VERIDU Team',
      instructor_title: c.instructor_title || 'Hội Đồng Khảo Cứu Thần Học VERIDU',
      instructor_avatar: c.instructor_avatar || 'https://lh3.googleusercontent.com/d/1iRz6nIRhfEoV_fbxVTCwW0ApQ87IqHK5',
      duration: c.total_duration || c.duration || '12 Bài Học',
      total_duration: c.total_duration || c.duration || '12 Bài Học',
      certificate_enabled: c.certificate_enabled ?? true,
      lessonsCount: c.lessons?.length || 0,
      totalLessons: c.lessons?.length || 0
    }));
  } catch (e) {
    console.error('fetchCourses error:', e);
    return [];
  }
}

export async function fetchCourseBySlug(slug: string): Promise<CourseDetail | null> {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select('*, lessons(*, lesson_sections(*))')
      .eq('slug', slug)
      .single();

    if (error || !data) return null;

    const rawLessons = data.lessons || [];
    // Sort lessons by order_index
    rawLessons.sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0));

    const mappedLessons: Lesson[] = rawLessons.map((l: any, idx: number) => {
      const rawSections = l.lesson_sections || [];
      rawSections.sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0));

      const mappedSections: LessonSection[] = rawSections.map((s: any) => ({
        id: s.id,
        lessonId: l.id,
        title: s.title,
        sectionType: (s.section_type || 'text') as LmsSectionType,
        orderIndex: s.order_index || 1,
        mediaUrl: s.media_url || '',
        contentHtml: s.content_html || '',
        quizData: Array.isArray(s.quiz_data) ? s.quiz_data : undefined,
        sectionConfig: s.section_config && typeof s.section_config === 'object' ? s.section_config : undefined,
        durationMinutes: s.duration_minutes || 10,
        duration: `${s.duration_minutes || 10} phút`,
        isCompleted: false,
      }));

      return {
        id: l.id,
        title: l.title,
        slug: l.slug || `bai-${idx + 1}`,
        description: l.description || '',
        orderIndex: l.order_index || idx + 1,
        orderNumber: l.order_index || idx + 1,
        chapterTitle: l.chapter_title || `Chương ${idx + 1}`,
        videoUrl: l.video_url || '',
        audioUrl: l.audio_url || '',
        content: l.content || '',
        contentHtml: l.content || '',
        lessonType: l.type || l.lesson_type || 'reading',
        scripture: l.scripture || '',
        prayer: l.prayer || '',
        documentUrl: l.document_url || '',
        durationMinutes: l.duration_minutes || 15,
        duration: l.duration || `${l.duration_minutes || 15} phút`,
        isFreePreview: l.is_free_preview !== undefined ? Boolean(l.is_free_preview) : idx === 0,
        sections: mappedSections,
      };
    });

    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      description: data.description || '',
      thumbnail: data.thumbnail || '',
      featured_image: data.thumbnail || '',
      category: data.category || 'Kinh Thánh',
      level: data.level || 'Cơ Bản',
      instructor: data.instructor_name || data.instructor || 'VERIDU Team',
      instructor_name: data.instructor_name || data.instructor || 'VERIDU Team',
      instructor_title: data.instructor_title || 'Hội Đồng Khảo Cứu Thần Học & Kinh Thánh',
      instructor_avatar: data.instructor_avatar || 'https://lh3.googleusercontent.com/d/1iRz6nIRhfEoV_fbxVTCwW0ApQ87IqHK5',
      duration: data.total_duration || data.duration || `${mappedLessons.length} Bài Học`,
      total_duration: data.total_duration || data.duration || `${mappedLessons.length} Bài Học`,
      certificate_enabled: data.certificate_enabled ?? true,
      liturgical_theme: (data.liturgical_theme || 'gold') as LmsLiturgicalTheme,
      target_audience: data.target_audience || undefined,
      bible_translation: data.bible_translation || 'CGKPV',
      learning_outcomes: Array.isArray(data.learning_outcomes) ? data.learning_outcomes : [],
      workbook_pdf_url: data.workbook_pdf_url || undefined,
      teacher_guide_pdf_url: data.teacher_guide_pdf_url || undefined,
      badge_config: data.badge_config && typeof data.badge_config === 'object' ? data.badge_config : undefined,
      lessonsCount: mappedLessons.length,
      totalLessons: mappedLessons.length,
      lessons: mappedLessons,
    };
  } catch (e) {
    console.error('fetchCourseBySlug error:', e);
    return null;
  }
}

export interface UserCourseProgressData {
  courseId: number | string;
  userId: string;
  progressPercent: number;
  completedSections: Array<number | string>;
  completedLessons: Array<number | string>;
  sectionStates?: Record<string, SectionProgressState>;
  currentLessonId?: number | string;
  currentSectionId?: number | string;
  isCertified?: boolean;
}

export async function fetchUserCourseProgress(courseId: number | string, userId?: string | number): Promise<UserCourseProgressData | null> {
  if (!userId || !courseId) return null;
  const uid = String(userId);
  try {
    const { data, error } = await supabase
      .from('user_course_progress')
      .select('*')
      .eq('course_id', courseId)
      .eq('user_id', uid)
      .maybeSingle();

    if (error || !data) return null;

    return {
      courseId: data.course_id,
      userId: data.user_id,
      progressPercent: data.progress_percent || 0,
      completedSections: Array.isArray(data.completed_sections) ? data.completed_sections : [],
      completedLessons: Array.isArray(data.completed_lessons) ? data.completed_lessons : [],
      sectionStates: data.section_states && typeof data.section_states === 'object' ? data.section_states : {},
      currentLessonId: data.current_lesson_id,
      currentSectionId: data.current_section_id,
      isCertified: !!data.is_certified,
    };
  } catch (e) {
    console.error('fetchUserCourseProgress error:', e);
    return null;
  }
}

export async function saveUserSectionProgress({
  userId,
  courseId,
  lessonId,
  sectionId,
  totalSectionsCount,
  sectionStatePatch,
  isCompleted = true,
}: {
  userId?: string | number;
  courseId: number | string;
  lessonId: number | string;
  sectionId: number | string;
  totalSectionsCount: number;
  sectionStatePatch?: Partial<SectionProgressState>;
  isCompleted?: boolean;
}): Promise<UserCourseProgressData | null> {

  if (!userId || !courseId) return null;
  const uid = String(userId);
  try {
    const existing = await fetchUserCourseProgress(courseId, uid);
    let completedSections: Array<number | string> = existing?.completedSections || [];

    if (isCompleted && !completedSections.includes(sectionId)) {
      completedSections = [...completedSections, sectionId];
    }

    const existingStates = existing?.sectionStates || {};
    const secKey = String(sectionId);
    const mergedStates = sectionStatePatch
      ? {
          ...existingStates,
          [secKey]: {
            ...(existingStates[secKey] || {}),
            ...sectionStatePatch,
            updatedAt: new Date().toISOString(),
          },
        }
      : existingStates;

    const calculatedPercent = totalSectionsCount > 0
      ? Math.min(100, Math.round((completedSections.length / totalSectionsCount) * 100))
      : 0;

    const nowIso = new Date().toISOString();
    const payload = {
      user_id: uid,
      course_id: Number(courseId),
      completed_sections: completedSections,
      section_states: mergedStates,
      current_lesson_id: Number(lessonId),
      current_section_id: Number(sectionId),
      progress_percent: calculatedPercent,
      is_certified: calculatedPercent >= 100,
      last_accessed_at: nowIso,
      updated_at: nowIso,
    };

    const { error } = await supabase
      .from('user_course_progress')
      .upsert(payload, { onConflict: 'user_id,course_id' })
      .select()
      .maybeSingle();

    if (error) {
      console.warn('upsert user_course_progress fallback:', error.message);
    }

    return {
      courseId,
      userId: uid,
      progressPercent: calculatedPercent,
      completedSections,
      completedLessons: existing?.completedLessons || [],
      sectionStates: mergedStates,
      currentLessonId: lessonId,
      currentSectionId: sectionId,
      isCertified: calculatedPercent >= 100,
    };
  } catch (e) {
    console.error('saveUserSectionProgress error:', e);
    return null;
  }
}

// ─── Search Fetcher ───────────────────────────────────────────
export async function fetchGlobalSearch(query: string) {
  if (!query) return { courses: [], articles: [] };
  try {
    const articles = await getLibraryArticles();
    const courses = await fetchCourses();
    const q = query.toLowerCase();
    return {
      courses: courses.filter(c => c.title.toLowerCase().includes(q)),
      articles: articles.filter(a => a.title.toLowerCase().includes(q))
    };
  } catch (e) {
    return { courses: [], articles: [] };
  }
}

// ─── Homepage Data Fetcher ─────────────────────────────────────
export async function fetchHomepageData() {
  try {
    const articles = await getLibraryArticles();
    return {
      settings: { hero_image: '', youtube_url: '' },
      articles: articles
    };
  } catch (e) {
    return null;
  }
}

// ─── Timeline Events (Supabase Integration) ─────────────────────
export async function fetchTimelineEvents(): Promise<TimelineEventData[]> {
  try {
    const { data, error } = await supabase
      .from('timeline_events')
      .select('*')
      .order('order_year', { ascending: true });

    if (error || !data) return [];

    return data.map((t: any) => ({
      id: t.id,
      slug: t.slug || `event-${t.id}`,
      title: t.title,
      subtitle: t.subtitle || '',
      year_label: t.year_label,
      order_year: Number(t.order_year),
      era_id: t.era_id || 'era-1',
      era_name: t.era_name || 'Khởi Nguyên & Thời Các Tổ Phụ',
      category: t.category || 'cuu-uoc',
      image_url: t.image_url || '',
      summary: t.summary || '',
      content: t.content || '',
      theology: t.theology || '',
      key_figures: t.key_figures || [],
      locations: t.locations || [],
      scriptures: t.scriptures || [],
      article_slug: t.article_slug || '',
      article_slugs: Array.isArray(t.article_slugs) && t.article_slugs.length > 0 
        ? t.article_slugs 
        : (t.article_slug ? [t.article_slug] : []),
      aliases: Array.isArray(t.aliases) ? t.aliases : [],
      bible_references: Array.isArray(t.bible_references) ? t.bible_references : [],
      biblical_anchor: t.biblical_anchor || '',
      archaeological_anchor: t.archaeological_anchor || '',
      significance: t.significance || '',
      created_at: t.created_at,
      // Compatibility aliases
      timePeriod: t.year_label,
      eraId: t.era_id,
      eraName: t.era_name,
      thumbnail: t.image_url,
      description: t.description || t.summary
    }));
  } catch (error) {
    console.error('Error fetching timeline events:', error);
    return [];
  }
}

export async function fetchTimelineEventBySlug(slug: string): Promise<TimelineEventData | null> {
  try {
    const { data, error } = await supabase
      .from('timeline_events')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: data.id,
      slug: data.slug || `event-${data.id}`,
      title: data.title,
      subtitle: data.subtitle || '',
      year_label: data.year_label,
      order_year: Number(data.order_year),
      era_id: data.era_id || 'era-1',
      era_name: data.era_name || 'Khởi Nguyên & Thời Các Tổ Phụ',
      category: data.category || 'cuu-uoc',
      image_url: data.image_url || '',
      summary: data.summary || '',
      content: data.content || '',
      theology: data.theology || '',
      key_figures: data.key_figures || [],
      locations: data.locations || [],
      scriptures: data.scriptures || [],
      article_slug: data.article_slug || '',
      article_slugs: Array.isArray(data.article_slugs) && data.article_slugs.length > 0 
        ? data.article_slugs 
        : (data.article_slug ? [data.article_slug] : []),
      aliases: Array.isArray(data.aliases) ? data.aliases : [],
      bible_references: Array.isArray(data.bible_references) ? data.bible_references : [],
      biblical_anchor: data.biblical_anchor || '',
      archaeological_anchor: data.archaeological_anchor || '',
      significance: data.significance || '',
      created_at: data.created_at,
      timePeriod: data.year_label,
      eraId: data.era_id,
      eraName: data.era_name,
      thumbnail: data.image_url,
      description: data.description || data.summary
    };
  } catch (error) {
    console.error(`Lỗi khi tải biến cố [${slug}] từ Supabase:`, error);
    return null;
  }
}

// ─── Characters Fetcher (Supabase Integration) ─────────────────
export async function fetchCharacters(): Promise<Character[]> {
  try {
    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .order('timeline_order', { ascending: true });

    if (error || !data) return [];

    return data.map((p: any) => ({
      id: p.id,
      slug: p.slug || '',
      name: p.name,
      original_name: p.original_name || '',
      meaning: p.meaning || '',
      testament: p.testament || 'cuu-uoc',
      role: p.role || '',
      era: p.era || '',
      feast_day: p.feast_day || '',
      avatar_url: formatImageUrl(p.avatar_url, 'avatar'),
      cover_image: formatImageUrl(p.cover_image, 'cover'),
      short_description: p.short_description || '',
      biography: p.biography || '',
      scriptures: p.scriptures || [],
      theology: p.theology || '',
      virtues: p.virtues || [],
      relationships: p.relationships || [],
      timeline_order: p.timeline_order || 100,
      created_at: p.created_at
    }));
  } catch (error) {
    console.error('Lỗi khi tải danh sách nhân vật từ Supabase', error);
    return [];
  }
}

export async function fetchCharacterBySlug(slug: string): Promise<Character | null> {
  try {
    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: data.id,
      slug: data.slug || '',
      name: data.name,
      original_name: data.original_name || '',
      meaning: data.meaning || '',
      testament: data.testament || 'cuu-uoc',
      role: data.role || '',
      era: data.era || '',
      feast_day: data.feast_day || '',
      avatar_url: formatImageUrl(data.avatar_url, 'avatar'),
      cover_image: formatImageUrl(data.cover_image, 'cover'),
      short_description: data.short_description || '',
      biography: data.biography || '',
      scriptures: data.scriptures || [],
      theology: data.theology || '',
      virtues: data.virtues || [],
      relationships: data.relationships || [],
      timeline_order: data.timeline_order || 100,
      created_at: data.created_at
    };
  } catch (error) {
    console.error(`Lỗi khi tải nhân vật [${slug}] từ Supabase:`, error);
    return null;
  }
}

// ─── Helper parse đa ảnh (Google Drive / Array / Comma-separated) ─
function parseLocationImages(rawImage: any, rawImagesField?: any): string[] {
  const result: string[] = [];
  if (Array.isArray(rawImagesField)) {
    rawImagesField.forEach(img => {
      if (typeof img === 'string' && img.trim()) {
        const formatted = formatImageUrl(img.trim());
        if (formatted && !result.includes(formatted)) result.push(formatted);
      }
    });
  }
  if (typeof rawImage === 'string' && rawImage.trim()) {
    const trimmed = rawImage.trim();
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          parsed.forEach((img: any) => {
            if (typeof img === 'string' && img.trim()) {
              const formatted = formatImageUrl(img.trim());
              if (formatted && !result.includes(formatted)) result.push(formatted);
            }
          });
        }
      } catch {
        const formatted = formatImageUrl(trimmed);
        if (formatted && !result.includes(formatted)) result.push(formatted);
      }
    } else if (trimmed.includes(',') || trimmed.includes('\n')) {
      trimmed.split(/[\r\n,]+/).forEach(part => {
        const p = part.trim();
        if (p) {
          const formatted = formatImageUrl(p);
          if (formatted && !result.includes(formatted)) result.push(formatted);
        }
      });
    } else {
      const formatted = formatImageUrl(trimmed);
      if (formatted && !result.includes(formatted)) result.push(formatted);
    }
  }
  return result;
}

// ─── Map Locations Fetcher (Supabase Integration) ───────────────
export async function fetchMapLocations(): Promise<MapLocation[]> {
  try {
    const { data, error } = await supabase
      .from('map_locations')
      .select('*')
      .order('importance_level', { ascending: true })
      .order('name', { ascending: true });

    if (error || !data) return [];

    return data.map((item: any) => {
      const parsedImages = parseLocationImages(item.image_url, item.images || item.gallery_images);
      return {
        id: item.id,
        slug: item.slug || '',
        name: item.name,
        name_en: item.name_en || '',
        name_original: item.name_original || '',
        meaning: item.meaning || '',
        region: item.region || 'Giu-đê (Judea)',
        testament: item.testament || 'tan-uoc',
        era: item.era || 'Tân Ước',
        latitude: Number(item.latitude),
        longitude: Number(item.longitude),
        importance_level: item.importance_level || 1,
        image_url: parsedImages[0] || (item.image_url ? formatImageUrl(item.image_url) : '') || 'https://images.unsplash.com/photo-1548625361-9c8eb25c56df?q=80&w=800',
        images: parsedImages.length > 0 ? parsedImages : [item.image_url ? formatImageUrl(item.image_url) : 'https://images.unsplash.com/photo-1548625361-9c8eb25c56df?q=80&w=800'].filter(Boolean),
        summary: item.summary || '',
        description: item.description || '',
        events: item.events || [],
        scriptures: item.scriptures || [],
        theology: item.theology || '',
        ancient_name: item.ancient_name || '',
        historical_period: item.historical_period || '',
        archaeological_evidence: item.archaeological_evidence || '',
        bible_references: item.bible_references || [],
        article_slugs: item.article_slugs || [],
        aliases: item.aliases || [],
        created_at: item.created_at
      };
    });
  } catch (error) {
    console.error('Lỗi khi tải danh sách địa danh bản đồ từ Supabase:', error);
    return [];
  }
}

export async function fetchMapLocationBySlug(slug: string): Promise<MapLocation | null> {
  try {
    const { data, error } = await supabase
      .from('map_locations')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error || !data) return null;

    const parsedImages = parseLocationImages(data.image_url, data.images || data.gallery_images);

    return {
      id: data.id,
      slug: data.slug || '',
      name: data.name,
      name_en: data.name_en || '',
      name_original: data.name_original || '',
      meaning: data.meaning || '',
      region: data.region || 'Giu-đê (Judea)',
      testament: data.testament || 'tan-uoc',
      era: data.era || 'Tân Ước',
      latitude: Number(data.latitude),
      longitude: Number(data.longitude),
      importance_level: data.importance_level || 1,
      image_url: parsedImages[0] || (data.image_url ? formatImageUrl(data.image_url) : '') || 'https://images.unsplash.com/photo-1548625361-9c8eb25c56df?q=80&w=800',
      images: parsedImages.length > 0 ? parsedImages : [data.image_url ? formatImageUrl(data.image_url) : 'https://images.unsplash.com/photo-1548625361-9c8eb25c56df?q=80&w=800'].filter(Boolean),
      summary: data.summary || '',
      description: data.description || '',
      events: data.events || [],
      scriptures: data.scriptures || [],
      theology: data.theology || '',
      ancient_name: data.ancient_name || '',
      historical_period: data.historical_period || '',
      archaeological_evidence: data.archaeological_evidence || '',
      bible_references: data.bible_references || [],
      article_slugs: data.article_slugs || [],
      aliases: data.aliases || [],
      created_at: data.created_at
    };
  } catch (error) {
    console.error(`Lỗi khi tải địa danh [${slug}] từ Supabase:`, error);
    return null;
  }
}

// ─── Article Geo Locations & Timeline Fetcher ──────────────────
export async function fetchArticleGeoAndTimeline(articleSlug: string): Promise<{
  locations: MapLocation[];
  timelineEvents: TimelineEventData[];
}> {
  try {
    const baseSlug = articleSlug.replace(/-\d+$/, '');
    const candidateSlugs = Array.from(new Set([articleSlug, baseSlug, `${baseSlug}-5867`])).filter(Boolean);

    const [locRes, timelineRes] = await Promise.all([
      supabase
        .from('map_locations')
        .select('*')
        .overlaps('article_slugs', candidateSlugs),
      supabase
        .from('timeline_events')
        .select('*')
        .or(candidateSlugs.map(s => `article_slug.eq.${s},article_slugs.cs.{${s}}`).join(','))
        .order('order_year', { ascending: true })
    ]);

    const locations: MapLocation[] = (locRes.data || []).map((item: any) => ({
      id: item.id,
      slug: item.slug || '',
      name: item.name,
      name_en: item.name_en || '',
      name_original: item.ancient_name || item.name_original || '',
      ancient_name: item.ancient_name || '',
      meaning: item.meaning || '',
      region: item.region || 'Thánh Địa (Holy Land)',
      testament: item.testament || 'cuu-uoc',
      era: item.historical_period || item.era || 'Kinh Thánh',
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
      importance_level: item.importance_level || 1,
      image_url: item.image_url || '',
      summary: item.description || item.summary || '',
      description: item.description || '',
      events: item.events || [],
      scriptures: item.scriptures || [],
      bible_references: item.bible_references || [],
      theology: item.theology || '',
      historical_period: item.historical_period || '',
      archaeological_evidence: item.archaeological_evidence || '',
      article_slugs: item.article_slugs || [],
      aliases: item.aliases || [],
      created_at: item.created_at
    }));

    const timelineEvents: TimelineEventData[] = (timelineRes.data || []).map((t: any) => ({
      id: t.id,
      slug: t.slug || `event-${t.id}`,
      title: t.title,
      subtitle: t.biblical_anchor || t.subtitle || '',
      year_label: t.year_label,
      order_year: Number(t.order_year),
      era_id: t.era_id || 'era-1',
      era_name: t.era_name || '',
      category: t.category || 'cuu-uoc',
      image_url: t.image_url || '',
      summary: t.significance || t.summary || '',
      content: t.significance || t.content || '',
      theology: t.significance || t.theology || '',
      biblical_anchor: t.biblical_anchor || '',
      archaeological_anchor: t.archaeological_anchor || '',
      significance: t.significance || '',
      article_slug: t.article_slug || '',
      article_slugs: Array.isArray(t.article_slugs) && t.article_slugs.length > 0
        ? t.article_slugs
        : (t.article_slug ? [t.article_slug] : []),
      aliases: Array.isArray(t.aliases) ? t.aliases : [],
      bible_references: Array.isArray(t.bible_references) ? t.bible_references : [],
      created_at: t.created_at
    }));

    return { locations, timelineEvents };
  } catch (error) {
    console.error('Lỗi khi tải dữ liệu địa danh & dòng thời gian của bài viết:', error);
    return { locations: [], timelineEvents: [] };
  }
}

// ─── Bible Reader Metadata ────────────────────────────────────────────────────
export async function fetchBibleMetadata() {
  return cachedFetch('bible_metadata_all', async () => {
  try {
    const [booksRes, transRes] = await Promise.all([
      supabase
        .from('bible_books')
        .select('*')
        .order('order_index', { ascending: true }),
      supabase
        .from('bible_translations')
        .select('id, slug, name')
        .order('id', { ascending: true })
    ]);

    if (booksRes.error || !booksRes.data) return { books: [], translations: [] };

    // If translations table is empty or errored, fallback to default
    const translationsData = (!transRes.error && transRes.data && transRes.data.length > 0)
      ? transRes.data.map((t: any) => ({ slug: t.slug, name: t.name }))
      : [{ slug: 'vi_pdv', name: 'Bản dịch Phụng Vụ KTCG' }];

    return {
      books: booksRes.data.map((b: any) => ({
        slug: b.code,
        nameVi: b.name,
        testament: b.testament,
        totalChapters: b.chapters_count
      })),
      translations: translationsData
    };
  } catch (err) {
    console.error('fetchBibleMetadata error:', err);
    return { books: [], translations: [] };
  }
  }, 1800); // 30 minutes cache
}

export function parseVerseSortKey(verseStr: string | number): { num: number; sub: string } {
  const s = String(verseStr || '').trim();
  const match = s.match(/^(\d+)(.*)$/);
  if (!match) return { num: 99999, sub: s };
  return { num: parseInt(match[1], 10), sub: match[2] };
}

export function sortBibleVerses<T extends { verse: string | number }>(verses: T[]): T[] {
  return [...verses].sort((a, b) => {
    const keyA = parseVerseSortKey(a.verse);
    const keyB = parseVerseSortKey(b.verse);
    if (keyA.num !== keyB.num) return keyA.num - keyB.num;
    return keyA.sub.localeCompare(keyB.sub);
  });
}

export async function fetchBibleChapter(
  translationSlug: string,
  bookSlug: string,
  chapter: number,
  secondTranslationSlug?: string
) {
  try {
    const canonicalSlug = getCanonicalBookSlug(bookSlug) || bookSlug;
    const { data: book } = await supabase
      .from('bible_books')
      .select('id, name')
      .eq('code', canonicalSlug)
      .maybeSingle();

    if (!book) return null;

    const knownSlugMap: Record<string, string> = {
      'vi_rvv': 'vi_rvv',
      'vi_btt': 'vi_btt',
      'en_kjv': 'en_kjv',
      'vi_pdv': 'vi_pdv',
      'ntt': 'ntt',
    };

    let primaryTranslationId: any = null;
    if (translationSlug) {
      const { data: trans } = await supabase
        .from('bible_translations')
        .select('id, slug')
        .eq('slug', translationSlug)
        .maybeSingle();

      if (trans?.id) {
        primaryTranslationId = trans.id;
      } else if (knownSlugMap[translationSlug]) {
        primaryTranslationId = knownSlugMap[translationSlug];
      }
    }

    let primaryQuery = supabase
      .from('bible_verses')
      .select('*')
      .eq('book_id', book.id)
      .eq('chapter', chapter);


    if (primaryTranslationId) {
      primaryQuery = primaryQuery.eq('translation_id', primaryTranslationId);
    }

    let { data: verses } = await primaryQuery;

    if (primaryTranslationId && (!verses || verses.length === 0)) {
      const { data: fallbackVerses } = await supabase
        .from('bible_verses')
        .select('*')
        .eq('book_id', book.id)
        .eq('chapter', chapter);
      verses = fallbackVerses;
    }


    let secondVersesMap: Record<string, string> = {};
    if (secondTranslationSlug) {
      let secTranslationId: any = null;
      const { data: secTrans } = await supabase
        .from('bible_translations')
        .select('id, slug')
        .eq('slug', secondTranslationSlug)
        .maybeSingle();

      if (secTrans?.id) {
        secTranslationId = secTrans.id;
      } else if (knownSlugMap[secondTranslationSlug]) {
        secTranslationId = knownSlugMap[secondTranslationSlug];
      }

      let secQuery = supabase
        .from('bible_verses')
        .select('*')
        .eq('book_id', book.id)
        .eq('chapter', chapter);

      if (secTranslationId) {
        secQuery = secQuery.eq('translation_id', secTranslationId);
      }

      const { data: secVerses } = await secQuery.order('verse', { ascending: true });

      if (secVerses && secVerses.length > 0) {
        secVerses.forEach((v: any) => {
          const vStr = String(v.verse || '');
          secondVersesMap[vStr] = v.text || v.content || '';
        });
      }
    }

    // Query commentary for this chapter
    const { data: commentaryData } = await supabase
      .from('bible_commentary')
      .select('*')
      .eq('book_id', book.id)
      .eq('chapter', chapter)
      .maybeSingle();

    const commentary = commentaryData ? {
      videoUrl: commentaryData.video_url || null,
      audioUrl: commentaryData.audio_url || null,
      historicalContext: commentaryData.historical_context || null,
      theologicalMeaning: commentaryData.theological_meaning || null,
      practicalApplication: commentaryData.practical_application || null,
    } : null;

    return {
      bookName: book.name,
      chapter: chapter,
      verses: sortBibleVerses(
        (verses || [])
          .filter((v: any) => v.verse != null)  // Safe guard: skip rows with NULL verse
          .map((v: any) => {
            const verseStr = String(v.verse || '');
            return {
              id: v.id,
              verse: verseStr,
              content: v.text || v.content || '',
              contentSec: secondTranslationSlug ? (secondVersesMap[verseStr] || null) : null,
              heading: v.heading || null,
              footnotes: v.footnote || v.footnotes || null,
              chapter: chapter,
              bookSlug: bookSlug
            };
          })
      ),
      commentary
    };

  } catch (err) {
    console.error('fetchBibleChapter error:', err);
    return null;
  }
}

// 🏆 Real Supabase Quiz Attempts API
export async function fetchUserQuizAttemptsFromSupabase(userId?: string) {
  try {
    let query = supabase
      .from('quiz_attempts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) throw error;
    if (data) {
      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        score: item.score,
        total: item.total,
        percentage: item.percentage,
        date: new Date(item.created_at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      }));
    }
  } catch (err) {
    console.warn('fetchUserQuizAttemptsFromSupabase warning:', err);
  }
  return [];
}

export async function saveQuizAttemptToSupabase(attempt: { title: string; score: number; total: number; percentage: number; user_id?: string }) {
  try {
    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert([attempt])
      .select()
      .single();
    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('saveQuizAttemptToSupabase warning:', err);
    return null;
  }
}

export async function clearUserQuizAttemptsFromSupabase(userId?: string) {
  try {
    let query = supabase.from('quiz_attempts').delete();
    if (userId) {
      query = query.eq('user_id', userId);
    } else {
      query = query.neq('id', '00000000-0000-0000-0000-000000000000');
    }
    await query;
  } catch (err) {
    console.warn('clearUserQuizAttemptsFromSupabase warning:', err);
  }
}

// 🎓 Real Supabase LMS User Course Progress API (via server HttpOnly cookie endpoint)
export async function fetchUserCourseProgressFromSupabase(userId?: string) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/lms/progress', { credentials: 'include' });
      if (!res.ok) return [];
      const payload = await res.json();
      if (payload?.success && Array.isArray(payload.courses)) {
        return payload.courses.map((item: any) => ({
          id: item.id,
          title: item.title || 'Khóa học Giáo lý',
          slug: item.slug || 'khoa-hoc',
          progress: item.progress || 0,
          completedLessons: item.completedLessons || 0,
          totalLessons: item.totalLessons || 10,
          category: item.category || '',
        }));
      }
    } catch (err) {
      console.warn('fetchUserCourseProgressFromSupabase warning:', err);
    }
    return [];
  }
  if (!userId) return [];
  try {
    const { data, error } = await supabase
      .from('user_course_progress')
      .select('*, courses(*)')
      .eq('user_id', userId)
      .order('last_accessed_at', { ascending: false });

    if (error) throw error;
    if (data) {
      return data.map((item: any) => ({
        id: item.id,
        title: item.courses?.title || 'Khóa học Giáo lý',
        slug: item.courses?.slug || 'khoa-hoc',
        progress: item.progress_percent || 0,
        completedLessons: item.completed_lessons || 0,
        totalLessons: item.total_lessons || 10,
        category: item.courses?.category || '',
      }));
    }
  } catch (err) {
    console.warn('fetchUserCourseProgressFromSupabase warning:', err);
  }
  return [];
}

// 📚 ==========================================
// 📚 THƯ VIỆN SÁCH & TÀI LIỆU (LIBRARY ITEMS & SANDBOX READER)
// 📚 ==========================================

export interface LibraryItemToc {
  title: string;
  page?: number;
}

export interface LibraryAttachment {
  name: string;
  url: string;
  file_type: string;
  size_label?: string;
  description?: string;
}

export interface LibraryItem {
  id: number;
  slug: string;
  title: string;
  author: string;
  category: string;
  item_type: 'book' | 'document';
  format: string;
  pages_count: number;
  file_size_label: string;
  file_url?: string;
  drive_file_id?: string;
  google_slide_id?: string;
  cover_image_url?: string;
  cover_bg_gradient?: string;
  description?: string;
  full_summary_html?: string;
  attachments?: LibraryAttachment[];
  table_of_contents: LibraryItemToc[];
  allow_read_online: boolean;
  download_permission_level: 'public' | 'member' | 'privileged' | 'admin';
  view_count: number;
  download_count: number;
  created_at?: string;
}

export async function fetchLibraryItems(itemType?: 'book' | 'document', category?: string): Promise<LibraryItem[]> {
  try {
    let query = supabase
      .from('library_items')
      .select('*')
      .order('download_count', { ascending: false });

    if (itemType) {
      query = query.eq('item_type', itemType);
    }

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;

    if (data && data.length > 0) {
      return data.map((item: any) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        author: item.author,
        category: item.category,
        item_type: item.item_type || 'book',
        format: item.format || 'PDF',
        pages_count: item.pages_count || 0,
        file_size_label: item.file_size_label || '',
        file_url: item.file_url || '',
        drive_file_id: item.drive_file_id || '',
        google_slide_id: item.google_slide_id || '',
        cover_image_url: item.cover_image_url || '',
        cover_bg_gradient: item.cover_bg_gradient || 'from-amber-600 to-amber-950',
        description: item.description || '',
        full_summary_html: item.full_summary_html || '',
        attachments: item.attachments || [],
        table_of_contents: item.table_of_contents || [],
        allow_read_online: item.allow_read_online !== false,
        download_permission_level: item.download_permission_level || 'member',
        view_count: item.view_count || 0,
        download_count: item.download_count || 0,
        created_at: item.created_at
      }));
    }
  } catch (err) {
    console.error('Lỗi khi tải danh sách sách/tài liệu từ Supabase:', err);
  }
  return [];
}

export async function fetchLibraryItemBySlug(slug: string): Promise<LibraryItem | null> {
  try {
    const { data, error } = await supabase
      .from('library_items')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error || !data) return null;

    // Tăng lượt xem (view_count) không đồng bộ
    try {
      await supabase
        .from('library_items')
        .update({ view_count: (data.view_count || 0) + 1 })
        .eq('id', data.id);
    } catch (_) {}

    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      author: data.author,
      category: data.category,
      item_type: data.item_type || 'book',
      format: data.format || 'PDF',
      pages_count: data.pages_count || 0,
      file_size_label: data.file_size_label || '',
      file_url: data.file_url || '',
      drive_file_id: data.drive_file_id || '',
      google_slide_id: data.google_slide_id || '',
      cover_image_url: data.cover_image_url || '',
      cover_bg_gradient: data.cover_bg_gradient || 'from-amber-600 to-amber-950',
      description: data.description || '',
      full_summary_html: data.full_summary_html || '',
      attachments: data.attachments || [],
      table_of_contents: data.table_of_contents || [],
      allow_read_online: data.allow_read_online !== false,
      download_permission_level: data.download_permission_level || 'member',
      view_count: (data.view_count || 0) + 1,
      download_count: data.download_count || 0,
      created_at: data.created_at
    };
  } catch (err) {
    console.error('Lỗi khi tải chi tiết sách/tài liệu:', err);
    return null;
  }
}

export async function checkUserDownloadQuota(userId?: string | number, userRole?: string): Promise<{
  canDownload: boolean;
  remainingQuota: number;
  maxQuota: number;
  isUnlimited: boolean;
}> {
  if (!userId) {
    return { canDownload: false, remainingQuota: 0, maxQuota: 0, isUnlimited: false };
  }

  // GLV, Học Giả, Admin được tải không giới hạn
  const isPrivileged = userRole === 'Giáo Lý Viên' || 
                       userRole === 'Quản Trị Viên' || 
                       userRole === 'Học Giả VERIDU' || 
                       userRole === 'admin';

  if (isPrivileged) {
    return { canDownload: true, remainingQuota: 999, maxQuota: 999, isUnlimited: true };
  }

  const maxQuota = 5; // Học viên tiêu chuẩn: 5 lượt/ngày
  try {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    // Đếm số lượt tải trong 24h qua từ bảng download_logs hoặc localStorage fallback
    const { count, error } = await supabase
      .from('download_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', String(userId))
      .gte('downloaded_at', oneDayAgo);

    const downloadsToday = (!error && typeof count === 'number') ? count : 0;
    const remaining = Math.max(0, maxQuota - downloadsToday);

    return {
      canDownload: remaining > 0,
      remainingQuota: remaining,
      maxQuota: maxQuota,
      isUnlimited: false
    };
  } catch (e) {
    return { canDownload: true, remainingQuota: maxQuota, maxQuota: maxQuota, isUnlimited: false };
  }
}

export async function recordDownloadItem(itemId: number, itemSlug: string, userId?: string | number) {
  try {
    // 1. Ghi log tải về
    if (userId) {
      await supabase.from('download_logs').insert({
        user_id: String(userId),
        item_id: itemId,
        item_slug: itemSlug
      });
    }

    // 2. Tăng số lượt tải của item
    const { data } = await supabase
      .from('library_items')
      .select('download_count')
      .eq('id', itemId)
      .single();

    if (data) {
      await supabase
        .from('library_items')
        .update({ download_count: (data.download_count || 0) + 1 })
        .eq('id', itemId);
    }
  } catch (err) {
    console.error('Lỗi khi ghi nhận lượt tải:', err);
  }
}

// ─── Catechism Entries (Supabase Integration) ─────────────────
export interface ScriptureRef {
  reference: string;
  book_slug: string;
  chapter: number;
  text: string;
}

export interface CatechismEntry {
  id: number;
  part_number: number;
  part_title: string;
  section_title?: string;
  chapter_title?: string;
  article_number?: number;
  paragraph_start: number;
  paragraph_end: number;
  ccc_number_range: string;
  compendium_number?: number;
  question?: string;
  title: string;
  summary?: string;
  content_html: string;
  scripture_references?: ScriptureRef[];
  cross_references?: string[];
  tags?: string[];
  created_at?: string;
  updated_at?: string;
}

export async function fetchCatechismEntries(partNumber?: number, searchQuery?: string): Promise<CatechismEntry[]> {
  try {
    let query = supabase
      .from('catechism_entries')
      .select('*')
      .order('part_number', { ascending: true })
      .order('paragraph_start', { ascending: true });

    if (partNumber && partNumber > 0) {
      query = query.eq('part_number', partNumber);
    }

    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.trim();
      const numMatch = q.match(/\d+/);
      if (numMatch) {
        const num = parseInt(numMatch[0]);
        query = query.or(`paragraph_start.lte.${num},paragraph_end.gte.${num},compendium_number.eq.${num},title.ilike.%${q}%,summary.ilike.%${q}%`);
      } else {
        query = query.or(`title.ilike.%${q}%,summary.ilike.%${q}%,section_title.ilike.%${q}%,chapter_title.ilike.%${q}%,content_html.ilike.%${q}%`);
      }
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return data as CatechismEntry[];
  } catch (error) {
    console.error('Lỗi khi tải dữ liệu Giáo Lý từ Supabase:', error);
    return [];
  }
}

// ─── Catechism Paragraphs (Full 1827+ CSV Ingestion) ───────────
export interface CatechismParagraph {
  id: number;
  section_identifier: string;
  paragraph_number?: number;
  paragraph_str: string;
  title: string;
  part_number: number;
  part_title: string;
  section_title?: string;
  chapter_title?: string;
  article_title?: string;
  full_path?: string;
  is_in_brief: boolean;
  cross_references?: number[];
  footnotes?: string;
  content_html: string;
  plain_text?: string;
  created_at?: string;
}

export async function fetchCatechismParagraphs(
  partNumber?: number,
  searchQuery?: string,
  inBriefOnly?: boolean,
  limit: number = 2000,
  offset: number = 0
): Promise<{ data: CatechismParagraph[]; count: number }> {
  try {
    const PAGE_SIZE = 1000;
    let allRows: CatechismParagraph[] = [];
    let totalCount = 0;
    let currentOffset = offset;
    const targetEnd = offset + limit;

    while (currentOffset < targetEnd) {
      const chunkLimit = Math.min(PAGE_SIZE, targetEnd - currentOffset);
      let query = supabase
        .from('catechism_paragraphs')
        .select('*', { count: 'exact' })
        .order('part_number', { ascending: true })
        .order('paragraph_number', { ascending: true, nullsFirst: true })
        .order('id', { ascending: true });

      if (partNumber !== undefined && partNumber !== null && partNumber >= 0) {
        query = query.eq('part_number', partNumber);
      }

      if (inBriefOnly) {
        query = query.eq('is_in_brief', true);
      }

      if (searchQuery && searchQuery.trim()) {
        const q = searchQuery.trim();
        const numMatch = q.match(/^\d+$/);
        if (numMatch) {
          const num = parseInt(numMatch[0]);
          query = query.or(`paragraph_number.eq.${num},title.ilike.%Số ${num}%`);
        } else {
          query = query.or(`title.ilike.%${q}%,plain_text.ilike.%${q}%,full_path.ilike.%${q}%`);
        }
      }

      query = query.range(currentOffset, currentOffset + chunkLimit - 1);

      const { data, count, error } = await query;
      if (error || !data) break;

      if (count !== null && count !== undefined) {
        totalCount = count;
      }

      allRows = allRows.concat(data as CatechismParagraph[]);

      if (data.length < chunkLimit || (totalCount > 0 && allRows.length >= totalCount)) {
        break;
      }

      currentOffset += data.length;
    }

    return { data: allRows, count: totalCount || allRows.length };
  } catch (error) {
    console.error('Lỗi khi tải danh sách đoạn Giáo Lý:', error);
    return { data: [], count: 0 };
  }
}

export async function fetchCatechismParagraphByNumber(num: number): Promise<CatechismParagraph | null> {
  try {
    const { data, error } = await supabase
      .from('catechism_paragraphs')
      .select('*')
      .eq('paragraph_number', num)
      .limit(1)
      .single();

    if (error || !data) return null;
    return data as CatechismParagraph;
  } catch (error) {
    console.error(`Lỗi khi tải số giáo lý ${num}:`, error);
    return null;
  }
}


