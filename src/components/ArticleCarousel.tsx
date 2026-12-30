'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Calendar, ArrowRight } from 'lucide-react';
import { Article } from '@/lib/api';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';

interface ArticleCarouselProps {
  articles: Article[];
}

function formatDateVn(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const vn = new Date(d.getTime() + 7 * 3600_000);
  return `${String(vn.getUTCDate()).padStart(2, '0')}/${String(vn.getUTCMonth() + 1).padStart(2, '0')}/${vn.getUTCFullYear()}`;
}

export default function ArticleCarousel({ articles }: ArticleCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -340, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 340, behavior: 'smooth' });
    }
  };

  if (!articles || articles.length === 0) return null;

  return (
    <div className="group relative">
      {/* Circular Editorial Navigation Controls */}
      <button
        type="button"
        onClick={scrollLeft}
        aria-label="Cuộn sang trái"
        className="absolute left-0 top-1/2 z-10 -ml-4 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/95 text-[var(--text-main)] shadow-md opacity-0 backdrop-blur-md transition-all duration-200 hover:border-[var(--accent-gold)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)] group-hover:opacity-100 md:flex"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={scrollRight}
        aria-label="Cuộn sang phải"
        className="absolute right-0 top-1/2 z-10 -mr-4 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/95 text-[var(--text-main)] shadow-md opacity-0 backdrop-blur-md transition-all duration-200 hover:border-[var(--accent-gold)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)] group-hover:opacity-100 md:flex"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Snap Carousel Track */}
      <div
        ref={scrollContainerRef}
        className="scrollbar-hide flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 sm:gap-6"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {articles.map((article) => {
          const imgSrc = article.thumbnail || article.featured_image;
          const hasImage = imgSrc && !imageErrors[String(article.id)];

          const formattedDate = formatDateVn(article.created_at);

          const titleText =
            typeof article.title === 'string'
              ? article.title.replace(/<[^>]*>/g, '')
              : 'Bài viết VERIDU';

          const excerptText = article.excerpt
            ? article.excerpt.replace(/<[^>]*>/g, '')
            : '';

          return (
            <article
              key={article.id}
              className="veridu-card-container group/card flex w-[285px] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_6px_22px_-14px_rgba(35,31,27,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-gold)]/55 hover:shadow-[0_16px_34px_-16px_rgba(35,31,27,0.2)] sm:w-[328px]"
            >
              {/* Card Media Header */}
              <Link
                href={`/${article.slug}`}
                prefetch={false}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface)]"
              >
                {hasImage ? (
                  <Image
                    src={imgSrc}
                    alt={titleText}
                    fill
                    loading="lazy"
                    onError={() =>
                      setImageErrors((prev) => ({ ...prev, [String(article.id)]: true }))
                    }
                    className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                    sizes="(max-width: 640px) 285px, 328px"
                  />
                ) : (
                  <VeriduPlaceholder
                    categoryHint={`${article.category || ''} ${titleText}`}
                    alt={titleText}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                  />
                )}

                {article.category && (
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-[var(--border-card)]/70 bg-[var(--bg-card)]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold-text)] shadow-sm backdrop-blur-md">
                    {article.category}
                  </span>
                )}
              </Link>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between space-y-4 p-5 sm:p-6">
                <div className="space-y-2.5">
                  {formattedDate && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <Calendar className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                      <span>{formattedDate}</span>
                    </div>
                  )}

                  <h3 className="line-clamp-2 font-display text-[17px] font-medium leading-snug text-[var(--text-main)] transition-colors group-hover/card:text-[var(--accent-gold-text)]">
                    <Link href={`/${article.slug}`} prefetch={false}>
                      {titleText}
                    </Link>
                  </h3>

                  {excerptText && (
                    <p className="line-clamp-3 font-serif text-xs leading-relaxed text-[var(--text-muted)] sm:text-[13px]">
                      {excerptText}
                    </p>
                  )}
                </div>

                <div className="border-t border-[var(--border-card)]/80 pt-3.5">
                  <Link
                    href={`/${article.slug}`}
                    prefetch={false}
                    className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[var(--text-main)] transition-colors hover:text-[var(--accent-gold-text)]"
                  >
                    <span>Đọc bài viết</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-gold)] transition-transform duration-200 group-hover/card:translate-x-1" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
