'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowLeft, 
  Tag, 
  User, 
  Calendar, 
  Clock, 
  Headphones, 
  Video, 
  Globe, 
  Check
} from 'lucide-react';
import { VeriduCrossIcon } from '@/components/icons/VeriduIcons';
import VisualArticleRenderer from '@/components/VisualArticleRenderer';
const ArticleGeoTimelineWidget = dynamic(() => import('@/components/ArticleGeoTimelineWidget'), {
  ssr: false,
});
import ShareButtons, { ArticleInlineShare } from '@/components/ShareButtons';
import TableOfContents from '@/components/TableOfContents';
import AdminEditFloatingButton from '@/components/AdminEditFloatingButton';
import ArticleAuthorCard from '@/components/ArticleAuthorCard';
import ArticleRelatedContent from '@/components/ArticleRelatedContent';
import ArticleCitationAndLicense from '@/components/ArticleCitationAndLicense';
import ArticleLanguageBanner from '@/components/ArticleLanguageBanner';
import { useTranslation } from '@/context/LanguageContext';
import { useToast } from '@/components/Toast';
import { getArticleEnSlug } from '@/lib/slugHelper';

export interface ArticleReaderClientProps {
  initialLocale: 'vi' | 'en';
  article: any;
  geoTimeline?: {
    locations: any[];
    timelineEvents: any[];
  } | null;
  authorProfile: any;
  relatedItems: any[];
  cleanHtmlContentVi: string;
  cleanHtmlContentEn: string;
  sacredScripture: {
    quote: string;
    source: string;
  };
  extractedImages: string[];
  coverImage?: string;
  defaultImage: string;
  siteUrl: string;
  articleJsonLd: any;
}

const EN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatArticleDate(dateVal: string | undefined, isEn: boolean): string {
  if (!dateVal) return '';
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return '';
    const vn = new Date(d.getTime() + 7 * 3600_000);
    const day = String(vn.getUTCDate()).padStart(2, '0');
    const month = String(vn.getUTCMonth() + 1).padStart(2, '0');
    const year = vn.getUTCFullYear();
    return isEn ? `${EN_MONTHS_SHORT[vn.getUTCMonth()]} ${vn.getUTCDate()}, ${year}` : `${day}/${month}/${year}`;
  } catch {
    return '';
  }
}

const HeroBanner = ({ imageUrl }: { imageUrl?: string }) => {
  if (!imageUrl) return null;
  const isGoogleDrive = imageUrl.includes('googleusercontent.com') || imageUrl.includes('drive.google.com');
  return (
    <div className="relative z-0 h-[42vh] max-h-[540px] min-h-[280px] w-full overflow-hidden sm:h-[52vh]">
      <Image
        src={imageUrl}
        alt="Cover"
        fill
        className="object-cover animate-fadeIn"
        sizes="100vw"
        priority
        fetchPriority="high"
        unoptimized={isGoogleDrive}
      />
      {/* Refined Alabaster / Obsidian veil melting seamlessly into --bg-main */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[var(--bg-main)]/45 via-transparent to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[var(--bg-main)] via-[var(--bg-main)]/55 to-[var(--bg-main)]/15"
        aria-hidden="true"
      />
    </div>
  );
};

const MetaDataRow = ({ article, locale }: { article: any; locale: 'vi' | 'en' }) => {
  const isEn = locale === 'en';
  const authorName = article.author_name || article.author || (isEn ? 'VERIDU Editorial Board' : 'Ban Biên Tập VERIDU');

  const rawReadingTime = article.reading_time || article.readingTime;
  const readingTime = isEn
    ? (article.reading_time_en || `${parseInt(rawReadingTime) || 5} min read`)
    : (rawReadingTime || '5 phút đọc');

  const formattedDate = formatArticleDate(article.published_at || article.created_at, isEn);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-5 font-serif text-xs text-[var(--text-muted)]">
      {authorName && (
        <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-3 py-1.5 text-[var(--text-main)]">
          <User className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          <span>{authorName}</span>
        </div>
      )}
      {formattedDate && (
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          <span>{formattedDate}</span>
        </div>
      )}
      {readingTime && (
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          <span>{readingTime}</span>
        </div>
      )}
      {article.category && (
        <div className="flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          <span>{article.category}</span>
        </div>
      )}
      {(article.audio_url || article.contentHtml?.includes('<audio') || article.interactiveHtml?.includes('<audio') || article.content_en?.includes('<audio')) && (
        <a
          href="#podcast-audio"
          className="group flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-3 py-1 font-sans text-[11px] font-medium text-[var(--accent-gold-text)] transition-colors hover:border-[var(--accent-gold)]"
          title={isEn ? 'Click to listen to Podcast Audio' : 'Nhấp để nghe bản Audio Podcast'}
        >
          <Headphones className="h-3.5 w-3.5 text-[var(--accent-gold)] transition-transform group-hover:scale-110" />
          <span>{isEn ? 'Audio Podcast' : 'Có Podcast Audio'}</span>
        </a>
      )}
      {(article.video_url || article.contentHtml?.includes('veridu-embed-video') || article.interactiveHtml?.includes('veridu-embed-video') || article.content_en?.includes('veridu-embed-video')) && (
        <a
          href="#video-embed"
          className="group flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 font-sans text-[11px] font-medium text-rose-700 dark:text-rose-300 transition-colors hover:border-rose-500/60"
          title={isEn ? 'Click to watch subtitled video' : 'Nhấp để xem Video phụ đề'}
        >
          <Video className="h-3.5 w-3.5 transition-transform group-hover:scale-110" />
          <span>{isEn ? 'Subtitled Video' : 'Có Video Phụ Đề'}</span>
        </a>
      )}
    </div>
  );
};

