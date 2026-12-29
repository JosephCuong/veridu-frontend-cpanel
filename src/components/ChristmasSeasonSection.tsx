'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Clock, Gift } from 'lucide-react';
import {
  CHRISTMAS_FEASTS,
  CHRISTMAS_HERO_CONFIG,
  MARIAN_NEW_YEAR_CONFIG,
  AdventShowcaseItem,
  getCurrentChristmasFeastIndex,
} from '@/config/liturgicalSeasonConfig';
import {
  VeriduCrownIcon,
  VeriduLyreIcon,
  VeriduMangerIcon,
  VeriduScriptureIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';

interface ChristmasSeasonSectionProps {
  items: AdventShowcaseItem[];
  initialFeastIndex?: number;
}

interface CountdownState {
  ready: boolean;
  isArrived: boolean;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeChristmasCountdown(targetIso: string): CountdownState {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { ready: true, isArrived: true, hours: '00', minutes: '00', seconds: '00' };
  }
  const totalSec = Math.floor(diff / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return {
    ready: true,
    isArrived: false,
    hours: d > 0 ? `${d}N ${String(h).padStart(2, '0')}` : String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  };
}

export default function ChristmasSeasonSection({
  items,
  initialFeastIndex,
}: ChristmasSeasonSectionProps) {
  const defaultFeast =
    typeof initialFeastIndex === 'number' &&
    initialFeastIndex >= 0 &&
    initialFeastIndex < CHRISTMAS_FEASTS.length
      ? initialFeastIndex
      : 0;

  const [currentFeastIdx, setCurrentFeastIdx] = useState<number>(defaultFeast);
  const [selectedFeastIdx, setSelectedFeastIdx] = useState<number>(defaultFeast);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [countdown, setCountdown] = useState<CountdownState>({
    ready: false,
    isArrived: false,
    hours: '--',
    minutes: '--',
    seconds: '--',
  });
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentFeastIdx(getCurrentChristmasFeastIndex());
    setSelectedFeastIdx(getCurrentChristmasFeastIndex());

    const tick = () => {
      const now = Date.now();
      const target =
        now < new Date(CHRISTMAS_HERO_CONFIG.targetIsoUtc).getTime()
          ? CHRISTMAS_HERO_CONFIG.targetIsoUtc
          : MARIAN_NEW_YEAR_CONFIG.targetIsoUtc;
      setCountdown(computeChristmasCountdown(target));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeFeast = CHRISTMAS_FEASTS[selectedFeastIdx] || CHRISTMAS_FEASTS[0];
  const isViewingCurrent = selectedFeastIdx === currentFeastIdx;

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
      return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
    } catch {
      return '';
    }
  };

  return (
    <section
      aria-label="Chuyên mục Mùa Giáng Sinh VERIDU"
      className="relative w-full overflow-hidden border-y border-[#D6B26E]/25 bg-[#12100D] text-[#F4EFE6]"
    >
      {/* Warm Bethlehem candlelight & starlight radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 14% 22%, rgba(214, 178, 110, 0.18), transparent 45%), radial-gradient(circle at 86% 78%, rgba(214, 178, 110, 0.10), transparent 46%), radial-gradient(circle at 50% 0%, rgba(244, 239, 230, 0.06), transparent 40%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* ── LEFT COLUMN (4 cols): SACRED AXIS, MEDALLION COUNTDOWN & 5 FEASTS ── */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#D6B26E]/28 bg-gradient-to-b from-[#1B1713] via-[#16130F] to-[#110E0B] p-6 shadow-2xl sm:p-8 lg:col-span-4">
            <div
              className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#D6B26E]/12"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col items-center space-y-4 text-center">
              <span className="font-cinzel text-[10.5px] tracking-[0.26em] text-[#E2C383] uppercase">
                TEMPUS NATIVITATIS · GIÁNG SINH
              </span>

              {/* Vertical Minimalist Sacred Symbols */}
              <div className="flex flex-col items-center py-1 text-[#D6B26E]" aria-hidden="true">
                <VeriduStarIcon className="h-10 w-10 drop-shadow-[0_0_16px_rgba(214,178,110,0.5)]" />
                <span className="my-1.5 h-5 w-px bg-gradient-to-b from-[#D6B26E]/80 to-[#D6B26E]/25" />
                <VeriduCrownIcon className="h-7 w-7" />
                <span className="my-1.5 h-5 w-px bg-gradient-to-b from-[#D6B26E]/80 to-[#D6B26E]/25" />
                <VeriduMangerIcon className="h-7 w-7" />
              </div>

              <div className="space-y-1">
                <h2 className="font-cinzel text-xl font-medium tracking-[0.12em] text-[#FAF8F3] sm:text-2xl">
                  Gloria in Excelsis Deo
                </h2>
                <p className="font-cormorant text-sm italic tracking-[0.12em] text-[#D6B26E] sm:text-[15px]">
                  Vinh Danh Thiên Chúa Trên Trời
                </p>
              </div>

              {/* Refined Antique-Gold Countdown Medallions */}
              <div className="mt-2 w-full rounded-2xl border border-[#D6B26E]/28 bg-[#12100D]/85 p-4">
                {countdown.ready && countdown.isArrived ? (
                  <div className="space-y-1 text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6B26E]/18 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E2C383]">
                      <VeriduStarIcon className="h-3.5 w-3.5 text-[#D6B26E]" />
                      Đại Lễ Đang Diễn Ra
                    </span>
                    <p className="pt-1 font-serif text-sm font-medium text-[#FAF8F3]">
                      Đấng Cứu Độ đã sinh ra cho anh em (Lc 2,11)
                    </p>
                    <p className="font-serif text-xs italic text-[#A89F91]">
                      Bình an dưới thế cho loài người Chúa thương
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#E2C383]">
                      <Clock className="h-3.5 w-3.5 text-[#D6B26E]" />
                      <span>Đếm ngược Lễ Mẹ Thiên Chúa 01/01</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: countdown.hours, label: 'GIỜ' },
                        { val: countdown.minutes, label: 'PHÚT' },
                        { val: countdown.seconds, label: 'GIÂY' },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="rounded-2xl border border-[#D6B26E]/28 bg-[#181511] px-1 py-2.5 text-center"
                        >
                          <div className="font-display text-xl font-semibold tabular-nums text-[#FAF8F3] sm:text-2xl">
                            {unit.val}
                          </div>
                          <div className="mt-0.5 font-sans text-[9.5px] font-medium tracking-[0.18em] text-[#D6B26E]/85">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive 5 Christmas Feasts */}
            <div className="relative z-10 mt-6 space-y-3.5 border-t border-[#D6B26E]/18 pt-5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.14em] text-[#A89F91]">
                  5 Chặng Lễ Mùa Giáng Sinh
                </span>
                {isViewingCurrent ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B26E]/45 bg-[#D6B26E]/18 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#FAF8F3]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E2C383]" />
                    {activeFeast.shortDate}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedFeastIdx(currentFeastIdx)}
                    className="cursor-pointer text-[10.5px] font-medium uppercase tracking-wider text-[#D6B26E] hover:underline"
                  >
                    Về lễ hiện tại
                  </button>
                )}
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {CHRISTMAS_FEASTS.map((f, idx) => {
                  const isSelected = idx === selectedFeastIdx;
                  const isCurrent = idx === currentFeastIdx;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFeastIdx(idx)}
                      className={`relative cursor-pointer rounded-xl border px-1 py-2 font-mono text-[10.5px] font-semibold transition-all ${
                        isSelected
                          ? 'border-[#E2C383]/75 bg-[#D6B26E]/22 text-[#FAF8F3] shadow-[0_0_16px_rgba(214,178,110,0.22)]'
                          : 'border-white/10 bg-white/[0.03] text-[#A89F91] hover:border-[#D6B26E]/45 hover:text-[#F4EFE6]'
                      }`}
                      aria-pressed={isSelected}
                      title={`${f.dateLabel} — ${f.label}`}
                    >
                      {isCurrent && (
                        <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#E2C383] ring-2 ring-[#16130F]" />
                      )}
                      {f.shortDate}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 rounded-2xl border border-[#D6B26E]/22 bg-[#12100D]/80 p-4 text-left">
                <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em]">
                  <span className="font-cinzel text-[#E2C383]">{activeFeast.latinTag}</span>
                  <span className="text-[#A89F91]">{activeFeast.dateLabel}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#FAF8F3] sm:text-lg">
                  {activeFeast.label}
                </h3>
                <p className="font-serif text-xs italic leading-relaxed text-[#E8D9B8]">
                  {activeFeast.scriptureQuote}{' '}
                  <Link
                    href={activeFeast.scriptureHref}
                    prefetch={false}
                    className="not-italic font-mono text-[10.5px] text-[#D6B26E] hover:underline"
                  >
                    ({activeFeast.scriptureRef})
                  </Link>
                </p>
                <p className="font-serif text-[11.5px] leading-relaxed text-[#A89F91]">
                  {activeFeast.summary}
                </p>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (8 cols): GIVEAWAY BANNER + CHRISTMAS CONTENT SLIDER ── */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-8">
            {/* Header Row */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 font-cormorant text-xs font-semibold uppercase tracking-[0.22em] text-[#E2C383]">
                  <VeriduStarIcon className="h-4 w-4 text-[#D6B26E]" />
                  <span>Không Gian Mùa Giáng Sinh 2026</span>
                </span>
                <h2
                  className="font-display font-medium leading-tight text-[#FAF8F3]"
                  style={{ fontSize: 'clamp(1.75rem, 1.25rem + 1.4vw, 2.65rem)' }}
                >
                  Ánh Sáng Bê-lem{' '}
                  <em className="font-normal italic text-[#D6B26E]">&amp; Suy Niệm Giáng Sinh</em>
                </h2>
                <p className="max-w-2xl font-serif text-sm italic leading-relaxed text-[#C9C1B4]">
                  Tuyển tập bài khảo cứu Kinh Thánh, Thánh Nhạc phụng vụ và Mini-game Đố Vui giúp
                  cộng đoàn sống sâu mầu nhiệm Ngôi Lời Nhập Thể.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollSlider('left')}
                  aria-label="Xem bài trước"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D6B26E]/35 bg-white/[0.04] text-[#FAF8F3] transition-colors hover:border-[#D6B26E] hover:bg-[#D6B26E] hover:text-[#12100C]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollSlider('right')}
                  aria-label="Xem bài tiếp theo"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D6B26E]/35 bg-white/[0.04] text-[#FAF8F3] transition-colors hover:border-[#D6B26E] hover:bg-[#D6B26E] hover:text-[#12100C]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Featured Marian New Year Giveaway Banner */}
            <div className="flex flex-col justify-between gap-5 rounded-[24px] border border-[#D6B26E]/38 bg-gradient-to-r from-[#1F1A14] via-[#191510] to-[#13100D] p-5 shadow-xl sm:p-6 md:flex-row md:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D6B26E]/45 bg-[#D6B26E]/15 text-[#E2C383]">
                  <Gift className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#E2C383]">
                    Đố Vui Đầu Năm Mới 2027 · Hạn Chót 01/01
                  </span>
                  <h3 className="font-display text-lg font-medium text-[#FAF8F3] sm:text-xl">
                    Lễ Đức Maria, Mẹ Thiên Chúa — Nhận Quà Lưu Niệm
                  </h3>
                  <p className="font-serif text-xs leading-relaxed text-[#C9C1B4]">
                    Trả lời 5 câu đố để tải{' '}
                    <strong className="font-semibold text-[#FAF8F3]">
                      Thiệp Năm Mới 2027 in Tên Thánh riêng
                    </strong>{' '}
                    và nhận{' '}
                    <strong className="font-semibold text-[#E2C383]">Mã Dự Thưởng MARIA-XXXX</strong>{' '}
                    (1 Nhất · 1 Nhì · 1 Ba · 3 Khuyến Khích).
                  </p>
                </div>
              </div>

              <Link
                href={MARIAN_NEW_YEAR_CONFIG.giveawayHref}
                prefetch={false}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#D6B26E] px-6 py-2.5 font-display text-sm font-semibold text-[#12100C] shadow-lg transition-colors hover:bg-[#E2C383]"
              >
                <span>Tham Gia Ngay</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Horizontal Slider of Christmas Articles & Sacred Music */}
            <div
              ref={sliderRef}
              className="scrollbar-hide flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
            >
              {items.length > 0 ? (
                items.map((item) => {
                  const hasThumb = Boolean(item.thumbnailUrl) && !failedImages[item.id];
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      prefetch={false}
                      className="group flex w-[290px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] border border-[#D6B26E]/22 bg-[#181511]/95 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#D6B26E]/55 sm:w-[325px]"
                    >
                      <div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#100E0B]">
                          {hasThumb ? (
                            <img
                              src={item.thumbnailUrl!}
                              alt={item.title}
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                              }
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <VeriduPlaceholder
                              variant={item.kind === 'music' ? 'music' : 'article'}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          )}
                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100D]/85 via-transparent to-transparent"
                            aria-hidden="true"
                          />
                          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#D6B26E]/40 bg-[#12100D]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E2C383] backdrop-blur-md">
                            {item.kind === 'music' ? (
                              <VeriduLyreIcon className="h-3 w-3" />
                            ) : (
                              <VeriduScriptureIcon className="h-3 w-3" />
                            )}
                            <span className="max-w-[200px] truncate">{item.badge}</span>
                          </span>
                        </div>

                        <div className="space-y-2 p-5">
                          <h3 className="line-clamp-2 font-display text-[17px] font-medium leading-snug text-[#FAF8F3] transition-colors group-hover:text-[#E2C383]">
                            {item.title}
                          </h3>
                          <p className="line-clamp-2 font-serif text-xs leading-relaxed text-[#A89F91]">
                            {item.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/8 px-5 pb-4 pt-3 text-[11px] text-[#A89F91]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 text-[#D6B26E]" />
                          {formatShortDate(item.publishedAt) || item.meta || 'VERIDU'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#E2C383] transition-transform group-hover:translate-x-1">
                          <span>Xem</span>
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <div className="w-full rounded-[22px] border border-[#D6B26E]/20 bg-[#181511]/80 p-8 text-center font-serif text-xs text-[#C9C1B4]">
                  Khám phá các bài suy niệm Mùa Giáng Sinh tại{' '}
                  <Link href="/thu-vien" prefetch={false} className="text-[#E2C383] underline">
                    Thư Viện VERIDU
                  </Link>
                  .
                </div>
              )}
            </div>

            {/* Bottom Quick Links */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D6B26E]/18 pt-3 font-serif text-xs">
              <div className="flex flex-wrap items-center gap-5 text-[#C9C1B4]">
                <Link
                  href="/kinh-thanh/lu-ca/2"
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E2C383]"
                >
                  <VeriduScriptureIcon className="h-3.5 w-3.5 text-[#D6B26E]" />
                  <span>Tin Mừng Đêm Giáng Sinh (Lc 2)</span>
                </Link>
                <Link
                  href="/thanh-nhac"
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E2C383]"
                >
                  <VeriduLyreIcon className="h-3.5 w-3.5 text-[#D6B26E]" />
                  <span>Thánh Nhạc Phụng Vụ</span>
                </Link>
              </div>
              <Link
                href="/thu-vien"
                prefetch={false}
                className="inline-flex items-center gap-1.5 font-medium text-[#E2C383] hover:underline"
              >
                <span>Xem toàn bộ Thư viện</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
