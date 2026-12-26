'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Gift,
  HelpCircle,
  Loader2,
  RotateCcw,
  Share2,
  User,
  XCircle,
} from 'lucide-react';
import {
  VeriduCrossIcon,
  VeriduCrownIcon,
  VeriduMangerIcon,
  VeriduScriptureIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import { CHRISTMAS_HERO_CONFIG } from '@/config/liturgicalSeasonConfig';
import {
  CHRISTMAS_GIVEAWAY_ANNOUNCE_TEXT,
  CHRISTMAS_GIVEAWAY_DEADLINE_TEXT,
  CHRISTMAS_GIVEAWAY_PASS_SCORE,
  CHRISTMAS_PRIZES,
  CHRISTMAS_QUIZ_QUESTIONS,
  type ChristmasBlessingVerse,
} from '@/config/christmasQuizData';
import { getStoredUser } from '@/lib/auth';

interface QuizResultItem {
  id: string;
  order: number;
  chosenIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  scriptureRef: string;
  cccRef: string;
  explanation: string;
  readMoreHref: string;
  readMoreLabel: string;
}

interface SubmitResponse {
  success: boolean;
  score: number;
  total: number;
  passed: boolean;
  isBeforeDeadline: boolean;
  eligibleForDraw: boolean;
  entryCode: string | null;
  bonusAwarded?: boolean;
  blessingVerse: ChristmasBlessingVerse;
  results: QuizResultItem[];
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export default function ChristmasQuizGame() {
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [christianName, setChristianName] = useState('');
  const [fullName, setFullName] = useState('');
  const [facebookName, setFacebookName] = useState('');
  const [parishDiocese, setParishDiocese] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>(
    Array(CHRISTMAS_QUIZ_QUESTIONS.length).fill(-1)
  );
  const [showHint, setShowHint] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResponse | null>(null);
  const [copiedComment, setCopiedComment] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [cardDataUrl, setCardDataUrl] = useState<string>('');
  const [countdown, setCountdown] = useState<{
    ready: boolean;
    isArrived: boolean;
    text: string;
  }>({ ready: false, isArrived: false, text: '--:--:--' });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Prefill from logged-in VERIDU profile & start live countdown safely on client
  useEffect(() => {
    const u = getStoredUser();
    if (u) {
      setChristianName(u.christianName || '');
      setFullName(u.displayName || u.fullName || '');
      setFacebookName(u.displayName || u.fullName || '');
      const loc = [u.parish, u.diocese].filter(Boolean).join(', ');
      if (loc) setParishDiocese(loc);
    }

    const targetMs = new Date(CHRISTMAS_HERO_CONFIG.targetIsoUtc).getTime();
    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdown({ ready: true, isArrived: true, text: '' });
        return;
      }
      const total = Math.floor(diff / 1000);
      const h = String(Math.floor(total / 3600)).padStart(2, '0');
      const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
      const s = String(total % 60).padStart(2, '0');
      setCountdown({ ready: true, isArrived: false, text: `${h}:${m}:${s}` });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  // Generate personalized downloadable Christmas Greeting Card PNG on Canvas
  useEffect(() => {
    if (!submitResult || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;

    // Background nocturnal Bethlehem gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#090F20');
    bg.addColorStop(0.5, '#131D3B');
    bg.addColorStop(1, '#080C18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle golden radial halo behind star
    const halo = ctx.createRadialGradient(W / 2, 230, 10, W / 2, 230, 320);
    halo.addColorStop(0, 'rgba(230, 190, 108, 0.42)');
    halo.addColorStop(0.5, 'rgba(216, 167, 78, 0.14)');
    halo.addColorStop(1, 'rgba(216, 167, 78, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, 620);

    // Outer & inner golden liturgical frame
    ctx.strokeStyle = 'rgba(216, 167, 78, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = 'rgba(216, 167, 78, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, 66, W - 132, H - 132);

    // Tiny stars scattered cleanly
    const starCoords = [
      [180, 160], [260, 290], [890, 180], [810, 310], [150, 420], [930, 440],
      [210, 1120], [870, 1140], [320, 1040], [760, 1050],
    ];
    ctx.fillStyle = 'rgba(245, 230, 200, 0.65)';
    for (const [sx, sy] of starCoords) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bethlehem 4-point star emblem
    ctx.save();
    ctx.translate(W / 2, 230);
    ctx.strokeStyle = '#E6BE6C';
    ctx.fillStyle = '#FAF0D7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230, 190, 108, 0.45)';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.lineTo(14, -14);
    ctx.lineTo(82, 0);
    ctx.lineTo(14, 14);
    ctx.lineTo(0, 82);
    ctx.lineTo(-14, 14);
    ctx.lineTo(-82, 0);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Header label
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E6BE6C';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('CHÚC MỪNG ĐẠI LỄ GIÁNG SINH 2026', W / 2, 365);

    ctx.fillStyle = '#FAF0D7';
    ctx.font = 'italic bold 60px Georgia, serif';
    ctx.fillText('Gloria in Excelsis Deo', W / 2, 445);

    ctx.fillStyle = 'rgba(230, 190, 108, 0.85)';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('Vinh danh Thiên Chúa trên trời · Bình an dưới thế', W / 2, 495);

    // Divider line
    ctx.strokeStyle = 'rgba(216, 167, 78, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 540);
    ctx.lineTo(W / 2 + 140, 540);
    ctx.stroke();

    // Personalized recipient name
    const displayFull = [christianName.trim(), fullName.trim()].filter(Boolean).join(' ') || 'Bạn Hữu VERIDU';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.font = '22px monospace';
    ctx.fillText('KÍNH CHÚC BÌNH AN & THÁNH ÂN ĐẾN', W / 2, 608);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 50px Georgia, serif';
    wrapCanvasText(ctx, displayFull, W / 2, 678, W - 200, 62);

    // Scripture Blessing Box
    const boxX = 110;
    const boxY = 770;
    const boxW = W - 220;
    const boxH = 270;
    ctx.fillStyle = 'rgba(9, 14, 28, 0.72)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = 'rgba(216, 167, 78, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = '#F5E6C8';
    ctx.font = 'italic 32px Georgia, serif';
    const nextY = wrapCanvasText(
      ctx,
      `“${submitResult.blessingVerse.text}”`,
      W / 2,
      865,
      boxW - 90,
      48
    );
    ctx.fillStyle = '#E6BE6C';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`— ${submitResult.blessingVerse.ref}`, W / 2, Math.min(nextY + 18, boxY + boxH - 36));

    // Entry Code pill if passed
    if (submitResult.entryCode) {
      ctx.fillStyle = 'rgba(216, 167, 78, 0.18)';
      ctx.fillRect(W / 2 - 220, 1090, 440, 68);
      ctx.strokeStyle = '#E6BE6C';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 220, 1090, 440, 68);
      ctx.fillStyle = '#FAF0D7';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(`MÃ DỰ THƯỞNG: ${submitResult.entryCode}`, W / 2, 1134);
    }

    // Footer brand
    ctx.fillStyle = 'rgba(230, 190, 108, 0.9)';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('VERIDU · Hành Trình Sao Bê-lem', W / 2, 1225);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '20px monospace';
    ctx.fillText('www.cruxveritatis.org/giang-sinh', W / 2, 1262);

    try {
      setCardDataUrl(canvas.toDataURL('image/png'));
    } catch {}
  }, [submitResult, christianName, fullName]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (fullName.trim().length < 2) {
      setFormError('Vui lòng nhập Họ và Tên của bạn (tối thiểu 2 ký tự).');
      return;
    }
    if (facebookName.trim().length < 2) {
      setFormError('Vui lòng nhập Tên tài khoản Facebook để Ban Tổ Chức đối chiếu trao quà.');
      return;
    }
    setStep('quiz');
    setCurrentIdx(0);
    setShowHint(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = optionIndex;
      return next;
    });
  };

  const handleSubmitQuiz = async () => {
    if (answers.some((a) => a < 0)) {
      setFormError('Vui lòng trả lời đầy đủ cả 5 câu trước khi nộp bài.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const res = await fetch('/api/christmas-quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          christianName: christianName.trim(),
          fullName: fullName.trim(),
          facebookName: facebookName.trim(),
          parishDiocese: parishDiocese.trim(),
          answers,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setFormError(data?.error || 'Không thể nộp bài lúc này. Vui lòng thử lại.');
      } else {
        setSubmitResult(data);
        setStep('result');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      setFormError('Lỗi kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setAnswers(Array(CHRISTMAS_QUIZ_QUESTIONS.length).fill(-1));
    setCurrentIdx(0);
    setShowHint(false);
    setSubmitResult(null);
    setFormError('');
    setStep('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildFacebookComment = () => {
    if (!submitResult) return '';
    const displayWho = [christianName.trim(), fullName.trim()].filter(Boolean).join(' ');
    if (submitResult.entryCode) {
      return `${displayWho} đã hoàn thành Hành Trình Sao Bê-lem (${submitResult.score}/${submitResult.total} câu) trên VERIDU! Mã dự thưởng: ${submitResult.entryCode} — Chúc quý cộng đoàn Mùa Giáng Sinh Thánh Đức và Bình An!`;
    }
    return `Chúc quý cộng đoàn Mùa Giáng Sinh Thánh Đức và Bình An!`;
  };

  const handleCopyComment = async () => {
    try {
      await navigator.clipboard.writeText(buildFacebookComment());
      setCopiedComment(true);
      setTimeout(() => setCopiedComment(false), 2500);
    } catch {}
  };

  const handleCopyCode = async () => {
    if (!submitResult?.entryCode) return;
    try {
      await navigator.clipboard.writeText(submitResult.entryCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {}
  };

  const handleDownloadCard = () => {
    if (!cardDataUrl) return;
    const a = document.createElement('a');
    a.href = cardDataUrl;
    a.download = `Thiep-Giang-Sinh-VERIDU-${submitResult?.entryCode || '2026'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const currentQuestion = CHRISTMAS_QUIZ_QUESTIONS[currentIdx];
  const answeredCount = answers.filter((a) => a >= 0).length;

  return (
    <div className="min-h-screen bg-[#0B1120] text-stone-100 pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle golden starlight ambiance */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 12%, rgba(216, 167, 78, 0.2), transparent 40%), radial-gradient(circle at 82% 85%, rgba(230, 190, 108, 0.14), transparent 45%)',
        }}
      />

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-8">
        {/* Back link */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[#E6BE6C] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về Trang Chủ VERIDU</span>
          </Link>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#E6BE6C]/85">
            NOEL 2026 · CRUX VERITATIS
          </span>
        </div>

        {/* Notice pointing to active Jan 1, 2027 Marian Giveaway */}
        <div className="rounded-2xl border border-blue-400/45 bg-blue-950/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-serif text-blue-100 leading-relaxed">
            <strong className="text-[#E6BE6C]">Chương trình đang mở thưởng:</strong>{' '}
            Đố Vui <strong>Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027)</strong> — 06 quà lưu niệm Công giáo, hạn chót 23:59 ngày 01/01/2027!
          </div>
          <Link
            href="/me-thien-chua"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#0B1020] font-playfair font-bold text-xs uppercase tracking-wider whitespace-nowrap"
          >
            <span>Tham Gia 01/01</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* ── HERO BANNER ── */}
        <header className="rounded-3xl border border-[#D8A74E]/40 bg-gradient-to-b from-[#172242]/95 via-[#111933]/95 to-[#0D1326]/95 p-7 sm:p-10 text-center shadow-2xl space-y-5 relative overflow-hidden">
          <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#D8A74E]/15" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-center gap-3 text-[#E6BE6C]">
              <VeriduStarIcon className="w-7 h-7 drop-shadow-[0_0_12px_rgba(230,190,108,0.6)]" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-[0.24em]">
                Minigame Mùa Giáng Sinh 2026
              </span>
              <VeriduStarIcon className="w-7 h-7 drop-shadow-[0_0_12px_rgba(230,190,108,0.6)]" />
            </div>

            <h1 className="font-playfair font-black text-3xl sm:text-5xl text-[#FAF0D7] tracking-tight leading-tight">
              Hành Trình Sao Bê-lem
            </h1>
            <p className="font-serif text-sm sm:text-base text-stone-300 max-w-2xl mx-auto leading-relaxed">
              Đố vui <strong className="text-[#FAF0D7]">5 câu Kinh Thánh &amp; Giáo Lý Mùa Giáng Sinh</strong> — Nhận ngay <strong className="text-[#E6BE6C]">Thiệp Giáng Sinh in Tên Thánh riêng</strong> và <strong className="text-[#E6BE6C]">Mã Dự Thưởng</strong> quay số 6 phần quà lưu niệm Công giáo.
            </p>

            {/* Live Countdown or Christmas Greeting */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#090E1C]/85 border border-[#D8A74E]/40 text-xs font-mono text-[#FAF0D7]">
              {countdown.ready && countdown.isArrived ? (
                <>
                  <VeriduCrossIcon className="w-3.5 h-3.5 text-[#E6BE6C]" />
                  <span>Gloria in Excelsis Deo — Chúc Mừng Đại Lễ Chúa Giáng Sinh!</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#E6BE6C]" />
                  <span>Đếm ngược Đêm Giáng Sinh 25/12:</span>
                  <strong className="text-[#E6BE6C] tabular-nums">{countdown.text}</strong>
                </>
              )}
            </div>
          </div>
        </header>

        {/* ── INTRO STEP: PRIZES, FACEBOOK RULES & ENTRY FORM ── */}
        {step === 'intro' && (
          <div className="space-y-6">
            {/* Prize Structure */}
            <section className="rounded-3xl border border-[#D8A74E]/30 bg-[#111933]/90 p-6 sm:p-8 space-y-5 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <h2 className="font-playfair font-bold text-xl text-[#FAF0D7] flex items-center gap-2">
                  <Gift className="w-5 h-5 text-[#E6BE6C]" />
                  <span>Cơ Cấu 6 Phần Quà Lưu Niệm Công Giáo</span>
                </h2>
                <span className="text-xs font-mono text-[#E6BE6C]">
                  Hạn chót: {CHRISTMAS_GIVEAWAY_DEADLINE_TEXT}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {CHRISTMAS_PRIZES.map((p) => {
                  const styleMap = {
                    gold: 'border-amber-400/60 bg-amber-500/12 text-amber-200',
                    silver: 'border-slate-300/45 bg-slate-300/10 text-slate-100',
                    bronze: 'border-orange-400/45 bg-orange-500/10 text-orange-200',
                    emerald: 'border-emerald-400/45 bg-emerald-500/10 text-emerald-200',
                  };
                  return (
                    <div
                      key={p.rank}
                      className={`rounded-2xl border p-4 space-y-1.5 ${styleMap[p.accent]}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-playfair font-black text-base">{p.rank}</span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black/25">
                          {p.quantity}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-200/90 leading-relaxed">
                        {p.reward}
                      </p>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs font-serif text-stone-400 leading-relaxed">
                Điều kiện dự thưởng hợp lệ: Trả lời đúng tối thiểu <strong className="text-[#FAF0D7]">{CHRISTMAS_GIVEAWAY_PASS_SCORE}/5 câu</strong>, Like &amp; Share bài đăng Facebook ở chế độ công khai, bình luận <strong className="text-[#E6BE6C]">Mã Dự Thưởng</strong> kèm tag 2 người bạn. Công bố kết quả vào <strong className="text-[#FAF0D7]">{CHRISTMAS_GIVEAWAY_ANNOUNCE_TEXT}</strong>.
              </p>
            </section>

            {/* 3-Step Flow */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  num: '01',
                  title: 'Like & Share Facebook',
                  desc: 'Thả tim/Like và Chia sẻ bài phát động Minigame của Fanpage VERIDU ở chế độ Công khai.',
                },
                {
                  num: '02',
                  title: 'Vượt 5 Câu Đố Giáng Sinh',
                  desc: 'Trả lời 5 câu Kinh Thánh & Giáo Lý chuẩn mực (mỗi câu có gợi ý) để nhận mã NOEL-XXXX.',
                },
                {
                  num: '03',
                  title: 'Bình Luận Mã & Nhận Thiệp',
                  desc: 'Sao chép mã bình luận lại dưới bài Facebook (tag 2 bạn bè) và tải Thiệp Giáng Sinh in tên riêng.',
                },
              ].map((s) => (
                <div
                  key={s.num}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-2"
                >
                  <span className="text-xs font-mono font-black text-[#E6BE6C] tracking-widest">
                    BƯỚC {s.num}
                  </span>
                  <h3 className="font-playfair font-bold text-base text-[#FAF0D7]">
                    {s.title}
                  </h3>
                  <p className="text-xs font-serif text-stone-400 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            {/* Entry Form */}
            <form
              onSubmit={handleStart}
              className="rounded-3xl border border-[#D8A74E]/40 bg-[#121B36]/95 p-6 sm:p-8 shadow-2xl space-y-5"
            >
              <div className="space-y-1">
                <h2 className="font-playfair font-bold text-xl text-[#FAF0D7] flex items-center gap-2">
                  <User className="w-5 h-5 text-[#E6BE6C]" />
                  <span>Thông Tin Ghi Danh &amp; In Lên Thiệp Giáng Sinh</span>
                </h2>
                <p className="text-xs font-serif text-stone-400">
                  Không cần tạo tài khoản. Nếu đã đăng nhập VERIDU, bạn sẽ được cộng thêm +200 Manna và huy hiệu Ngôi Sao Bê-lem 2026!
                </p>
              </div>

              {formError && (
                <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-serif">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-serif font-bold text-stone-300">
                    Tên Thánh (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={christianName}
                    onChange={(e) => setChristianName(e.target.value)}
                    placeholder="VD: Giuse, Maria, Phêrô..."
                    className="w-full rounded-2xl bg-[#090E1C] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-serif font-bold text-stone-300">
                    Họ và Tên *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn An"
                    className="w-full rounded-2xl bg-[#090E1C] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-serif font-bold text-stone-300">
                    Tên Tài Khoản Facebook *
                  </label>
                  <input
                    type="text"
                    required
                    value={facebookName}
                    onChange={(e) => setFacebookName(e.target.value)}
                    placeholder="Tên hiển thị Facebook khi bình luận"
                    className="w-full rounded-2xl bg-[#090E1C] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-serif font-bold text-stone-300">
                    Giáo Xứ / Giáo Phận (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={parishDiocese}
                    onChange={(e) => setParishDiocese(e.target.value)}
                    placeholder="VD: Gx. Tân Định, TGP Sài Gòn"
                    className="w-full rounded-2xl bg-[#090E1C] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D8A74E] to-[#C29038] hover:from-[#E6BE6C] hover:to-[#D8A74E] text-[#0B1020] font-playfair font-black text-sm sm:text-base uppercase tracking-wider shadow-xl transition hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Bắt Đầu 5 Câu Đố Giáng Sinh</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ── QUIZ STEP: 5 INTERACTIVE QUESTIONS ── */}
        {step === 'quiz' && currentQuestion && (
          <div className="rounded-3xl border border-[#D8A74E]/40 bg-[#121B36]/95 p-6 sm:p-8 shadow-2xl space-y-6">
            {/* Progress Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#E6BE6C] font-bold">
                  CÂU {currentQuestion.order} / {CHRISTMAS_QUIZ_QUESTIONS.length}
                </span>
                <span className="text-stone-400">
                  Đã chọn {answeredCount}/{CHRISTMAS_QUIZ_QUESTIONS.length}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#D8A74E] to-[#FAF0D7] transition-all duration-300"
                  style={{
                    width: `${((currentIdx + 1) / CHRISTMAS_QUIZ_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>
              <div className="flex gap-2 justify-center">
                {CHRISTMAS_QUIZ_QUESTIONS.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setShowHint(false);
                    }}
                    className={`w-8 h-8 rounded-lg font-mono text-xs font-bold border transition cursor-pointer ${
                      idx === currentIdx
                        ? 'bg-[#D8A74E] text-[#0B1020] border-[#FAF0D7]'
                        : answers[idx] >= 0
                          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                          : 'bg-white/5 text-stone-400 border-white/10 hover:border-[#D8A74E]/40'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Text */}
            <div className="space-y-3 pt-2">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-[#E6BE6C]">
                <VeriduScriptureIcon className="w-3.5 h-3.5" />
                <span>{currentQuestion.scriptureRef} · {currentQuestion.cccRef}</span>
              </div>
              <h2 className="font-playfair font-bold text-xl sm:text-2xl text-[#FAF0D7] leading-snug">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const selected = answers[currentIdx] === idx;
                const letter = ['A', 'B', 'C', 'D'][idx];
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                      selected
                        ? 'bg-[#D8A74E]/22 border-[#E6BE6C] text-[#FAF0D7] shadow-[0_0_20px_rgba(230,190,108,0.2)]'
                        : 'bg-[#090E1C]/80 border-white/12 text-stone-200 hover:border-[#D8A74E]/50 hover:bg-[#162142]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'bg-[#E6BE6C] text-[#0B1020] border-[#FAF0D7]'
                          : 'bg-white/5 text-[#E6BE6C] border-[#D8A74E]/35'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="font-serif text-sm sm:text-base leading-relaxed pt-0.5">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Hint Box */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[#E6BE6C] hover:underline cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{showHint ? 'Ẩn gợi ý Kinh Thánh' : 'Xem gợi ý Kinh Thánh & Giáo Lý'}</span>
              </button>
              {showHint && (
                <div className="mt-2.5 p-4 rounded-2xl bg-[#090E1C]/85 border border-[#D8A74E]/30 text-xs font-serif text-stone-300 space-y-2">
                  <p>{currentQuestion.hintText}</p>
                  <Link
                    href={currentQuestion.readMoreHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#E6BE6C] font-bold hover:underline"
                  >
                    <span>{currentQuestion.readMoreLabel} (mở tab mới)</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </div>

            {formError && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-serif">
                {formError}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => {
                  setCurrentIdx((i) => Math.max(0, i - 1));
                  setShowHint(false);
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-serif font-bold text-stone-200 disabled:opacity-40 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Câu Trước</span>
              </button>

              {currentIdx < CHRISTMAS_QUIZ_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIdx((i) => i + 1);
                    setShowHint(false);
                  }}
                  className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#0B1020] text-xs font-playfair font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Câu Tiếp Theo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting || answeredCount < CHRISTMAS_QUIZ_QUESTIONS.length}
                  onClick={handleSubmitQuiz}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#D8A74E] to-[#C29038] hover:from-[#E6BE6C] hover:to-[#D8A74E] text-[#0B1020] text-xs sm:text-sm font-playfair font-black uppercase tracking-wider disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang Chấm Điểm &amp; Tạo Mã...</span>
                    </>
                  ) : (
                    <>
                      <Award className="w-4 h-4" />
                      <span>Nộp Bài &amp; Nhận Mã Dự Thưởng</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── RESULT STEP: ENTRY CODE, FACEBOOK COMMENT COPY & CARD DOWNLOAD ── */}
        {step === 'result' && submitResult && (
          <div className="space-y-6">
            {/* Result Summary Card */}
            <section className="rounded-3xl border border-[#D8A74E]/50 bg-gradient-to-b from-[#1A2547] to-[#0E152B] p-7 sm:p-9 text-center space-y-5 shadow-2xl">
              <div className="flex items-center justify-center gap-3 text-[#E6BE6C]">
                <VeriduCrownIcon className="w-8 h-8" />
                <VeriduMangerIcon className="w-9 h-9" />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#E6BE6C]">
                  {submitResult.passed
                    ? 'HOÀN THÀNH XUẤT SẮC HÀNH TRÌNH SAO BÊ-LEM'
                    : 'CỐ GẮNG THÊM MỘT CHÚT NỮA NHÉ!'}
                </span>
                <h2 className="font-playfair font-black text-3xl sm:text-4xl text-[#FAF0D7]">
                  Điểm số của bạn: {submitResult.score} / {submitResult.total}
                </h2>
                {submitResult.bonusAwarded && (
                  <p className="text-xs font-serif text-emerald-300 font-bold">
                    Đã cộng +200 Manna và mở khóa huy hiệu “Ngôi Sao Bê-lem 2026” vào tài khoản VERIDU của bạn!
                  </p>
                )}
              </div>

              {submitResult.entryCode ? (
                <div className="max-w-md mx-auto rounded-2xl bg-[#090E1C] border-2 border-[#E6BE6C]/70 p-5 space-y-3">
                  <span className="block text-[11px] font-mono uppercase tracking-[0.18em] text-[#E6BE6C]">
                    Mã Dự Thưởng Cá Nhân Của Bạn
                  </span>
                  <div className="flex items-center justify-center gap-3">
                    <span className="font-mono font-black text-3xl sm:text-4xl text-white tracking-widest">
                      {submitResult.entryCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-2 rounded-xl bg-white/10 hover:bg-[#D8A74E]/25 text-[#E6BE6C] transition cursor-pointer"
                      title="Sao chép mã"
                    >
                      {copiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] font-serif text-stone-400">
                    {submitResult.eligibleForDraw
                      ? `Hợp lệ tham gia quay số 6 phần quà lưu niệm Công giáo (hạn chót ${CHRISTMAS_GIVEAWAY_DEADLINE_TEXT}).`
                      : 'Đợt quay số đã hết hạn ngày 27/12/2026 — bạn vẫn được tải Thiệp Giáng Sinh kỷ niệm miễn phí!'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm font-serif text-stone-300">
                    Bạn cần trả lời đúng tối thiểu <strong className="text-[#E6BE6C]">{CHRISTMAS_GIVEAWAY_PASS_SCORE}/5 câu</strong> để nhận Mã Dự Thưởng. Hãy xem giải thích bên dưới và thử lại ngay nhé!
                  </p>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#0B1020] font-playfair font-black text-xs uppercase tracking-wider cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Thử Lại Để Nhận Mã Dự Thưởng</span>
                  </button>
                </div>
              )}

              {/* Facebook Action Box */}
              {submitResult.entryCode && (
                <div className="max-w-xl mx-auto pt-3 space-y-3">
                  <div className="rounded-2xl bg-white/[0.04] border border-white/12 p-4 text-left text-xs font-serif text-stone-200 leading-relaxed">
                    {buildFacebookComment()}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleCopyComment}
                      className="py-3.5 px-5 rounded-2xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#0B1020] font-playfair font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copiedComment ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedComment ? 'Đã Sao Chép Bình Luận!' : 'Sao Chép Bình Luận Facebook'}</span>
                    </button>
                    <a
                      href={CHRISTMAS_HERO_CONFIG.facebookPostUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-playfair font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Mở Facebook Dán Bình Luận</span>
                    </a>
                  </div>
                </div>
              )}
            </section>

            {/* Personalized Downloadable Christmas Card Preview */}
            {cardDataUrl && (
              <section className="rounded-3xl border border-[#D8A74E]/35 bg-[#111933]/90 p-6 sm:p-8 space-y-5 shadow-xl text-center">
                <div className="space-y-1">
                  <h3 className="font-playfair font-bold text-xl text-[#FAF0D7]">
                    Thiệp Giáng Sinh Cá Nhân Hóa Của Bạn
                  </h3>
                  <p className="text-xs font-serif text-stone-400">
                    Tải về để chia sẻ lên Facebook Story hoặc gửi lời chúc bình an tới người thân và cộng đoàn.
                  </p>
                </div>

                <div className="max-w-sm mx-auto rounded-2xl overflow-hidden border border-[#D8A74E]/45 shadow-2xl">
                  <img
                    src={cardDataUrl}
                    alt="Thiệp Giáng Sinh VERIDU"
                    className="w-full h-auto block"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-playfair font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải Ảnh Thiệp Giáng Sinh (.PNG)</span>
                </button>
              </section>
            )}

            {/* Answer Key & Scripture Explanations */}
            <section className="rounded-3xl border border-white/10 bg-[#111933]/85 p-6 sm:p-8 space-y-5 shadow-xl">
              <h3 className="font-playfair font-bold text-xl text-[#FAF0D7]">
                Đáp Án &amp; Chú Giải Kinh Thánh – Giáo Lý
              </h3>
              <div className="space-y-4">
                {submitResult.results.map((r, idx) => {
                  const q = CHRISTMAS_QUIZ_QUESTIONS[idx];
                  return (
                    <div
                      key={r.id}
                      className={`rounded-2xl border p-5 space-y-2 ${
                        r.isCorrect
                          ? 'bg-emerald-500/8 border-emerald-400/35'
                          : 'bg-rose-500/8 border-rose-400/35'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-playfair font-bold text-sm sm:text-base text-[#FAF0D7]">
                          Câu {r.order}: {q.question}
                        </h4>
                        {r.isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs font-serif text-emerald-300">
                        Đáp án đúng: <strong>{q.options[r.correctIndex]}</strong> ({r.scriptureRef} · {r.cccRef})
                      </p>
                      <p className="text-xs font-serif text-stone-300 leading-relaxed">
                        {r.explanation}
                      </p>
                      <Link
                        href={r.readMoreHref}
                        className="inline-flex items-center gap-1 text-xs font-serif font-bold text-[#E6BE6C] hover:underline pt-1"
                      >
                        <span>{r.readMoreLabel}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
