'use client';

import React, { useState } from 'react';
import {
  VeriduCandleIcon,
  VeriduCrossIcon,
  VeriduMangerIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';

interface AdventWreathInteractiveProps {
  mode: 'ritual_light' | 'explorer';
  targetCandle?: number; // 1..5 (5 = Central White Christ Candle)
  isLit?: boolean;
  onLightCandle?: () => void;
  buttonLabel?: string;
  litMessage?: string;
}

const SYMBOL_DETAILS: Record<
  string,
  { title: string; subtitle: string; description: string; refText: string }
> = {
  candle1: {
    title: 'Ngọn Nến Tím 1 — Ngọn Nến Ngôn Sứ',
    subtitle: 'Chúa Nhật I Mùa Vọng · Hy Vọng',
    description:
      'Gợi nhắc lời ngôn sứ Isaia tha thiết kêu cầu Đấng Cứu Thế ngự đến, mời gọi tâm hồn tỉnh thức mở đầu Năm Phụng vụ mới.',
    refText: 'Is 63:19b • Mc 13:33–37 (CGKPV)',
  },
  candle2: {
    title: 'Ngọn Nến Tím 2 — Ngọn Nến Bêlem',
    subtitle: 'Chúa Nhật II Mùa Vọng · Bình An',
    description:
      'Tưởng nhớ hành trình dọn đường của Thánh Gioan Tẩy Giả, mời gọi hoán cải, sửa lối ngay thẳng và tìm lại bình an trong Bí tích Hòa Giải.',
    refText: 'Is 40:1–5 • Mc 1:1–8 (CGKPV)',
  },
  candle3: {
    title: 'Ngọn Nến Hồng 3 — Ngọn Nến Mục Đồng',
    subtitle: 'Chúa Nhật III Mùa Vọng · Niềm Vui',
    description:
      'Sắc hồng rạng rỡ báo hiệu Lễ Giáng Sinh đã kề bên, gợi nhắc các mục đồng đơn sơ đón nhận Tin Vui đầu tiên.',
    refText: 'Pl 4:4–5 • Ga 1:6–8, 19–28 (CGKPV)',
  },
  candle4: {
    title: 'Ngọn Nến Tím 4 — Ngọn Nến Thiên Thần',
    subtitle: 'Chúa Nhật IV Mùa Vọng · Tình Yêu',
    description:
      'Chiêm ngắm tiếng “Xin Vâng” tự do của Đức Trinh Nữ Maria đón nhận Mầu nhiệm Nhập Thể trước ngưỡng cửa Đêm Thánh.',
    refText: 'Lc 1:26–38 (CGKPV)',
  },
  candle5: {
    title: 'Ngọn Nến Trắng — Ngọn Nến Chúa Kitô',
    subtitle: 'Đêm Vọng Giáng Sinh · Emmanuel',
    description:
      'Đặt ở trung tâm vòng nến, bừng sáng trong Đêm Thánh loan báo Đức Giêsu Kitô — Ánh Sáng Thế Gian, Thiên Chúa ở cùng chúng ta.',
    refText: 'Lc 2:1–14 (CGKPV)',
  },
  wreath: {
    title: 'Vòng Tròn & Lá Thông Xanh Quanh Năm',
    subtitle: 'Tình Yêu Vô Tận & Sự Sống Vĩnh Cửu',
    description:
      'Hình tròn không điểm đầu và cuối biểu trưng cho tình yêu vĩnh hằng của Thiên Chúa; lá xanh tươi giữa mùa đông diễn tả sự sống bất diệt.',
    refText: 'Truyền thống Phụng vụ Mùa Vọng',
  },
};

export default function AdventWreathInteractive({
  mode,
  targetCandle = 1,
  isLit = false,
  onLightCandle,
  buttonLabel = 'Thắp Ngọn Nến Hy Vọng',
  litMessage = 'Ngọn nến đã bừng sáng. Bạn có thể bước sang chặng tiếp theo.',
}: AdventWreathInteractiveProps) {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    targetCandle >= 1 && targetCandle <= 5 ? `candle${targetCandle}` : 'candle1'
  );
  const activeDetail = SYMBOL_DETAILS[selectedSymbol] || SYMBOL_DETAILS.candle1;

  const candleItems = [
    { num: 1, key: 'candle1', label: 'Tuần I', theme: 'Hy Vọng', accent: 'text-purple-400 border-purple-500/40 bg-purple-950/50' },
    { num: 2, key: 'candle2', label: 'Tuần II', theme: 'Bình An', accent: 'text-purple-300 border-purple-500/40 bg-purple-950/50' },
    { num: 3, key: 'candle3', label: 'Tuần III', theme: 'Niềm Vui', accent: 'text-pink-400 border-pink-500/45 bg-pink-950/40' },
    { num: 4, key: 'candle4', label: 'Tuần IV', theme: 'Tình Yêu', accent: 'text-purple-400 border-purple-500/40 bg-purple-950/50' },
  ];

  const showChristCandle = targetCandle === 5 || mode === 'explorer';
  const isCandleLit = (num: number) => {
    if (mode === 'explorer') return num <= targetCandle;
    if (num < targetCandle) return true;
    return isLit && num === targetCandle;
  };

  return (
    <div className="relative rounded-3xl border border-[#C89238]/35 bg-gradient-to-b from-[#171230] via-[#130E28] to-[#0D0A1C] p-5 sm:p-7 text-stone-100 shadow-2xl space-y-6 overflow-hidden">
      <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[#C89238]/15" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <VeriduStarIcon className="w-5 h-5 text-[#D8A74E] shrink-0" />
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#D8A74E] block">
              VÒNG NẾN PHỤNG VỤ MÙA VỌNG
            </span>
            <h4 className="font-serif font-bold text-base sm:text-lg text-[#F5E6C8]">
              {mode === 'ritual_light'
                ? targetCandle === 5
                  ? 'Thắp Ngọn Nến Trắng Chúa Kitô'
                  : `Thắp Ngọn Nến Tuần ${targetCandle}`
                : 'Ý Nghĩa Vòng Nến Mùa Vọng'}
            </h4>
          </div>
        </div>
      </div>

      {/* Candles Row (Official VeriduCandleIcon — zero unapproved SVGs) */}
      <div className="relative z-10 space-y-5">
        <div className={`grid grid-cols-2 ${showChristCandle ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-3`}>
          {candleItems.map((c) => {
            const lit = isCandleLit(c.num);
            const isSelected = mode === 'explorer' && selectedSymbol === c.key;
            const isTargetToLight = mode === 'ritual_light' && c.num === targetCandle && !isLit;

            return (
              <button
                key={c.num}
                type="button"
                onClick={() => {
                  if (mode === 'explorer') {
                    setSelectedSymbol(c.key);
                  } else if (isTargetToLight && onLightCandle) {
                    onLightCandle();
                  }
                }}
                className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                  isSelected
                    ? 'border-[#D8A74E] bg-[#D8A74E]/15 ring-1 ring-[#D8A74E]/50'
                    : lit
                    ? `${c.accent} shadow-lg`
                    : isTargetToLight
                    ? 'border-[#D8A74E]/60 bg-white/5 hover:bg-[#D8A74E]/10 cursor-pointer'
                    : 'border-white/10 bg-white/[0.02] opacity-55'
                } ${mode === 'explorer' ? 'cursor-pointer hover:border-[#D8A74E]/60' : ''}`}
              >
                <div className="relative">
                  {lit && (
                    <span className="absolute -inset-2 rounded-full bg-amber-400/20 blur-md pointer-events-none" />
                  )}
                  <VeriduCandleIcon
                    lit={lit}
                    className={`w-10 h-10 relative z-10 ${
                      lit
                        ? c.num === 3
                          ? 'text-pink-300'
                          : 'text-[#F5E6C8]'
                        : 'text-stone-500'
                    }`}
                    flameClassName="text-amber-400"
                  />
                </div>
                <div className="text-center">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                    {c.label}
                  </div>
                  <div className="font-serif font-bold text-xs text-white">{c.theme}</div>
                </div>
              </button>
            );
          })}

          {/* 5th White Christ Candle (Christmas Eve Capstone / Explorer) */}
          {showChristCandle && (() => {
            const lit5 = isCandleLit(5);
            const isSelected5 = mode === 'explorer' && selectedSymbol === 'candle5';
            const isTarget5 = mode === 'ritual_light' && targetCandle === 5 && !isLit;
            return (
              <button
                type="button"
                onClick={() => {
                  if (mode === 'explorer') setSelectedSymbol('candle5');
                  else if (isTarget5 && onLightCandle) onLightCandle();
                }}
                className={`col-span-2 sm:col-span-1 p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                  isSelected5
                    ? 'border-[#D8A74E] bg-[#D8A74E]/20 ring-1 ring-[#D8A74E]/60'
                    : lit5
                    ? 'border-[#F5E6C8]/70 bg-gradient-to-b from-amber-500/20 to-white/10 shadow-xl'
                    : isTarget5
                    ? 'border-[#D8A74E]/70 bg-white/5 hover:bg-[#D8A74E]/15 cursor-pointer'
                    : 'border-white/10 bg-white/[0.02] opacity-55'
                } ${mode === 'explorer' ? 'cursor-pointer hover:border-[#D8A74E]/60' : ''}`}
              >
                <div className="relative">
                  {lit5 && (
                    <span className="absolute -inset-2.5 rounded-full bg-amber-300/30 blur-md pointer-events-none" />
                  )}
                  <VeriduCandleIcon
                    lit={lit5}
                    className={`w-11 h-11 relative z-10 ${lit5 ? 'text-white' : 'text-stone-400'}`}
                    flameClassName="text-amber-300"
                  />
                </div>
                <div className="text-center">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#D8A74E]">
                    Đêm Vọng
                  </div>
                  <div className="font-serif font-bold text-xs text-white">Chúa Kitô</div>
                </div>
              </button>
            );
          })()}
        </div>

        {/* Ritual Action Button */}
        {mode === 'ritual_light' && (
          <div className="text-center pt-1">
            {!isLit ? (
              <button
                type="button"
                onClick={onLightCandle}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#C89238] via-[#E2B459] to-[#C89238] text-slate-950 font-serif font-black text-sm shadow-xl shadow-amber-500/25 hover:scale-[1.03] active:scale-95 transition-all inline-flex items-center gap-2.5 cursor-pointer"
              >
                <VeriduCandleIcon lit className="w-5 h-5 text-slate-950" />
                <span>{buttonLabel}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-[#D8A74E]/15 border border-[#D8A74E]/45 text-[#F5E6C8] text-xs sm:text-sm font-serif font-semibold">
                {targetCandle === 5 ? (
                  <VeriduMangerIcon className="w-4 h-4 text-[#D8A74E] shrink-0" />
                ) : (
                  <VeriduCrossIcon className="w-4 h-4 text-[#D8A74E] shrink-0" />
                )}
                <span>{litMessage}</span>
              </div>
            )}
          </div>
        )}

        {/* Explorer Symbol Details */}
        {mode === 'explorer' && (
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'wreath', label: 'Vòng tròn & Lá xanh' },
                { key: 'candle1', label: 'Nến 1 · Hy Vọng' },
                { key: 'candle2', label: 'Nến 2 · Bình An' },
                { key: 'candle3', label: 'Nến 3 · Niềm Vui' },
                { key: 'candle4', label: 'Nến 4 · Tình Yêu' },
                { key: 'candle5', label: 'Nến Chúa Kitô' },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setSelectedSymbol(btn.key)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-serif font-semibold border transition cursor-pointer ${
                    selectedSymbol === btn.key
                      ? 'bg-[#D8A74E] text-slate-950 border-[#F5E6C8]'
                      : 'bg-white/5 text-stone-300 border-white/15 hover:border-[#D8A74E]/60'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.04] border border-[#C89238]/25 space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#D8A74E] font-bold">
                {activeDetail.subtitle}
              </div>
              <h5 className="font-serif font-bold text-base text-white">{activeDetail.title}</h5>
              <p className="text-xs sm:text-sm text-stone-200 font-serif leading-relaxed">
                {activeDetail.description}
              </p>
              <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-[#D8A74E]/90">
                {activeDetail.refText}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