export default function ArticleReaderClient({
  initialLocale,
  article,
  geoTimeline,
  authorProfile,
  relatedItems,
  cleanHtmlContentVi,
  cleanHtmlContentEn,
  sacredScripture,
  extractedImages,
  coverImage,
  defaultImage,
  siteUrl,
  articleJsonLd,
}: ArticleReaderClientProps) {
  const { locale: contextLocale, setLocale } = useTranslation();
  const { showToast } = useToast();

  const [currentLang, setCurrentLang] = useState<'vi' | 'en'>(initialLocale);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const hasEnglishTranslation = Boolean(article.content_en && article.content_en.trim().length > 0);
  const isEn = currentLang === 'en';

  // Synchronize initial context locale if page was directly loaded with initialLocale
  useEffect(() => {
    if (contextLocale !== initialLocale && (initialLocale === 'vi' || initialLocale === 'en')) {
      setLocale(initialLocale);
    }
  }, [initialLocale, contextLocale, setLocale]);

  // Lightweight session-deduplicated article view tracking (runs once per browser session per slug)
  useEffect(() => {
    const slug = article?.slug;
    if (!slug || typeof window === 'undefined') return;
    const storageKey = `veridu_viewed_post_${slug}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, '1');
    } catch {
      // Proceed even if sessionStorage is restricted
    }

    fetch(`/api/posts/view/${encodeURIComponent(slug)}`, {
      method: 'POST',
      keepalive: true,
    }).catch(() => {});
  }, [article?.slug]);

  // Handle language switch
  const handleSwitchLanguage = React.useCallback((targetLang: 'vi' | 'en') => {
    if (targetLang === currentLang) return;

    if (targetLang === 'en' && !hasEnglishTranslation) {
      showToast(
        'info',
        'Bản Dịch Đang Biên Soạn',
        'Bài viết này hiện chưa có bản dịch tiếng Anh học thuật. Quý vị có thể tham khảo bản gốc tiếng Việt bên dưới.'
      );
      // Stay on Vietnamese view, keep header synced to vi
      setLocale('vi');
      return;
    }

    setIsTransitioning(true);

    setTimeout(() => {
      setCurrentLang(targetLang);
      setLocale(targetLang);

      // Smooth URL pushState without page reload
      const enSlug = getArticleEnSlug(article);
      const newUrl = targetLang === 'en' ? `/en/${enSlug}` : `/${article.slug}`;
      if (typeof window !== 'undefined' && window.location.pathname !== newUrl) {
        window.history.pushState({ lang: targetLang }, '', newUrl);
      }

      setIsTransitioning(false);
    }, 120);
  }, [currentLang, hasEnglishTranslation, showToast, setLocale, article.slug]);

  // Sync when user clicks language in LiturgicalHeader
  const prevContextLocaleRef = useRef(contextLocale);
  useEffect(() => {
    if (prevContextLocaleRef.current !== contextLocale) {
      prevContextLocaleRef.current = contextLocale;
      if (contextLocale === 'en' && currentLang !== 'en') {
        handleSwitchLanguage('en');
      } else if (contextLocale === 'vi' && currentLang !== 'vi') {
        handleSwitchLanguage('vi');
      }
    }
  }, [contextLocale, currentLang, handleSwitchLanguage]);

  // Support Browser Back and Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const isEnglishPath = window.location.pathname.startsWith('/en/');
      const targetLang: 'vi' | 'en' = isEnglishPath ? 'en' : 'vi';
      if (targetLang !== currentLang) {
        if (targetLang === 'en' && !hasEnglishTranslation) {
          setCurrentLang('vi');
          setLocale('vi');
        } else {
          setCurrentLang(targetLang);
          setLocale(targetLang);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentLang, hasEnglishTranslation, setLocale]);

  // Compute active content values
  const displayTitle = isEn && article.title_en ? article.title_en : (article.title || 'Bài Viết VERIDU');
  const cleanTitle = displayTitle.replace(/<[^>]+>/g, '');
  const displayContent = isEn && hasEnglishTranslation ? cleanHtmlContentEn : cleanHtmlContentVi;
  const displayExcerpt = isEn && article.excerpt_en ? article.excerpt_en : (article.excerpt || '');
  const activeArticleUrl = isEn ? `${siteUrl}/en/${article.slug}` : `${siteUrl}/${article.slug}`;

  const effectiveLocations = geoTimeline?.locations || [];
  const effectiveTimelineEvents = geoTimeline?.timelineEvents || [];

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-300 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <HeroBanner imageUrl={coverImage} />

      <div className={`max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-20 ${coverImage ? '-mt-24' : 'pt-24 sm:pt-28 md:pt-36'}`}>
        
        {/* Top Navigation Row: Back Button & In-Place Language Toggle */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={isEn ? '/en' : '/thu-vien'}
            prefetch={false}
            className="inline-flex items-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-4 py-2 font-sans text-xs font-medium text-[var(--text-main)] shadow-sm backdrop-blur-md transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5 text-[var(--accent-gold)]" />
            <span>{isEn ? 'Back to English Portal' : 'Quay Lại Thư Viện'}</span>
          </Link>

          {/* Bilingual Quick-Switch Pills (Typographic VN/EN — no flag emoji) */}
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/92 p-1 font-sans text-xs font-medium shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={() => handleSwitchLanguage('vi')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors ${
                currentLang === 'vi'
                  ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)]'
              }`}
              aria-pressed={currentLang === 'vi'}
              title="Đọc ấn bản tiếng Việt"
            >
              <span className="font-mono text-[10px] font-semibold opacity-80">VN</span>
              <span>Tiếng Việt</span>
              {currentLang === 'vi' && <Check className="ml-0.5 h-3 w-3" />}
            </button>

            <button
              type="button"
              onClick={() => handleSwitchLanguage('en')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors ${
                currentLang === 'en'
                  ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)]'
              }`}
              aria-pressed={currentLang === 'en'}
              title={hasEnglishTranslation ? 'Read English Translation' : 'Bản dịch tiếng Anh đang chuẩn bị'}
            >
              <span className="font-mono text-[10px] font-semibold opacity-80">EN</span>
              <span>English</span>
              {hasEnglishTranslation && currentLang !== 'en' && (
                <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500" title="Available" />
              )}
              {currentLang === 'en' && <Check className="ml-0.5 h-3 w-3" />}
            </button>
          </div>
        </div>
        
        {/* Main 2-Column Stained-Glass Scholarly Layout */}
        <div className="flex flex-col lg:flex-row gap-8">
          <main className="flex-1 w-full max-w-[850px] mx-auto space-y-8">
            
            {/* Bilingual Scholar / Contribution Banner */}
            <ArticleLanguageBanner 
              articleId={article.id}
              articleSlug={article.slug}
              articleTitle={cleanTitle}
              hasManualEnglish={hasEnglishTranslation} 
              titleEn={article.title_en} 
              contentEn={article.content_en}
              excerptEn={article.excerpt_en}
              activeLocale={currentLang}
            />

            {/* Main Scholarly Article Card with Silky Cross-Fade Transition */}
            <article
              className={`relative space-y-8 overflow-hidden rounded-[28px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_14px_42px_-20px_rgba(44,42,38,0.16)] transition-opacity duration-200 sm:p-12 veridu-scholarly-article ${
                isTransitioning ? 'opacity-40 blur-[1px]' : 'opacity-100 blur-0'
              }`}
            >
              <header className="relative z-10 space-y-4 border-b border-[var(--border-card)]/80 pb-8 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-3.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold-text)]">
                    <Tag className="h-3 w-3 text-[var(--accent-gold)]" /> {article.category || (isEn ? 'Sacred Theology' : 'Bài Viết')}
                  </span>

                  {/* Contextual In-Article Language Switch Button */}
                  {hasEnglishTranslation && currentLang === 'vi' && (
                    <button
                      type="button"
                      onClick={() => handleSwitchLanguage('en')}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-3.5 py-1 font-sans text-[11px] font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
                      title="Read English Translation"
                    >
                      <VeriduCrossIcon className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                      <span>Read in English</span>
                    </button>
                  )}
                  {currentLang === 'en' && (
                    <button
                      type="button"
                      onClick={() => handleSwitchLanguage('vi')}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-3.5 py-1 font-sans text-[11px] font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
                      title="Đọc bản gốc tiếng Việt"
                    >
                      <Globe className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                      <span>Đọc bản gốc tiếng Việt</span>
                    </button>
                  )}
                </div>

                <h1
                  className="font-display font-medium leading-[1.18] tracking-tight text-[var(--text-main)]"
                  style={{ fontSize: 'clamp(1.9rem, 1.35rem + 1.8vw, 3.1rem)' }}
                  dangerouslySetInnerHTML={{ __html: displayTitle }}
                />

                {displayExcerpt && (
                  <p className="text-base sm:text-lg text-[var(--text-muted)] font-serif italic leading-relaxed pt-1">
                    {displayExcerpt.replace(/<[^>]+>/g, '')}
                  </p>
                )}

                <MetaDataRow article={article} locale={currentLang} />
              </header>
              
              {/* Core Content Container - Always marked with .article-content for TOC scanning */}
              <div className="article-content relative z-10">
                <VisualArticleRenderer contentHtml={displayContent} />
              </div>
              
              {/* Tags */}
              {(article as any).tags && (article as any).tags.length > 0 && (
                <div className="pt-8 border-t border-slate-200/50 dark:border-white/10 flex flex-wrap gap-2 relative z-10">
                  {(article as any).tags.map((tag: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-white/40 dark:bg-slate-800/40 border border-white/20 rounded-lg text-xs font-semibold text-[var(--text-main)] shadow-sm">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </article>

            {/* Inline Share Card — accessible on every viewport without overlapping reading content */}
            <ArticleInlineShare
              url={activeArticleUrl}
              title={cleanTitle}
              quote={sacredScripture.quote}
              quoteSource={sacredScripture.source}
              category={article.category || (isEn ? 'Sacred Theology' : 'Thần Học & Thánh Kinh')}
              author={
                authorProfile.christian_name
                  ? `${authorProfile.christian_name} ${authorProfile.full_name}`
                  : authorProfile.full_name || article.author_name || article.author || 'Ban Học Vụ VERIDU'
              }
              imageUrl={coverImage || defaultImage}
              availableImages={extractedImages}
            />

            {/* Dedicated Scholarly Explorer Section: Geo & Timeline (Placed cleanly outside <article>) */}
            {(effectiveLocations.length > 0 || effectiveTimelineEvents.length > 0) && (
              <div id="geo-timeline-section" className="relative z-10 scroll-mt-24">
                <ArticleGeoTimelineWidget 
                  locations={effectiveLocations} 
                  timelineEvents={effectiveTimelineEvents} 
                  articleTitle={cleanTitle} 
                  articleSlug={article.slug}
                />
              </div>
            )}

            {/* 1. About the Author */}
            <ArticleAuthorCard 
              author={authorProfile} 
              publishedDate={article.published_at || article.created_at} 
              locale={currentLang}
            />

            {/* 2. Multi-dimensional Related Content */}
            <ArticleRelatedContent 
              items={relatedItems} 
            />

            {/* 3. Academic Citation & Copyright License */}
            <ArticleCitationAndLicense 
              title={cleanTitle} 
              authorName={authorProfile.christian_name ? `${authorProfile.christian_name} ${authorProfile.full_name}` : (authorProfile.full_name || article.author_name || article.author || 'VERIDU')} 
              publishedDate={article.created_at} 
              url={activeArticleUrl} 
              locale={currentLang}
            />
          </main>

          {/* Sticky Table of Contents Sidebar */}
          <aside className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-36 self-start">
            <TableOfContents locale={currentLang} contentKey={currentLang} />
          </aside>
        </div>
      </div>

      {/* Share Buttons Floating Overlay */}
      <ShareButtons 
        url={activeArticleUrl} 
        title={cleanTitle} 
        quote={sacredScripture.quote}
        quoteSource={sacredScripture.source}
        category={article.category || (isEn ? 'Sacred Theology' : 'Thần Học & Thánh Kinh')}
        author={authorProfile.christian_name ? `${authorProfile.christian_name} ${authorProfile.full_name}` : (article.author_name || article.author || 'Ban Học Vụ VERIDU')}
        imageUrl={coverImage || defaultImage}
        availableImages={extractedImages}
      />
      <AdminEditFloatingButton articleId={article.id} />
    </div>
  );
}
