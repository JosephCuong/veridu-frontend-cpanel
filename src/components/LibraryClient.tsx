'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Search,
  Filter,
  BookOpen,
  BookMarked,
  FileDown,
  X,
  Calendar,
  ChevronRight,
  Headphones,
  Video,
} from 'lucide-react';
import { formatImageUrl } from '@/lib/htmlProcessor';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';
import { useTranslation } from '@/context/LanguageContext';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialArchiveToolbar from '@/components/editorial/EditorialArchiveToolbar';
import EditorialCard from '@/components/editorial/EditorialCard';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
import {
  VeriduCrossIcon,
  VeriduScriptureIcon,
  VeriduScrollIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';

interface LibraryClientProps {
  initialArticles: any[];
}

function getArticleTitle(article: any, locale: string): string {
  if (locale === 'en' && article.title_en) return article.title_en;
  return typeof article.title === 'string'
    ? article.title
    : article.title?.rendered || 'Bài viết VERIDU';
}

function getArticleExcerpt(article: any, locale: string): string {
  if (locale === 'en' && article.excerpt_en) return article.excerpt_en;
  return article.excerpt || '';
}

function formatDateVi(postDate: string | undefined): string {
  if (!postDate) return '';
  try {
    const d = new Date(postDate);
    if (!isNaN(d.getTime())) {
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
        2,
        '0'
      )}/${d.getFullYear()}`;
    }
  } catch {
    // ignore invalid date
  }
  return '';
}

export default function LibraryClient({ initialArticles }: LibraryClientProps) {
  const { t, locale } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {};
    initialArticles.forEach((article) => {
      if (article.category) {
        counts[article.category] = (counts[article.category] || 0) + 1;
      }
    });
    return counts;
  }, [initialArticles]);

  const categories = useMemo(() => Object.keys(categoryStats), [categoryStats]);

  const filteredArticles = useMemo(() => {
    return initialArticles
      .filter((article) => {
        const title = getArticleTitle(article, locale);
        const excerpt = getArticleExcerpt(article, locale);
        const q = searchQuery.toLowerCase();

        const matchesSearch =
          title.toLowerCase().includes(q) || excerpt.toLowerCase().includes(q);
        const matchesCat = activeCategory === 'all' || article.category === activeCategory;
        return matchesSearch && matchesCat;
      })
      .sort((a, b) => {
        const dateA = new Date(a.created_at || a.date || 0).getTime();
        const dateB = new Date(b.created_at || b.date || 0).getTime();
        return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
      });
  }, [initialArticles, searchQuery, activeCategory, sortBy, locale]);

  const isFiltering = searchQuery.trim() !== '' || activeCategory !== 'all';

  const leadArticle = !isFiltering && filteredArticles.length > 0 ? filteredArticles[0] : null;
  const gridArticles = leadArticle ? filteredArticles.slice(1) : filteredArticles;

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
  };

  const heroTitle =
    locale === 'en'
      ? 'Library of Treatises'
      : locale === 'la'
        ? 'Bibliotheca Scripturarum'
        : 'Thư Viện';
  const heroAccent =
    locale === 'en'
      ? '& Sacred Theology'
      : locale === 'la'
        ? '& Theologia Sacra'
        : 'Tri Thức Công Giáo';
  const heroSubtitle =
    locale === 'en'
      ? 'A curated collection of biblical studies, patristics, liturgical jurisprudence, and interactive theological analyses.'
      : locale === 'la'
        ? 'Syntaxis investigationum theologiae sacrae, iuris canonici liturgici et scriptorum patristicorum.'
        : 'Tổng hợp các bài khảo cứu Thần học, Giáo luật Phụng vụ, Linh đạo sống đức tin và các bài viết giáo lý tương tác trực quan.';

  return (
    <div className="w-full pb-24">
      {/* ── 1. BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.library}
        artworkAlt="Phòng đọc và vòm đá tu viện Công giáo ngập ánh sáng ban mai"
        align="left"
        showWave
        breadcrumb={[
          { label: locale === 'en' ? 'Home' : 'Trang Chủ', href: '/' },
          { label: locale === 'en' ? 'Library' : 'Thư Viện' },
        ]}
        eyebrow="VERITAS · ARCHIVUM THEOLOGICUM"
        title={heroTitle}
        accentWord={heroAccent}
        subtitle={heroSubtitle}
        stats={[
          {
            icon: <VeriduScriptureIcon className="h-3.5 w-3.5" />,
            value: initialArticles.length,
            label:
              locale === 'en'
                ? 'Selected Treatises'
                : locale === 'la'
                  ? 'Articuli Selecti'
                  : 'Bài viết tuyển chọn',
          },
        ]}
        actions={
          <>
            <Link
              href="/thu-vien/sach"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-4 py-2 font-sans text-xs font-medium text-[var(--text-main)] backdrop-blur-sm transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
            >
              <BookMarked className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span>{t('nav.sub_books')}</span>
            </Link>
            <Link
              href="/thu-vien/tai-lieu"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-4 py-2 font-sans text-xs font-medium text-[var(--text-main)] backdrop-blur-sm transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
            >
              <FileDown className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span>{t('nav.sub_docs')}</span>
            </Link>
          </>
        }
      />

      {/* ── 2. TWO-COLUMN MAIN WORKSPACE ── */}
      <main className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN: ARTICLE FEED (8/9 COLS) */}
          <div className="space-y-6 lg:col-span-8 xl:col-span-9">
            <EditorialArchiveToolbar
              resultCount={filteredArticles.length}
              resultLabel={
                locale === 'en' ? 'treatises' : locale === 'la' ? 'articuli' : 'bài viết'
              }
              hasActiveFilters={isFiltering}
              onReset={handleResetFilters}
              resetLabel={
                locale === 'en' ? 'Clear Filters' : locale === 'la' ? 'Purgare' : 'Xóa bộ lọc'
              }
              rightSlot={
                <div className="flex items-center gap-2">
                  <span>
                    {locale === 'en' ? 'Sort:' : locale === 'la' ? 'Ordo:' : 'Sắp xếp:'}
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
                    className="cursor-pointer rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-3.5 py-1.5 font-sans text-xs font-medium text-[var(--text-main)] focus:border-[var(--accent-gold)] focus:outline-none"
                  >
                    <option value="newest">
                      {locale === 'en' ? 'Newest' : locale === 'la' ? 'Novissimi' : 'Mới Nhất'}
                    </option>
                    <option value="oldest">
                      {locale === 'en'
                        ? 'Oldest'
                        : locale === 'la'
                          ? 'Vetustissimi'
                          : 'Cũ Nhất'}
                    </option>
                  </select>
                </div>
              }
            />

            {/* Featured Lead Article Card */}
            {leadArticle && (() => {
              const leadTitle = getArticleTitle(leadArticle, locale);
              const leadExcerpt = getArticleExcerpt(leadArticle, locale);
              const leadImg = formatImageUrl(leadArticle.thumbnail || leadArticle.featured_image);
              const leadDate = formatDateVi(leadArticle.created_at || leadArticle.date);
              const hasLeadEn = Boolean(
                leadArticle.content_en && leadArticle.content_en.trim().length > 0
              );

              return (
                <EditorialCard
                  orientation="horizontal"
                  media={
                    <Link
                      href={`/${leadArticle.slug}`}
                      prefetch={false}
                      className="relative block aspect-[16/10] h-full w-full overflow-hidden bg-[var(--bg-surface)] md:aspect-auto md:min-h-[300px]"
                    >
                      {leadImg ? (
                        <Image
                          src={leadImg}
                          alt={leadTitle.replace(/<[^>]+>/g, '')}
                          fill
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 55vw"
                          unoptimized={
                            leadImg.includes('googleusercontent.com') ||
                            leadImg.includes('drive.google.com')
                          }
                        />
                      ) : (
                        <VeriduPlaceholder
                          categoryHint={`${leadArticle.category || ''} ${leadTitle}`}
                          alt={leadTitle.replace(/<[^>]+>/g, '')}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      )}
                    </Link>
                  }
                  badge={
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold-text)]">
                        {locale === 'en' ? 'Featured' : 'Tiêu Điểm'}
                      </span>
                      {leadArticle.category && (
                        <span className="rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-3 py-1 font-sans text-[10px] font-medium text-[var(--text-muted)]">
                          {leadArticle.category}
                        </span>
                      )}
                      {hasLeadEn && (
                        <span className="rounded-full border border-[var(--accent-gold)]/30 bg-[var(--bg-main)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-main)]">
                          EN
                        </span>
                      )}
                    </div>
                  }
                  meta={
                    leadDate ? (
                      <span className="inline-flex items-center gap-1.5 font-serif text-xs text-[var(--text-muted)]">
                        <Calendar className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                        {leadDate}
                      </span>
                    ) : undefined
                  }
                  title={
                    <h2 className="font-display text-2xl font-medium leading-snug text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)] sm:text-3xl">
                      <Link href={`/${leadArticle.slug}`} prefetch={false}>
                        <span dangerouslySetInnerHTML={{ __html: leadTitle }} />
                      </Link>
                    </h2>
                  }
                  excerpt={
                    leadExcerpt ? (
                      <div
                        className="font-serif text-sm leading-relaxed text-[var(--text-muted)] line-clamp-3 sm:text-[15px]"
                        dangerouslySetInnerHTML={{ __html: leadExcerpt }}
                      />
                    ) : undefined
                  }
                  footer={
                    <Link
                      href={`/${leadArticle.slug}`}
                      prefetch={false}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-2.5 font-sans text-xs font-medium tracking-wide text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
                    >
                      <span>{t('common.read_more')}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  }
                />
              );
            })()}

            {/* Articles Grid */}
            {gridArticles.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {gridArticles.map((article: any) => {
                  const titleText = getArticleTitle(article, locale);
                  const excerptText = getArticleExcerpt(article, locale);
                  const imgSrc = formatImageUrl(article.thumbnail || article.featured_image);
                  const formattedDate = formatDateVi(article.created_at || article.date);
                  const hasManualEnglish = Boolean(
                    article.content_en && article.content_en.trim().length > 0
                  );
                  const hasAudio = Boolean(
                    article.audio_url ||
                      article.contentHtml?.includes('<audio') ||
                      article.interactiveHtml?.includes('<audio')
                  );
                  const hasVideo = Boolean(
                    article.video_url ||
                      article.contentHtml?.includes('veridu-embed-video') ||
                      article.interactiveHtml?.includes('veridu-embed-video')
                  );

                  return (
                    <EditorialCard
                      key={article.id || article.slug}
                      media={
                        <Link
                          href={`/${article.slug}`}
                          prefetch={false}
                          className="relative block aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface)]"
                        >
                          {imgSrc ? (
                            <Image
                              src={imgSrc}
                              alt={titleText.replace(/<[^>]+>/g, '')}
                              fill
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                              unoptimized={
                                imgSrc.includes('googleusercontent.com') ||
                                imgSrc.includes('drive.google.com')
                              }
                            />
                          ) : (
                            <VeriduPlaceholder
                              categoryHint={`${article.category || ''} ${titleText}`}
                              alt={titleText.replace(/<[^>]+>/g, '')}
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          )}

                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
                            aria-hidden="true"
                          />

                          {/* Category & EN Pill (NO emoji) */}
                          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
                            {article.category && (
                              <span className="inline-flex items-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--bg-card)]/92 px-2.5 py-0.5 font-sans text-[10px] font-semibold tracking-wide text-[var(--accent-gold-text)] backdrop-blur-md">
                                {article.category}
                              </span>
                            )}
                            {hasManualEnglish && (
                              <span className="inline-flex items-center rounded-full border border-white/25 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-stone-100 backdrop-blur-md">
                                EN
                              </span>
                            )}
                          </div>

                          {/* Media Badges */}
                          {(hasAudio || hasVideo) && (
                            <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5">
                              {hasAudio && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2 py-0.5 font-sans text-[10px] font-medium text-[#E5C98B] backdrop-blur-md">
                                  <Headphones className="h-3 w-3" />
                                  <span>Podcast</span>
                                </span>
                              )}
                              {hasVideo && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2 py-0.5 font-sans text-[10px] font-medium text-rose-200 backdrop-blur-md">
                                  <Video className="h-3 w-3" />
                                  <span>Video</span>
                                </span>
                              )}
                            </div>
                          )}
                        </Link>
                      }
                      meta={
                        formattedDate ? (
                          <div className="flex items-center gap-1.5 font-serif text-[11px] text-[var(--text-muted)]">
                            <Calendar className="h-3 w-3 text-[var(--accent-gold)]" />
                            <span>{formattedDate}</span>
                          </div>
                        ) : undefined
                      }
                      title={
                        <Link href={`/${article.slug}`} prefetch={false} className="block">
                          <h3
                            className="font-display text-lg font-medium leading-snug text-[var(--text-main)] transition-colors line-clamp-2 group-hover:text-[var(--accent-gold-text)] sm:text-[19px]"
                            dangerouslySetInnerHTML={{ __html: titleText }}
                          />
                        </Link>
                      }
                      excerpt={
                        excerptText ? (
                          <div
                            className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-3"
                            dangerouslySetInnerHTML={{ __html: excerptText }}
                          />
                        ) : undefined
                      }
                      footer={
                        <Link
                          href={`/${article.slug}`}
                          prefetch={false}
                          className="flex w-full items-center justify-between rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-4 py-2 font-sans text-xs font-medium text-[var(--text-main)] transition-all hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)]"
                        >
                          <span>{t('common.read_more')}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      }
                    />
                  );
                })}
              </div>
            ) : !leadArticle ? (
              <div className="space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] px-8 py-16 text-center">
                <BookOpen className="mx-auto h-10 w-10 text-[var(--accent-gold)] opacity-55" />
                <h3 className="font-display text-xl font-medium text-[var(--text-main)]">
                  {locale === 'en'
                    ? 'No studies found'
                    : locale === 'la'
                      ? 'Nullus articulus inventus est'
                      : 'Không tìm thấy bài viết phù hợp'}
                </h3>
                <p className="mx-auto max-w-sm font-serif text-xs text-[var(--text-muted)]">
                  {locale === 'en'
                    ? 'Try adjusting your search keywords or resetting filters.'
                    : 'Thử tìm với từ khóa khác hoặc xóa bộ lọc để xem toàn bộ danh mục.'}
                </p>
                {isFiltering && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="cursor-pointer rounded-full bg-[var(--cta-primary-bg)] px-5 py-2 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
                  >
                    {locale === 'en' ? 'Clear Filters' : 'Xóa bộ lọc'}
                  </button>
                )}
              </div>
            ) : null}
          </div>

          {/* RIGHT COLUMN: STICKY SIDEBAR */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3">
            {/* Search Box */}
            <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)]">
              <label className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                <Search className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                <span>{t('common.search')}</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder={t('common.search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] py-2.5 pl-10 pr-9 font-sans text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition-colors focus:border-[var(--accent-gold)]"
                />
                <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa từ khóa"
                    className="absolute right-3 top-2.5 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Categories Filter */}
            <div className="space-y-3.5 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)]">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                  <Filter className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  <span>
                    {locale === 'en'
                      ? 'Categories'
                      : locale === 'la'
                        ? 'Classes'
                        : 'Chuyên Mục'}
                  </span>
                </h3>
                {activeCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className="cursor-pointer font-sans text-[11px] font-medium text-[var(--accent-gold-text)] hover:underline"
                  >
                    {locale === 'en' ? 'Reset' : 'Mặc định'}
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-full px-3.5 py-2 font-serif text-xs transition-all ${
                    activeCategory === 'all'
                      ? 'border border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)] font-semibold text-[var(--text-main)]'
                      : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span>
                    {locale === 'en'
                      ? 'All Categories'
                      : locale === 'la'
                        ? 'Omnia'
                        : 'Tất Cả Chuyên Mục'}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      activeCategory === 'all'
                        ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                        : 'border border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)]'
                    }`}
                  >
                    {initialArticles.length}
                  </span>
                </button>

                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-full px-3.5 py-2 font-serif text-xs transition-all ${
                      activeCategory === cat
                        ? 'border border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)] font-semibold text-[var(--text-main)]'
                        : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <span className="truncate pr-2">{cat}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        activeCategory === cat
                          ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                          : 'border border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)]'
                      }`}
                    >
                      {categoryStats[cat] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Extended Repository Shortcuts */}
            <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)]">
              <h3 className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                <VeriduCrossIcon className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                <span>{locale === 'en' ? 'Extended Repository' : 'Kho Tàng Mở Rộng'}</span>
              </h3>

              <div className="space-y-2 pt-1">
                <Link
                  href="/thu-vien/sach"
                  prefetch={false}
                  className="group flex items-center justify-between rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-3 font-display text-sm font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/55 hover:text-[var(--accent-gold-text)]"
                >
                  <div className="flex items-center gap-2.5">
                    <BookMarked className="h-4 w-4 text-[var(--accent-gold)]" />
                    <span>{t('nav.sub_books')}</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-gold)]" />
                </Link>

                <Link
                  href="/thu-vien/tai-lieu"
                  prefetch={false}
                  className="group flex items-center justify-between rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-3 font-display text-sm font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/55 hover:text-[var(--accent-gold-text)]"
                >
                  <div className="flex items-center gap-2.5">
                    <VeriduScrollIcon className="h-4 w-4 text-[var(--accent-gold)]" />
                    <span>{t('nav.sub_docs')}</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-gold)]" />
                </Link>

                <Link
                  href="/sach-tranh"
                  prefetch={false}
                  className="group flex items-center justify-between rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-3 font-display text-sm font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/55 hover:text-[var(--accent-gold-text)]"
                >
                  <div className="flex items-center gap-2.5">
                    <VeriduStarIcon className="h-4 w-4 text-[var(--accent-gold)]" />
                    <span>{t('nav.storybooks')}</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-gold)]" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
