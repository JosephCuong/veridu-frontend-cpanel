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
    typeof initialFeastIndex === 'number' && initialFeastIndex >= 0 && initialFeastIndex < CHRISTMAS_FEASTS.length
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
    const offset = direction === 'left' ? -375 : 375;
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
      className="relative w-full overflow-hidden bg-[#0E1528] text-stone-100 border-y border-[#D8A74E]/35"
    >
      {/* Nocturnal Bethlehem starlight radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 14% 20%, rgba(216, 167, 78, 0.22), transparent 44%), radial-gradient(circle at 86% 78%, rgba(245, 230, 200, 0.12), transparent 46%), radial-gradient(circle at 50% 0%, rgba(216, 167, 78, 0.14), transparent 40%)',
        }}
      />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-stretch">
          {/* ── LEFT COLUMN (4 cols): SACRED AXIS, LIVE COUNTDOWN & 5 FEASTS ── */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-3xl border border-[#D8A74E]/35 bg-gradient-to-b from-[#17213E]/95 via-[#121A32]/95 to-[#0B1020]/95 p-7 sm:p-8 xl:p-9 shadow-2xl relative overflow-hidden">
            <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#D8A74E]/15" />

            <div className="relative z-10 flex flex-col items-center text-center space-y-4">
              <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.26em] uppercase text-[#E6BE6C]">
                MÙA GIÁNG SINH · TEMPUS NATIVITATIS
              </span>

              {/* Vertical Minimalist Sacred Symbols */}
              <div className="flex flex-col items-center py-1 text-[#E6BE6C]" aria-hidden="true">
                <VeriduStarIcon className="w-11 h-11 drop-shadow-[0_0_18px_rgba(230,190,108,0.65)]" />
                <span className="w-[1px] h-6 bg-gradient-to-b from-[#E6BE6C]/85 to-[#E6BE6C]/30 my-1.5" />
                <VeriduCrownIcon className="w-8 h-8" />
                <span className="w-[1px] h-6 bg-gradient-to-b from-[#E6BE6C]/85 to-[#E6BE6C]/30 my-1.5" />
                <VeriduMangerIcon className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h2 className="font-playfair font-bold text-2xl sm:text-3xl tracking-wide text-[#FAF0D7]">
                  Gloria in Excelsis Deo
                </h2>
                <p className="text-xs sm:text-sm tracking-[0.12em] uppercase text-[#E6BE6C]/90">
                  Vinh Danh Thiên Chúa Trên Trời
                </p>
              </div>

              {/* Live Christmas Eve Countdown / Day Banner */}
              <div className="w-full rounded-2xl bg-[#090E1C]/85 border border-[#D8A74E]/35 p-4 mt-2">
                {countdown.ready && countdown.isArrived ? (
                  <div className="space-y-1 text-center">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D8A74E]/20 text-[#FAF0D7] font-mono text-[10px] font-bold uppercase tracking-wider">
                      <VeriduStarIcon className="w-3.5 h-3.5 text-[#E6BE6C]" />
                      Đại Lễ Đang Diễn Ra
                    </span>
                    <p className="font-serif text-xs sm:text-sm text-[#FAF0D7] font-bold pt-1">
                      Đấng Cứu Độ đã sinh ra cho anh em (Lc 2,11)
                    </p>
                    <p className="text-[11px] font-serif text-stone-400">
                      Bình an dưới thế cho loài người Chúa thương
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#E6BE6C]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Đếm Ngược Lễ Mẹ Thiên Chúa 01/01</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: countdown.hours, label: 'GIỜ' },
                        { val: countdown.minutes, label: 'PHÚT' },
                        { val: countdown.seconds, label: 'GIÂY' },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="rounded-xl bg-[#131C36] border border-[#D8A74E]/25 py-2.5 px-1 text-center"
                        >
                          <div className="font-mono font-black text-xl sm:text-2xl text-[#FAF0D7] tabular-nums">
                            {unit.val}
                          </div>
                          <div className="font-mono text-[9px] tracking-[0.18em] text-[#E6BE6C]/80 mt-0.5">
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
            <div className="relative z-10 mt-6 pt-5 border-t border-[#D8A74E]/20 space-y-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono uppercase tracking-wider text-stone-400">
                  5 Chặng Lễ Mùa Giáng Sinh
                </span>
                {isViewingCurrent ? (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#D8A74E]/20 border border-[#E6BE6C]/45 text-[#FAF0D7] font-mono text-[10px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                    {activeFeast.shortDate}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedFeastIdx(currentFeastIdx)}
                    className="text-[10px] font-mono uppercase tracking-wider text-[#E6BE6C] hover:underline cursor-pointer"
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
                      className={`relative py-2 px-1 rounded-xl border font-mono text-[10px] font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#D8A74E]/25 border-[#E6BE6C]/70 text-[#FAF0D7] shadow-[0_0_16px_rgba(230,190,108,0.28)]'
                          : 'bg-white/[0.03] border-white/10 text-stone-400 hover:border-[#D8A74E]/45 hover:text-stone-200'
                      }`}
                      aria-pressed={isSelected}
                      title={`${f.dateLabel} — ${f.label}`}
                    >
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-300 ring-2 ring-[#121A32]" />
                      )}
                      {f.shortDate}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-[#090E1C]/80 border border-[#D8A74E]/25 p-4 space-y-2 text-left">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.12em]">
                  <span className="text-[#E6BE6C]">{activeFeast.latinTag}</span>
                  <span className="text-stone-400">{activeFeast.dateLabel}</span>
                </div>
                <h3 className="font-playfair font-bold text-sm sm:text-base text-[#FAF0D7]">
                  {activeFeast.label}
                </h3>
                <p className="font-serif italic text-xs text-[#F0DFB8] leading-relaxed">
                  {activeFeast.scriptureQuote}{' '}
                  <Link
                    href={activeFeast.scriptureHref}
                    className="not-italic font-mono text-[10px] text-[#E6BE6C] hover:underline"
                  >
                    ({activeFeast.scriptureRef})
                  </Link>
                </p>
                <p className="text-[11px] font-serif text-stone-400 leading-relaxed">
                  {activeFeast.summary}
                </p>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (8 cols): GIVEAWAY BANNER + CHRISTMAS CONTENT SLIDER ── */}
          <div className="lg:col-span-8 flex flex-col justify-between gap-6">
            {/* Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#E6BE6C]">
                  <VeriduStarIcon className="w-4 h-4" />
                  Không Gian Mùa Giáng Sinh 2026
                </span>
                <h2 className="font-playfair font-black text-2xl sm:text-4xl text-[#FAF0D7] tracking-tight">
                  Ánh Sáng Bê-lem &amp; Suy Niệm Mùa Giáng Sinh
                </h2>
                <p className="text-xs sm:text-sm font-serif text-stone-300/90 max-w-2xl leading-relaxed">
                  Tuyển tập bài khảo cứu Kinh Thánh, Thánh Nhạc phụng vụ và Mini-game Đố Vui Giáng Sinh giúp cộng đoàn sống sâu mầu nhiệm Ngôi Lời Nhập Thể.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollSlider('left')}
                  aria-label="Xem bài trước"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-[#D8A74E]/20 border border-[#D8A74E]/30 text-[#FAF0D7] transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollSlider('right')}
                  aria-label="Xem bài tiếp theo"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-[#D8A74E]/20 border border-[#D8A74E]/30 text-[#FAF0D7] transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Featured Mini-Game Giveaway Banner */}
            <div className="rounded-3xl border border-[#E6BE6C]/45 bg-gradient-to-r from-[#23203A]/95 via-[#1C2340]/95 to-[#121A32]/95 p-5 sm:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#D8A74E]/20 border border-[#E6BE6C]/50 text-[#E6BE6C] flex items-center justify-center shrink-0">
                  <Gift className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#E6BE6C]">
                    MINIGAME ĐẦU NĂM MỚI 2027 · HẠN CHÓT 01/01
                  </span>
                  <h3 className="font-playfair font-bold text-lg sm:text-xl text-[#FAF0D7]">
                    Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa — Nhận Quà Lưu Niệm
                  </h3>
                  <p className="text-xs font-serif text-stone-300 leading-relaxed">
                    Trả lời 5 câu đố về đặc ân, tín điều &amp; Kinh Thánh để tải <strong className="text-[#FAF0D7]">Thiệp Năm Mới 2027 in Tên Thánh riêng</strong> và nhận <strong className="text-[#E6BE6C]">Mã Dự Thưởng MARIA-XXXX</strong> (1 Nhất · 1 Nhì · 1 Ba · 3 Khuyến Khích).
                  </p>
                </div>
              </div>

              <Link
                href={MARIAN_NEW_YEAR_CONFIG.giveawayHref}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#D8A74E] to-[#C29038] hover:from-[#E6BE6C] hover:to-[#D8A74E] text-[#0B1020] font-playfair font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg transition hover:scale-[1.03]"
              >
                <span>Tham Gia Ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Horizontal Slider of Christmas Articles & Sacred Music */}
            <div
              ref={sliderRef}
              className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-[#D8A74E]/40 scrollbar-track-transparent"
            >
              {items.length > 0 ? (
                items.map((item) => {
                  const hasThumb = Boolean(item.thumbnailUrl) && !failedImages[item.id];
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="group snap-start shrink-0 w-[290px] sm:w-[325px] rounded-3xl overflow-hidden border border-[#D8A74E]/25 hover:border-[#E6BE6C]/60 bg-[#121A32]/90 flex flex-col justify-between shadow-lg transition-all duration-300 hover:-translate-y-1"
                    >
                      <div>
                        <div className="relative h-44 w-full overflow-hidden bg-[#0A1020]">
                          {hasThumb ? (
                            <img
                              src={item.thumbnailUrl!}
                              alt={item.title}
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                              }
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                            />
                          ) : (
                            <VeriduPlaceholder
                              variant={item.kind === 'music' ? 'article' : 'article'}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/90 via-transparent to-transparent" />
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B1020]/85 border border-[#D8A74E]/40 text-[#E6BE6C] text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-md">
                            {item.kind === 'music' ? (
                              <VeriduLyreIcon className="w-3 h-3" />
                            ) : (
                              <VeriduScriptureIcon className="w-3 h-3" />
                            )}
                            <span className="truncate max-w-[200px]">{item.badge}</span>
                          </span>
                        </div>

                        <div className="p-5 space-y-2">
                          <h3 className="font-playfair font-bold text-base text-[#FAF0D7] leading-snug line-clamp-2 group-hover:text-[#E6BE6C] transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-xs font-serif text-stone-400 line-clamp-2 leading-relaxed">
                            {item.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 flex items-center justify-between text-[11px] font-mono text-stone-400 border-t border-white/5">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-[#E6BE6C]" />
                          {formatShortDate(item.publishedAt) || item.meta || 'VERIDU'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#E6BE6C] font-bold group-hover:translate-x-1 transition-transform">
                          <span>Xem</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <div className="w-full p-8 rounded-3xl bg-[#121A32]/70 border border-[#D8A74E]/20 text-center text-xs font-serif text-stone-300">
                  Khám phá các bài suy niệm Mùa Giáng Sinh tại{' '}
                  <Link href="/thu-vien" className="text-[#E6BE6C] underline">
                    Thư Viện VERIDU
                  </Link>
                  .
                </div>
              )}
            </div>

            {/* Bottom Quick Links */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#D8A74E]/20 text-xs font-serif">
              <div className="flex flex-wrap items-center gap-4 text-stone-300">
                <Link
                  href="/kinh-thanh/lu-ca/2"
                  className="hover:text-[#E6BE6C] transition inline-flex items-center gap-1.5"
                >
                  <VeriduScriptureIcon className="w-3.5 h-3.5 text-[#E6BE6C]" />
                  <span>Tin Mừng Đêm Giáng Sinh (Lc 2)</span>
                </Link>
                <Link
                  href="/thanh-nhac"
                  className="hover:text-[#E6BE6C] transition inline-flex items-center gap-1.5"
                >
                  <VeriduLyreIcon className="w-3.5 h-3.5 text-[#E6BE6C]" />
                  <span>Thánh Nhạc Phụng Vụ</span>
                </Link>
              </div>
              <Link
                href="/thu-vien"
                className="text-[#E6BE6C] font-bold hover:underline inline-flex items-center gap-1"
              >
                <span>Xem toàn bộ Thư viện</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
