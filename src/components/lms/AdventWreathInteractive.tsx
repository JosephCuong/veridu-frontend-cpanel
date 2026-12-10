'use client';

import React, { useState } from 'react';
import { Flame, Sparkles, Info } from 'lucide-react';

interface AdventWreathInteractiveProps {
  mode: 'ritual_light' | 'explorer';
  targetCandle?: number; // 1..4
  isLit?: boolean;
  onLightCandle?: () => void;
  buttonLabel?: string;
  litMessage?: string;
}

const SYMBOL_DETAILS: Record<
  string,
  { title: string; subtitle: string; description: string; refText: string }
> = {
  ring: {
    title: 'Vòng Tròn Không Điểm Đầu – Cuối',
    subtitle: 'Tình yêu vĩnh cửu của Thiên Chúa',
    description:
      'Hình tròn khép kín biểu trưng cho sự vĩnh hằng của Thiên Chúa — Đấng không khởi đầu, không kết thúc, luôn trung tín đồng hành với con người qua mọi thế hệ.',
    refText: 'Kh 1:8 • Truyền thống Mùa Vọng từ TK XVI tại Đức',
  },
  evergreen: {
    title: 'Vòng Lá Thông Xanh Quanh Năm',
    subtitle: 'Sự sống vĩnh cửu trong Đức Kitô',
    description:
      'Giữa mùa đông giá lạnh, cành thông vẫn giữ nguyên sắc xanh tươi, nhắc nhở người tín hữu về sự sống bất diệt và niềm hy vọng không bao giờ tàn phai.',
    refText: 'Ga 10:10 • Biểu tượng Evergreen',
  },
  candle1: {
    title: 'Ngọn Nến Tím 1 — Ngọn Nến Ngôn Sứ',
    subtitle: 'Chúa Nhật I Mùa Vọng · HY VỌNG',
    description:
      'Gợi nhắc lời ngôn sứ Isaia tha thiết kêu cầu Đấng Cứu Thế ngự đến, mời gọi người trẻ tỉnh thức, chuẩn bị tâm hồn mở đầu Năm Phụng vụ mới.',
    refText: 'Is 63:19b; Mc 13:33–37 (CGKPV)',
  },
  candle2: {
    title: 'Ngọn Nến Tím 2 — Ngọn Nến Bêlem',
    subtitle: 'Chúa Nhật II Mùa Vọng · BÌNH AN',
    description:
      'Tưởng nhớ hành trình chuẩn bị dọn đường của Gioan Tẩy Giả, mời gọi hoán cải, sửa lối ngay thẳng và sống bình an qua Bí tích Hòa Giải.',
    refText: 'Mc 1:1–8 (CGKPV)',
  },
  candle3: {
    title: 'Ngọn Nến Hồng 3 — Ngọn Nến Mục Đồng',
    subtitle: 'Chúa Nhật III Mùa Vọng (Gaudete) · NIỀM VUI',
    description:
      'Màu hồng rạng rỡ báo hiệu Chúa đã đến rất gần! Các mục đồng là những người nghèo bé đầu tiên đón nhận Tin Vui Giáng Sinh.',
    refText: 'Pl 4:4–5 · Chúa Nhật Hồng',
  },
  candle4: {
    title: 'Ngọn Nến Tím 4 — Ngọn Nến Thiên Thần',
    subtitle: 'Chúa Nhật IV Mùa Vọng · TÌNH YÊU',
    description:
      'Chiêm ngắm lời “Xin Vâng” của Đức Trinh Nữ Maria và sứ điệp yêu thương từ trời cao trước ngưỡng cửa Đêm Thánh Giáng Sinh.',
    refText: 'Lc 1:26–38 (CGKPV)',
  },
  candle5: {
    title: 'Ngọn Nến Trắng Trung Tâm — Ngọn Nến Chúa Kitô',
    subtitle: 'Đêm Vọng Giáng Sinh (24/12) · EMMANUEL',
    description:
      'Đặt ở chính giữa vòng lá, bừng sáng trong Đêm Thánh loan báo Đức Giêsu Kitô — Ánh Sáng Thế Gian, Thiên Chúa ở cùng chúng ta.',
    refText: 'Lc 2:1–14 (CGKPV) • GLHTCG 525',
  },
};

