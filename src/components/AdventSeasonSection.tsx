'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ADVENT_WEEKS,
  AdventShowcaseItem,
  getCurrentAdventWeekIndex,
} from '@/config/liturgicalSeasonConfig';
import {
  VeriduCandleIcon,
  VeriduCrownIcon,
  VeriduLyreIcon,
  VeriduMangerIcon,
  VeriduScriptureIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';

interface AdventSeasonSectionProps {
  items: AdventShowcaseItem[];
  initialWeekIndex?: number;
}

export default function AdventSeasonSection({
  items,
  initialWeekIndex,
}: AdventSeasonSectionProps) {
  const defaultWeek =
    typeof initialWeekIndex === 'number' && initialWeekIndex >= 0 && initialWeekIndex <= 3
      ? initialWeekIndex
      : getCurrentAdventWeekIndex();

  const [currentLiturgicalWeek, setCurrentLiturgicalWeek] = useState<number>(defaultWeek);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(defaultWeek);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const liveWeek = getCurrentAdventWeekIndex();
    setCurrentLiturgicalWeek(liveWeek);
    setSelectedWeekIndex(liveWeek);
  }, []);

  const activeWeek = ADVENT_WEEKS[selectedWeekIndex] || ADVENT_WEEKS[0];
  const isViewingCurrentWeek = selectedWeekIndex === currentLiturgicalWeek;

  const scrollSlider = (direction: 'left' | 'right') => {
    if (!sliderRef.current) return;
    const offset = direction === 'left' ? -360 : 360;
    sliderRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const formatShortDate = (iso?: string | null) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    } catch {
      return '';
    }
  };

  return (
    <section
      aria-label="Chuyên mục Mùa Vọng VERIDU"
      className="relative w-full overflow-hidden border-y border-[#D6B26E]/25 bg-[#12100D] text-[#F4EFE6]"
    >
      {/* Subtle warm vigil glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 14% 22%, rgba(214, 178, 110, 0.16), transparent 44%), radial-gradient(circle at 86% 74%, rgba(124, 58, 237, 0.11), transparent 46%), radial-gradient(circle at 52% 0%, rgba(214, 178, 110, 0.08), transparent 38%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* ── LEFT COLUMN (4 cols): MINIMALIST SACRED AXIS & AUTO-LIT 4 ADVENT CANDLES ── */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#D6B26E]/28 bg-gradient-to-b from-[#1B1713] via-[#16130F] to-[#110E0B] p-6 shadow-2xl sm:p-8 lg:col-span-4">
            <div
              className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#D6B26E]/12"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col items-center space-y-4 text-center">
              <span className="font-cinzel text-[10.5px] tracking-[0.26em] text-[#E2C383] uppercase">
                TEMPUS ADVENTUS · MÙA VỌNG
              </span>

              <div className="flex flex-col items-center py-2 text-[#D6B26E]" aria-hidden="true">
                <span className="mb-2 h-1.5 w-1.5 rounded-full bg-[#D6B26E]/80" />
                <VeriduStarIcon className="h-10 w-10 drop-shadow-[0_0_16px_rgba(214,178,110,0.45)]" />
                <span className="my-2 h-6 w-px bg-gradient-to-b from-[#D6B26E]/80 to-[#D6B26E]/25" />
                <VeriduCrownIcon className="h-7 w-7" />
                <span className="my-2 h-6 w-px bg-gradient-to-b from-[#D6B26E]/80 to-[#D6B26E]/25" />
                <VeriduMangerIcon className="h-7 w-7" />
                <span className="mt-2 h-5 w-px bg-gradient-to-b from-[#D6B26E]/75 to-transparent" />
              </div>

              <div className="space-y-1">
                <h2 className="font-cinzel text-xl font-medium tracking-[0.12em] text-[#FAF8F3] sm:text-2xl">
                  Veni, Domine Jesu
                </h2>
                <p className="font-cormorant text-sm italic tracking-[0.14em] text-[#D6B26E] sm:text-[15px]">
                  Hãy đến, lạy Chúa Giêsu
                </p>
              </div>
            </div>

            {/* Interactive 4 Advent Candles */}
            <div className="relative z-10 mt-7 space-y-4 border-t border-[#D6B26E]/18 pt-6">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.14em] text-[#A89F91]">
                  Vòng Nến Phụng Vụ
                </span>
                {isViewingCurrentWeek ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B26E]/45 bg-[#D6B26E]/18 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FAF8F3]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E2C383]" />
                    Tuần {ADVENT_WEEKS[currentLiturgicalWeek]?.roman} Hiện Tại
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedWeekIndex(currentLiturgicalWeek)}
                    className="cursor-pointer text-[10.5px] font-medium uppercase tracking-wider text-[#D6B26E] hover:underline"
                  >
                    Về Tuần {ADVENT_WEEKS[currentLiturgicalWeek]?.roman}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {ADVENT_WEEKS.map((w, idx) => {
                  const isLit = idx <= selectedWeekIndex;
                  const isSelected = idx === selectedWeekIndex;
                  const isCurrent = idx === currentLiturgicalWeek;
                  const isRose = w.candleColor === 'rose';

                  return (
                    <button
                      key={w.week}
                      type="button"
                      onClick={() => setSelectedWeekIndex(idx)}
                      className={`group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-1.5 py-2.5 transition-all ${
                        isSelected
                          ? isRose
                            ? 'border-rose-400/65 bg-rose-500/18 text-rose-200 shadow-[0_0_20px_rgba(244,114,182,0.2)]'
                            : 'border-[#E2C383]/70 bg-[#D6B26E]/20 text-[#FAF8F3] shadow-[0_0_20px_rgba(214,178,110,0.2)]'
                          : isLit
                            ? isRose
                              ? 'border-rose-400/35 bg-rose-500/10 text-rose-200/90 hover:border-rose-400/55'
                              : 'border-[#D6B26E]/35 bg-[#D6B26E]/10 text-[#E2C383] hover:border-[#D6B26E]/55'
                            : 'border-white/10 bg-white/[0.02] text-[#A89F91] hover:border-[#D6B26E]/40 hover:text-[#F4EFE6]'
                      }`}
                      aria-pressed={isSelected}
                      title={`${w.label}: ${w.theme}`}
                    >
                      {isCurrent && (
                        <span
                          className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#E2C383] ring-2 ring-[#16130F]"
                          title="Tuần Phụng Vụ hiện tại"
                        />
                      )}
                      <div className="relative flex items-center justify-center">
                        {isLit && (
                          <span
                            className={`pointer-events-none absolute -top-1.5 h-5 w-5 rounded-full blur-md ${
                              isRose ? 'bg-rose-400/45' : 'bg-[#D6B26E]/45'
                            }`}
                          />
                        )}
                        <VeriduCandleIcon
                          lit={isLit}
                          className={`relative h-6 w-6 transition-transform duration-300 group-hover:scale-105 ${
                            isLit
                              ? isRose
                                ? 'text-rose-300'
                                : 'text-[#E2C383]'
                              : 'text-stone-500'
                          }`}
                          flameClassName={isLit ? 'text-amber-200' : undefined}
                        />
                      </div>
                      <span className="font-cinzel text-[10px] font-medium uppercase tracking-wider">
                        Tuần {w.roman}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Week Liturgical Meaning Box */}
              <div className="space-y-2 rounded-2xl border border-[#D6B26E]/22 bg-[#12100D]/80 p-4 text-left">
                <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em]">
                  <span
                    className={
                      activeWeek.candleColor === 'rose'
                        ? 'font-cinzel font-semibold text-rose-300'
                        : 'font-cinzel font-semibold text-[#E2C383]'
                    }
                  >
                    {activeWeek.latinTag}
                  </span>
                  <span className="truncate text-[#A89F91]">{activeWeek.candleLabel}</span>
                </div>
                <div className="font-display text-base font-semibold text-[#FAF8F3]">
                  {activeWeek.label}: {activeWeek.theme}
                </div>
                <p className="font-serif text-xs leading-relaxed text-[#C9C1B4]">
                  {activeWeek.summary}
                </p>
                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2 text-xs">
                  <span className="line-clamp-1 font-serif italic text-[#E8D9B8]">
                    {activeWeek.scriptureQuote}
                  </span>
                  <Link
                    href={activeWeek.scriptureHref}
                    prefetch={false}
                    className="shrink-0 font-mono text-[11px] text-[#D6B26E] hover:underline"
                  >
                    {activeWeek.scriptureRef} →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (8 cols): ADVENT CONTENT SLIDER ── */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#D6B26E]/18 pb-5 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 font-cormorant text-xs font-semibold uppercase tracking-[0.22em] text-[#E2C383]">
                  <VeriduStarIcon className="h-4 w-4 text-[#D6B26E]" />
                  <span>Hành Trình Mùa Vọng Cùng VERIDU</span>
                </span>
                <h2
                  className="font-display font-medium leading-tight text-[#FAF8F3]"
                  style={{ fontSize: 'clamp(1.75rem, 1.25rem + 1.4vw, 2.65rem)' }}
                >
                  Suy Niệm, Kinh Thánh{' '}
                  <em className="font-normal italic text-[#D6B26E]">&amp; Thánh Nhạc</em>
                </h2>
                <p className="max-w-3xl font-serif text-sm italic leading-relaxed text-[#C9C1B4]">
                  Các khảo luận Kinh Thánh về mầu nhiệm Nhập Thể, ý nghĩa phụng vụ 4 tuần Mùa Vọng
                  và bản Đáp Ca – sheet nhạc PDF đồng hành cùng cộng đoàn.
                </p>
              </div>

              {items.length > 1 && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollSlider('left')}
                    aria-label="Xem mục Mùa Vọng trước"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D6B26E]/35 bg-white/[0.04] text-[#FAF8F3] transition-colors hover:border-[#D6B26E] hover:bg-[#D6B26E] hover:text-[#12100C]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSlider('right')}
                    aria-label="Xem mục Mùa Vọng tiếp theo"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D6B26E]/35 bg-white/[0.04] text-[#FAF8F3] transition-colors hover:border-[#D6B26E] hover:bg-[#D6B26E] hover:text-[#12100C]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div
              ref={sliderRef}
              className="scrollbar-hide flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
            >
              {items.map((item, idx) => {
                const hasValidThumb = Boolean(item.thumbnailUrl) && !failedImages[item.id];
                const dateLabel = formatShortDate(item.publishedAt);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    prefetch={false}
                    className="group flex w-[295px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] border border-[#D6B26E]/22 bg-[#181511]/95 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#D6B26E]/55 sm:w-[340px]"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#100E0B]">
                        {hasValidThumb && item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            loading="lazy"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <VeriduPlaceholder
                            variant={item.kind === 'music' ? 'music' : 'advent'}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100D]/85 via-transparent to-black/15"
                          aria-hidden="true"
                        />

                        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B26E]/40 bg-[#12100D]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E2C383] backdrop-blur-md">
                            {item.kind === 'music' ? (
                              <VeriduLyreIcon className="h-3 w-3" />
                            ) : (
                              <VeriduScriptureIcon className="h-3 w-3" />
                            )}
                            <span>{item.badge}</span>
                          </span>

                          {idx === 0 && (
                            <span className="rounded-full bg-[#D6B26E] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#12100C]">
                              Mới nhất
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 p-5">
                        {dateLabel && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#A89F91]">
                            <Calendar className="h-3 w-3 text-[#D6B26E]" />
                            <span>{dateLabel}</span>
                          </div>
                        )}
                        <h3 className="line-clamp-2 font-display text-[17px] font-medium leading-snug text-[#FAF8F3] transition-colors group-hover:text-[#E2C383]">
                          {item.title}
                        </h3>
                        <p className="line-clamp-3 font-serif text-xs leading-relaxed text-[#A89F91]">
                          {item.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/8 px-5 pb-4 pt-3 text-xs">
                      <span className="truncate text-[11px] text-[#A89F91]">
                        {item.meta || (item.kind === 'music' ? 'YouTube & Sheet PDF' : 'Bài viết VERIDU')}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#E2C383] transition-transform group-hover:translate-x-1">
                        <span>{item.kind === 'music' ? 'Nghe & Tải' : 'Đọc ngay'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D6B26E]/18 pt-3">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/thu-vien"
                  prefetch={false}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#D6B26E] px-5 py-2.5 font-display text-sm font-semibold text-[#12100C] transition-colors hover:bg-[#E2C383]"
                >
                  <VeriduScriptureIcon className="h-4 w-4" />
                  <span>Thư Viện Mùa Vọng</span>
                </Link>
                <Link
                  href="/thanh-nhac"
                  prefetch={false}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D6B26E]/40 bg-white/[0.03] px-5 py-2.5 font-display text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#D6B26E] hover:bg-[#D6B26E]/12"
                >
                  <VeriduLyreIcon className="h-4 w-4 text-[#D6B26E]" />
                  <span>Đáp Ca &amp; Thánh Nhạc</span>
                </Link>
              </div>

              <span className="hidden font-serif text-xs italic text-[#A89F91] sm:inline">
                Tự động thắp nến theo tuần phụng vụ
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
