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

  // Always auto-sync active Advent candle week on client mount (Vietnam UTC+7)
  useEffect(() => {
    const liveWeek = getCurrentAdventWeekIndex();
    setCurrentLiturgicalWeek(liveWeek);
    setSelectedWeekIndex(liveWeek);
  }, []);

  const activeWeek = ADVENT_WEEKS[selectedWeekIndex] || ADVENT_WEEKS[0];
  const isViewingCurrentWeek = selectedWeekIndex === currentLiturgicalWeek;

  const scrollSlider = (direction: 'left' | 'right') => {
    if (!sliderRef.current) return;
    const offset = direction === 'left' ? -375 : 375;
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
      className="relative w-full overflow-hidden bg-[#101426] text-stone-100 border-y border-[#C89238]/30"
    >
      {/* Subtle nocturnal starlight radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 14% 22%, rgba(200, 146, 56, 0.16), transparent 42%), radial-gradient(circle at 86% 74%, rgba(124, 58, 237, 0.14), transparent 46%), radial-gradient(circle at 52% 0%, rgba(216, 167, 78, 0.08), transparent 38%)',
        }}
      />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-stretch">
          {/* ── LEFT COLUMN (4 cols): MINIMALIST SACRED AXIS & AUTO-LIT 4 ADVENT CANDLES ── */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-3xl border border-[#C89238]/30 bg-gradient-to-b from-[#171C36]/95 via-[#13172C]/95 to-[#0D1020]/95 p-7 sm:p-8 xl:p-9 shadow-2xl relative overflow-hidden">
            {/* Corner liturgical hairline frame */}
            <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#C89238]/15" />

            <div className="relative z-10 flex flex-col items-center text-center space-y-5">
              <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.26em] uppercase text-[#D8A74E]/90">
                MÙA VỌNG · TEMPUS ADVENTUS
              </span>

              {/* Vertical Minimalist Sacred Symbols: Star -> Crown -> Manger */}
              <div className="flex flex-col items-center py-2 text-[#D8A74E]" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D8A74E]/80 mb-2" />
                <VeriduStarIcon className="w-10 h-10 drop-shadow-[0_0_14px_rgba(216,167,78,0.5)]" />
                <span className="w-[1px] h-7 bg-gradient-to-b from-[#D8A74E]/80 to-[#D8A74E]/35 my-2" />
                <VeriduCrownIcon className="w-8 h-8" />
                <span className="w-[1px] h-7 bg-gradient-to-b from-[#D8A74E]/80 to-[#D8A74E]/35 my-2" />
                <VeriduMangerIcon className="w-8 h-8" />
                <span className="w-[1px] h-6 bg-gradient-to-b from-[#D8A74E]/75 to-transparent mt-2" />
              </div>

              <div className="space-y-1.5">
                <h2 className="font-playfair font-bold text-2xl sm:text-3xl tracking-wide text-[#F5E6C8]">
                  Veni, Domine Jesu
                </h2>
                <p className="text-xs sm:text-sm tracking-[0.14em] uppercase text-[#D8A74E]/85">
                  Hãy đến, lạy Chúa Giêsu
                </p>
              </div>
            </div>

            {/* Interactive 4 Advent Candles (Auto-lit to current liturgical week!) */}
            <div className="relative z-10 mt-7 pt-6 border-t border-[#C89238]/20 space-y-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono uppercase tracking-wider text-stone-400">
                  Vòng Nến Phụng Vụ
                </span>
                {isViewingCurrentWeek ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C89238]/20 border border-[#D8A74E]/45 text-[#F5E6C8] font-mono text-[10px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                    Tuần {ADVENT_WEEKS[currentLiturgicalWeek]?.roman} Hiện Tại
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedWeekIndex(currentLiturgicalWeek)}
                    className="text-[10px] font-mono uppercase tracking-wider text-[#D8A74E] hover:underline cursor-pointer"
                  >
                    Về Tuần {ADVENT_WEEKS[currentLiturgicalWeek]?.roman} hiện tại ↺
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
                      className={`relative group flex flex-col items-center gap-1.5 py-2.5 px-1.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? isRose
                            ? 'bg-rose-500/18 border-rose-400/65 text-rose-200 shadow-[0_0_20px_rgba(244,114,182,0.22)]'
                            : 'bg-[#C89238]/18 border-[#D8A74E]/65 text-[#F5E6C8] shadow-[0_0_20px_rgba(216,167,78,0.22)]'
                          : isLit
                          ? isRose
                            ? 'bg-rose-500/10 border-rose-400/35 text-rose-200/90 hover:border-rose-400/55'
                            : 'bg-[#C89238]/10 border-[#D8A74E]/35 text-[#E8C98A] hover:border-[#D8A74E]/55'
                          : 'bg-white/[0.02] border-white/10 text-stone-400 hover:border-[#C89238]/40 hover:text-stone-200'
                      }`}
                      aria-pressed={isSelected}
                      title={`${w.label}: ${w.theme}`}
                    >
                      {isCurrent && (
                        <span
                          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#13172C]"
                          title="Tuần Phụng Vụ hiện tại"
                        />
                      )}
                      <div className="relative flex items-center justify-center">
                        {isLit && (
                          <span
                            className={`pointer-events-none absolute -top-1.5 w-5 h-5 rounded-full blur-md ${
                              isRose ? 'bg-rose-400/45' : 'bg-amber-400/45'
                            }`}
                          />
                        )}
                        <VeriduCandleIcon
                          lit={isLit}
                          className={`relative w-6 h-6 transition-transform duration-300 group-hover:scale-105 ${
                            isLit
                              ? isRose
                                ? 'text-rose-300'
                                : 'text-[#E3B45C]'
                              : 'text-stone-500'
                          }`}
                          flameClassName={isLit ? 'text-amber-300' : undefined}
                        />
                      </div>
                      <span className="text-[10px] font-mono font-bold tracking-wider uppercase">
                        Tuần {w.roman}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Week Liturgical Meaning Box */}
              <div className="rounded-2xl bg-[#0B0E1D]/80 border border-[#C89238]/25 p-4 space-y-2 text-left">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em]">
                  <span
                    className={
                      activeWeek.candleColor === 'rose'
                        ? 'text-rose-300 font-bold'
                        : 'text-[#D8A74E] font-bold'
                    }
                  >
                    {activeWeek.latinTag}
                  </span>
                  <span className="text-stone-400 truncate">{activeWeek.candleLabel}</span>
                </div>
                <div className="font-playfair font-bold text-base text-white">
                  {activeWeek.label}: {activeWeek.theme}
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  {activeWeek.summary}
                </p>
                <div className="pt-1.5 flex items-center justify-between gap-2 border-t border-white/10 text-xs">
                  <span className="italic text-[#E8C98A] line-clamp-1">
                    {activeWeek.scriptureQuote}
                  </span>
                  <Link
                    href={activeWeek.scriptureHref}
                    className="shrink-0 font-mono text-[11px] text-[#D8A74E] hover:underline"
                  >
                    {activeWeek.scriptureRef} →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (8 cols): EXPANDED ADVENT SLIDER FOR NEWEST ARTICLES & SACRED MUSIC ── */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-7">
            {/* Section Header + Slider Arrows */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#D8A74E]">
                  <VeriduStarIcon className="w-4 h-4" />
                  <span>Hành Trình Mùa Vọng Cùng VERIDU</span>
                </div>
                <h2 className="font-playfair font-black text-2xl sm:text-3xl lg:text-4xl text-white leading-tight">
                  Suy Niệm, Kinh Thánh &amp; Thánh Nhạc Mùa Vọng
                </h2>
                <p className="text-xs sm:text-sm lg:text-[15px] text-stone-300 leading-relaxed max-w-3xl">
                  Cập nhật mới nhất các khảo luận Kinh Thánh về mầu nhiệm Nhập Thể, ý nghĩa phụng vụ
                  4 tuần Mùa Vọng và bản Đáp Ca – sheet nhạc PDF đồng hành cùng cộng đoàn.
                </p>
              </div>

              {items.length > 1 && (
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollSlider('left')}
                    aria-label="Xem mục Mùa Vọng trước"
                    className="w-10 h-10 rounded-full border border-[#C89238]/40 bg-white/[0.04] hover:bg-[#C89238] hover:text-slate-950 text-[#E3B45C] flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSlider('right')}
                    aria-label="Xem mục Mùa Vọng tiếp theo"
                    className="w-10 h-10 rounded-full border border-[#C89238]/40 bg-white/[0.04] hover:bg-[#C89238] hover:text-slate-950 text-[#E3B45C] flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            {/* Wide Horizontal Snap Slider */}
            <div
              ref={sliderRef}
              className="flex gap-6 overflow-x-auto pb-3 snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {items.map((item, idx) => {
                const hasValidThumb =
                  Boolean(item.thumbnailUrl) && !failedImages[item.id];
                const dateLabel = formatShortDate(item.publishedAt);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group snap-start shrink-0 w-[295px] sm:w-[340px] xl:w-[360px] rounded-2xl overflow-hidden border border-white/10 hover:border-[#D8A74E]/65 bg-[#171C33]/90 hover:bg-[#1C223E] transition-all duration-300 flex flex-col justify-between shadow-xl hover:-translate-y-1"
                  >
                    <div>
                      {/* 16:10 Media Box */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E1224]">
                        {hasValidThumb && item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            loading="lazy"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <VeriduPlaceholder
                            variant={item.kind === 'music' ? 'music' : 'advent'}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#121629]/85 via-transparent to-black/20 pointer-events-none" />

                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#111528]/85 text-[#E8C070] border border-[#D8A74E]/40 backdrop-blur-md">
                            {item.kind === 'music' ? (
                              <VeriduLyreIcon className="w-3 h-3" />
                            ) : (
                              <VeriduScriptureIcon className="w-3 h-3" />
                            )}
                            <span>{item.badge}</span>
                          </span>

                          {idx === 0 && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-[#C89238] text-slate-950 shadow">
                              Mới nhất
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-5 sm:p-6 space-y-2.5">
                        {dateLabel && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-stone-400">
                            <Calendar className="w-3 h-3 text-[#D8A74E]" />
                            <span>{dateLabel}</span>
                          </div>
                        )}
                        <h3 className="font-playfair font-bold text-base sm:text-lg text-white group-hover:text-[#E8C070] transition-colors line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-stone-300/90 line-clamp-3 leading-relaxed">
                          {item.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-stone-400 truncate">
                        {item.meta || (item.kind === 'music' ? 'YouTube & Sheet PDF' : 'Bài viết VERIDU')}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#E3B45C] group-hover:translate-x-1 transition-transform shrink-0">
                        <span>{item.kind === 'music' ? 'Nghe & Tải' : 'Đọc ngay'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Bottom Quick Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/thu-vien"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C89238] hover:bg-[#D8A74E] text-slate-950 font-playfair font-bold text-xs tracking-wider uppercase shadow-lg transition"
                >
                  <VeriduScriptureIcon className="w-4 h-4" />
                  <span>Khám Phá Thư Viện Mùa Vọng</span>
                </Link>
                <Link
                  href="/thanh-nhac"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#C89238]/40 hover:border-[#D8A74E] bg-white/[0.03] hover:bg-white/[0.08] text-[#F5E6C8] font-playfair font-bold text-xs tracking-wider uppercase transition"
                >
                  <VeriduLyreIcon className="w-4 h-4 text-[#D8A74E]" />
                  <span>Đáp Ca &amp; Thánh Nhạc</span>
                </Link>
              </div>

              <span className="text-[11px] font-mono text-stone-400 hidden sm:inline">
                Hiển thị theo thứ tự mới nhất · Tự động thắp nến theo tuần phụng vụ
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