export default function AdventWreathInteractive({
  mode,
  targetCandle = 1,
  isLit = false,
  onLightCandle,
  buttonLabel = 'Thắp Ngọn Nến Hy Vọng',
  litMessage = 'Ngọn Nến Hy Vọng đã bừng sáng! Bạn đã sẵn sàng bước vào Trạm Thinh Lặng.',
}: AdventWreathInteractiveProps) {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    targetCandle >= 1 && targetCandle <= 5 ? `candle${targetCandle}` : 'candle1'
  );
  const activeDetail = SYMBOL_DETAILS[selectedSymbol] || SYMBOL_DETAILS.candle1;

  const candles = [
    { num: 1, cx: 115, cy: 132, color: '#7E22CE', top: '#C084FC', key: 'candle1', label: '1 · Hy Vọng' },
    { num: 2, cx: 170, cy: 96, color: '#6B21A8', top: '#A855F7', key: 'candle2', label: '2 · Bình An' },
    { num: 3, cx: 230, cy: 96, color: '#DB2777', top: '#F472B6', key: 'candle3', label: '3 · Niềm Vui' },
    { num: 4, cx: 285, cy: 132, color: '#7E22CE', top: '#C084FC', key: 'candle4', label: '4 · Tình Yêu' },
  ];

  const showChristCandle = targetCandle === 5 || mode === 'explorer';
  const isCandleLit = (num: number) => {
    if (mode === 'explorer') return num <= targetCandle;
    if (num < targetCandle) return true; // previous weeks' candles already lit!
    return isLit && num === targetCandle;
  };

  return (
    <div className="rounded-3xl border border-purple-500/35 bg-gradient-to-b from-[#1A1035] via-[#150D2B] to-[#0E091E] p-5 sm:p-7 text-stone-100 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-amber-300/90 block">
            {mode === 'ritual_light' ? 'TƯƠNG TÁC BIỂU TƯỢNG PHỤNG VỤ' : 'KHÁM PHÁ TRỰC QUAN VÒNG LÁ MÙA VỌNG'}
          </span>
          <h4 className="font-serif font-bold text-base sm:text-lg text-white mt-0.5">
            {mode === 'ritual_light'
              ? targetCandle === 5
                ? 'Vòng Lá Năm Nến — Thắp Ngọn Nến Trắng Chúa Kitô (Đêm Vọng 24/12)'
                : `Vòng Lá Mùa Vọng — Thắp Ngọn Nến Thứ ${targetCandle}`
              : 'Chạm vào từng chi tiết trên Vòng Lá để giải mã biểu tượng'}
          </h4>
        </div>
        {mode === 'explorer' && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-serif text-purple-200 bg-purple-900/50 border border-purple-500/30 px-3 py-1 rounded-full">
            <Info className="w-3.5 h-3.5 text-amber-400" />
            <span>Chọn nến hoặc vòng lá</span>
          </span>
        )}
      </div>

      <div className={`grid grid-cols-1 ${mode === 'explorer' ? 'lg:grid-cols-12' : ''} gap-6 items-center`}>
        {/* Interactive SVG Wreath */}
        <div className={`${mode === 'explorer' ? 'lg:col-span-7' : ''} flex flex-col items-center`}>
          <svg
            viewBox="0 0 400 245"
            className="w-full max-w-[380px] h-auto select-none drop-shadow-[0_14px_30px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label="Vòng lá Mùa Vọng tương tác VERIDU"
          >
            <defs>
              <radialGradient id="wreathAmbientGlow" cx="50%" cy="42%" r="52%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={isLit || mode === 'explorer' ? '0.32' : '0.06'} />
                <stop offset="65%" stopColor="#7C3AED" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#0E091E" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="flameHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="evergreenRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14532D" />
                <stop offset="50%" stopColor="#166534" />
                <stop offset="100%" stopColor="#052E16" />
              </linearGradient>
            </defs>

            {/* Ambient Sacred Glow */}
            <ellipse cx="200" cy="128" rx="185" ry="108" fill="url(#wreathAmbientGlow)" />

            {/* Outer Evergreen Ring (Clickable in explorer mode) */}
            <g
              onClick={() => mode === 'explorer' && setSelectedSymbol('evergreen')}
              className={mode === 'explorer' ? 'cursor-pointer transition-opacity hover:opacity-95' : ''}
            >
              <ellipse
                cx="200"
                cy="168"
                rx="148"
                ry="54"
                fill="none"
                stroke="url(#evergreenRing)"
                strokeWidth="30"
              />
              <ellipse
                cx="200"
                cy="168"
                rx="148"
                ry="54"
                fill="none"
                stroke="#22C55E"
                strokeOpacity="0.32"
                strokeWidth="26"
                strokeDasharray="10 7"
              />
              <ellipse
                cx="200"
                cy="168"
                rx="132"
                ry="42"
                fill="none"
                stroke="#D97706"
                strokeOpacity="0.55"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            </g>

            {/* Golden Ribbon Ring Symbol (Clickable in explorer mode) */}
            <ellipse
              cx="200"
              cy="168"
              rx="164"
              ry="62"
              fill="none"
              stroke={selectedSymbol === 'ring' && mode === 'explorer' ? '#FDE047' : '#C59B27'}
              strokeOpacity={selectedSymbol === 'ring' && mode === 'explorer' ? '0.95' : '0.35'}
              strokeWidth={selectedSymbol === 'ring' && mode === 'explorer' ? '2.5' : '1.4'}
              onClick={() => mode === 'explorer' && setSelectedSymbol('ring')}
              className={mode === 'explorer' ? 'cursor-pointer' : ''}
            />

            {/* 4 Advent Candles */}
            {candles.map((c) => {
              const lit = isCandleLit(c.num);
              const isSelected = mode === 'explorer' && selectedSymbol === c.key;
              return (
                <g
                  key={c.num}
                  onClick={() => {
                    if (mode === 'explorer') {
                      setSelectedSymbol(c.key);
                    } else if (c.num === targetCandle && !isLit && onLightCandle) {
                      onLightCandle();
                    }
                  }}
                  className={
                    mode === 'explorer' || (c.num === targetCandle && !isLit)
                      ? 'cursor-pointer'
                      : ''
                  }
                >
                  {/* Candle Holder Dish */}
                  <ellipse cx={c.cx} cy={c.cy + 50} rx="18" ry="6" fill="#B45309" stroke="#FDE68A" strokeWidth="1" />

                  {/* Candle Body */}
                  <rect
                    x={c.cx - 12}
                    y={c.cy - 18}
                    width="24"
                    height="66"
                    rx="4"
                    fill={c.color}
                    stroke={isSelected ? '#FDE047' : 'rgba(255,255,255,0.28)'}
                    strokeWidth={isSelected ? '2.2' : '1'}
                  />
                  <ellipse cx={c.cx} cy={c.cy - 17} rx="12" ry="3.5" fill={c.top} />

                  {/* Wick */}
                  <line x1={c.cx} y1={c.cy - 18} x2={c.cx} y2={c.cy - 26} stroke="#1F2937" strokeWidth="2" />

                  {/* Flame Halo & Animated Flame */}
                  {lit && (
                    <g>
                      <circle cx={c.cx} cy={c.cy - 38} r="32" fill="url(#flameHalo)">
                        <animate attributeName="r" values="28;34;29" dur="2.2s" repeatCount="indefinite" />
                      </circle>
                      <path
                        d={`M ${c.cx} ${c.cy - 54} C ${c.cx + 9} ${c.cy - 41} ${c.cx + 10} ${c.cy - 30} ${c.cx} ${c.cy - 25} C ${c.cx - 10} ${c.cy - 30} ${c.cx - 9} ${c.cy - 41} ${c.cx} ${c.cy - 54} Z`}
                        fill="#F59E0B"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="scale"
                          values="1 1; 0.96 1.05; 1.03 0.97; 1 1"
                          additive="sum"
                          dur="1.8s"
                          repeatCount="indefinite"
                        />
                      </path>
                      <path
                        d={`M ${c.cx} ${c.cy - 46} C ${c.cx + 4.5} ${c.cy - 38} ${c.cx + 4.5} ${c.cy - 31} ${c.cx} ${c.cy - 27} C ${c.cx - 4.5} ${c.cy - 31} ${c.cx - 4.5} ${c.cy - 38} ${c.cx} ${c.cy - 46} Z`}
                        fill="#FEF9C3"
                      />
                    </g>
                  )}

                  {/* Candle Number Tag */}
                  <text
                    x={c.cx}
                    y={c.cy + 20}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill="#FEF08A"
                    fontFamily="ui-monospace, monospace"
                  >
                    {c.num}
                  </text>
                </g>
              );
            })}
            {/* Central White Christ Candle (Candle #5 for Christmas Eve Capstone) */}
            {showChristCandle && (() => {
              const lit5 = isCandleLit(5);
              const isSelected5 = mode === 'explorer' && selectedSymbol === 'candle5';
              return (
                <g
                  onClick={() => {
                    if (mode === 'explorer') setSelectedSymbol('candle5');
                    else if (targetCandle === 5 && !isLit && onLightCandle) onLightCandle();
                  }}
                  className={mode === 'explorer' || (targetCandle === 5 && !isLit) ? 'cursor-pointer' : ''}
                >
                  <ellipse cx={200} cy={176} rx="22" ry="7" fill="#D97706" stroke="#FEF08A" strokeWidth="1.2" />
                  <rect
                    x={185}
                    y={92}
                    width="30"
                    height="82"
                    rx="5"
                    fill="#F8FAFC"
                    stroke={isSelected5 ? '#FDE047' : '#FDE68A'}
                    strokeWidth={isSelected5 ? '2.5' : '1.4'}
                  />
                  <ellipse cx={200} cy={93} rx="15" ry="4" fill="#FFFFFF" />
                  <line x1={200} y1={92} x2={200} y2={82} stroke="#1F2937" strokeWidth="2.2" />
                  {lit5 && (
                    <g>
                      <circle cx={200} cy={66} r="40" fill="url(#flameHalo)">
                        <animate attributeName="r" values="34;42;36" dur="2s" repeatCount="indefinite" />
                      </circle>
                      <path
                        d="M 200 46 C 211 61 212 74 200 81 C 188 74 189 61 200 46 Z"
                        fill="#F59E0B"
                      />
                      <path
                        d="M 200 56 C 205.5 66 205.5 74 200 79 C 194.5 74 194.5 66 200 56 Z"
                        fill="#FEF9C3"
                      />
                    </g>
                  )}
                  <text
                    x={200}
                    y={140}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="900"
                    fill="#B45309"
                    fontFamily="Georgia, serif"
                  >
                    ✝
                  </text>
                </g>
              );
            })()}
          </svg>

          {mode === 'ritual_light' && (
            <div className="mt-3 text-center space-y-3">
              {!isLit ? (
                <button
                  type="button"
                  onClick={onLightCandle}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-serif font-black text-sm shadow-xl shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Flame className="w-5 h-5 fill-amber-900 text-amber-900" />
                  <span>{buttonLabel}</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs sm:text-sm font-serif font-semibold animate-in fade-in">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{litMessage}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Explorer Detail Panel */}
        {mode === 'explorer' && (
          <div className="lg:col-span-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'ring', label: 'Vòng tròn' },
                { key: 'evergreen', label: 'Lá thông xanh' },
                { key: 'candle1', label: 'Nến 1 (Hy Vọng)' },
                { key: 'candle2', label: 'Nến 2' },
                { key: 'candle3', label: 'Nến 3 (Hồng)' },
                { key: 'candle4', label: 'Nến 4' },
                { key: 'candle5', label: 'Nến Chúa Kitô' },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setSelectedSymbol(btn.key)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-serif font-semibold border transition cursor-pointer ${
                    selectedSymbol === btn.key
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-white/5 text-purple-200 border-purple-400/25 hover:border-amber-400/50'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-purple-400/30 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                {activeDetail.subtitle}
              </div>
              <h5 className="font-serif font-bold text-base text-white">{activeDetail.title}</h5>
              <p className="text-xs sm:text-sm text-purple-100/90 font-serif leading-relaxed">
                {activeDetail.description}
              </p>
              <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-amber-300/90">
                {activeDetail.refText}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
