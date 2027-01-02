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
  Trophy,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import {
  VeriduCrossIcon,
  VeriduCrownIcon,
  VeriduScriptureIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import {
  MARIAN_ANNOUNCE_TEXT,
  MARIAN_CAMPAIGN_SLUG,
  MARIAN_DEADLINE_TEXT,
  MARIAN_PASS_SCORE,
  MARIAN_PRIZES_SUMMARY,
  MARIAN_QUIZ_QUESTIONS,
  MARIAN_TARGET_ISO_UTC,
  type MarianBlessingVerse,
} from '@/config/marianQuizData';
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
  alreadyRegistered?: boolean;
  entryCode: string | null;
  facebookPostUrl?: string;
  bonusAwarded?: boolean;
  blessingVerse: MarianBlessingVerse;
  results: QuizResultItem[];
}

interface PublicWinnerRow {
  id: string;
  prize_order: number;
  prize_rank: string;
  entry_code: string;
  winner_display_name: string;
  winner_facebook_name: string;
  winner_parish?: string;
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

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function MarianQuizGame() {
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [christianName, setChristianName] = useState('');
  const [fullName, setFullName] = useState('');
  const [facebookName, setFacebookName] = useState('');
  const [parishDiocese, setParishDiocese] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>(
    Array(MARIAN_QUIZ_QUESTIONS.length).fill(-1)
  );
  const [showHint, setShowHint] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResponse | null>(null);
  const [copiedComment, setCopiedComment] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [cardDataUrl, setCardDataUrl] = useState('');
  const [facebookPostUrl, setFacebookPostUrl] = useState(
    'https://www.facebook.com/veridu.net/posts/pfbid0pY94mdcuYg3gNmSmnRzSt6CK4VttKhTTQHSuBpVLnfPxPpYp6wiX5UiQLyPsJyc9l'
  );
  const [liveStats, setLiveStats] = useState({ totalEntries: 0, eligibleEntries: 0 });
  const [winners, setWinners] = useState<PublicWinnerRow[]>([]);
  const [hasPendingWinners, setHasPendingWinners] = useState(false);
  const [resultsPublishAt, setResultsPublishAt] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<{
    ready: boolean;
    isArrived: boolean;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  }>({ ready: false, isArrived: false, days: '--', hours: '--', minutes: '--', seconds: '--' });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const u = getStoredUser();
    if (u) {
      setChristianName(u.christianName || '');
      setFullName(u.displayName || u.fullName || '');
      setFacebookName(u.displayName || u.fullName || '');
      const loc = [u.parish, u.diocese].filter(Boolean).join(', ');
      if (loc) setParishDiocese(loc);
    }

    // Load live campaign config, participant count & public winner board
    let active = true;
    let revealTimer: ReturnType<typeof setTimeout> | null = null;
    const loadPublicState = () => {
      fetch(`/api/giveaway/public?campaign=${encodeURIComponent(MARIAN_CAMPAIGN_SLUG)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!active || !data?.success) return;
          if (data.campaign?.facebook_post_url) {
            setFacebookPostUrl(data.campaign.facebook_post_url);
          }
          if (data.stats) {
            setLiveStats(data.stats);
          }
          if (Array.isArray(data.winners)) {
            setWinners(data.winners);
          }
          setHasPendingWinners(Boolean(data.hasPendingWinners));
          setResultsPublishAt(data.resultsPublishAt || null);

          if (!data.resultsPublished && data.resultsPublishAt) {
            const delayMs = new Date(data.resultsPublishAt).getTime() - Date.now() + 1500;
            if (delayMs > 0 && delayMs <= 12 * 3600 * 1000) {
              if (revealTimer) clearTimeout(revealTimer);
              revealTimer = setTimeout(loadPublicState, delayMs);
            }
          }
        })
        .catch(() => {});
    };
    loadPublicState();

    const targetMs = new Date(MARIAN_TARGET_ISO_UTC).getTime();
    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdown({
          ready: true,
          isArrived: true,
          days: '00',
          hours: '00',
          minutes: '00',
          seconds: '00',
        });
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      const d = Math.floor(totalSec / 86400);
      const h = Math.floor((totalSec % 86400) / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      setCountdown({
        ready: true,
        isArrived: false,
        days: String(d).padStart(2, '0'),
        hours: String(h).padStart(2, '0'),
        minutes: String(m).padStart(2, '0'),
        seconds: String(s).padStart(2, '0'),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => {
      active = false;
      clearInterval(timer);
      if (revealTimer) clearTimeout(revealTimer);
    };
  }, []);

  // Personalized downloadable Marian & New Year 2027 PNG Card
  useEffect(() => {
    if (!submitResult || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;

    // Marian Sapphire Blue background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#071226');
    bg.addColorStop(0.5, '#122650');
    bg.addColorStop(1, '#071022');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Golden heavenly halo behind crown/star
    const halo = ctx.createRadialGradient(W / 2, 230, 12, W / 2, 230, 340);
    halo.addColorStop(0, 'rgba(230, 190, 108, 0.44)');
    halo.addColorStop(0.45, 'rgba(147, 197, 253, 0.16)');
    halo.addColorStop(1, 'rgba(147, 197, 253, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, 620);

    // Golden double liturgical border
    ctx.strokeStyle = 'rgba(230, 190, 108, 0.72)';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = 'rgba(230, 190, 108, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, 66, W - 132, H - 132);

    // 12 Subtle Marian Stars Arc (Rev 12:1 crown of twelve stars)
    ctx.fillStyle = '#FAF0D7';
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 - Math.PI / 2;
      const sx = W / 2 + Math.cos(angle) * 112;
      const sy = 230 + Math.sin(angle) * 112;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center Marian Monogram / Star
    ctx.save();
    ctx.translate(W / 2, 230);
    ctx.strokeStyle = 'rgba(230, 190, 108, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FAF0D7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 58px "Times New Roman", "Noto Serif", serif';
    ctx.fillText('M', 0, -4);
    ctx.font = 'bold 26px "Times New Roman", serif';
    ctx.fillStyle = '#E6BE6C';
    ctx.fillText('✝', 0, 32);
    ctx.restore();

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E6BE6C';
    ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('LỄ ĐỨC MARIA, MẸ THIÊN CHÚA · 01/01/2027', W / 2, 392);

    ctx.fillStyle = '#FAF0D7';
    ctx.font = 'italic bold 60px "Times New Roman", "Noto Serif", serif';
    ctx.fillText('Sancta Maria, Mater Dei', W / 2, 468);

    ctx.fillStyle = 'rgba(230, 190, 108, 0.92)';
    ctx.font = '27px "Times New Roman", "Noto Serif", serif';
    ctx.fillText('Chúc Mừng Năm Mới 2027 — Tràn Đầy Bình An', W / 2, 518);

    // Divider
    ctx.strokeStyle = 'rgba(230, 190, 108, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 560);
    ctx.lineTo(W / 2 + 140, 560);
    ctx.stroke();

    // Recipient name
    const displayFull =
      [christianName.trim(), fullName.trim()].filter(Boolean).join(' ') || 'Bạn Hữu VERIDU';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.font = '20px "Segoe UI", Arial, sans-serif';
    ctx.fillText('KÍNH CHÚC BÌNH AN & PHƯỚC LÀNH NĂM MỚI ĐẾN', W / 2, 622);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px "Times New Roman", "Noto Serif", serif';
    wrapCanvasText(ctx, displayFull, W / 2, 692, W - 200, 62);

    // Scripture Blessing Box
    const boxX = 110;
    const boxY = 775;
    const boxW = W - 220;
    const boxH = 265;
    ctx.fillStyle = 'rgba(7, 16, 34, 0.78)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = 'rgba(230, 190, 108, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = '#F5E6C8';
    ctx.font = 'italic 32px "Times New Roman", "Noto Serif", serif';
    const nextY = wrapCanvasText(
      ctx,
      `“${submitResult.blessingVerse.text}”`,
      W / 2,
      852,
      boxW - 96,
      44
    );
    ctx.fillStyle = '#E6BE6C';
    ctx.font = 'bold 23px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`— ${submitResult.blessingVerse.ref}`, W / 2, Math.min(nextY + 22, boxY + boxH - 32));

    // Entry Code Badge
    if (submitResult.entryCode) {
      ctx.fillStyle = 'rgba(230, 190, 108, 0.18)';
      ctx.fillRect(W / 2 - 235, 1086, 470, 68);
      ctx.strokeStyle = '#E6BE6C';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 235, 1086, 470, 68);
      ctx.fillStyle = '#FAF0D7';
      ctx.font = 'bold 28px "Consolas", "Courier New", monospace';
      ctx.fillText(`MÃ DỰ THƯỞNG: ${submitResult.entryCode}`, W / 2, 1130);
    }

    // Footer
    ctx.fillStyle = 'rgba(230, 190, 108, 0.92)';
    ctx.font = 'bold 27px "Times New Roman", "Noto Serif", serif';
    ctx.fillText('VERIDU · Năm Mới Trong Tình Yêu Mẹ Maria', W / 2, 1226);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.font = '19px "Segoe UI", Arial, sans-serif';
    ctx.fillText('www.cruxveritatis.org/me-thien-chua', W / 2, 1262);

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
      const res = await fetch('/api/giveaway/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          campaignSlug: MARIAN_CAMPAIGN_SLUG,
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
        if (data.facebookPostUrl) setFacebookPostUrl(data.facebookPostUrl);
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
    setAnswers(Array(MARIAN_QUIZ_QUESTIONS.length).fill(-1));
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
      return `${displayWho} đã hoàn thành Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (${submitResult.score}/${submitResult.total} câu) trên VERIDU! Mã dự thưởng: ${submitResult.entryCode} — Kính chúc quý cộng đoàn Năm Mới 2027 Bình An trong tình yêu Mẹ Maria!`;
    }
    return 'Kính chúc quý cộng đoàn Năm Mới 2027 Bình An trong tình yêu Đức Maria, Mẹ Thiên Chúa!';
  };

  const handleCopyComment = async () => {
    const ok = await copyTextSafely(buildFacebookComment());
    if (ok) {
      setCopiedComment(true);
      setTimeout(() => setCopiedComment(false), 2500);
    }
  };

  const handleCopyCode = async () => {
    if (!submitResult?.entryCode) return;
    const ok = await copyTextSafely(submitResult.entryCode);
    if (ok) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleDownloadCard = () => {
    if (!cardDataUrl) return;
    const a = document.createElement('a');
    a.href = cardDataUrl;
    a.download = `Thiep-Me-Thien-Chua-2027-${submitResult?.entryCode || 'VERIDU'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const currentQuestion = MARIAN_QUIZ_QUESTIONS[currentIdx];
  const answeredCount = answers.filter((a) => a >= 0).length;

  return (
    <div className="min-h-screen bg-[#081226] text-stone-100 pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Marian Sapphire & Starlight Glow */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 10%, rgba(59, 130, 246, 0.22), transparent 44%), radial-gradient(circle at 82% 80%, rgba(230, 190, 108, 0.16), transparent 46%)',
        }}
      />

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-8">
        {/* Top nav bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[#E6BE6C] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về Trang Chủ VERIDU</span>
          </Link>
          <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-blue-200/90">
            <Users className="w-3.5 h-3.5 text-[#E6BE6C]" />
            <span>{liveStats.eligibleEntries} mã đã ghi danh</span>
          </span>
        </div>

        {/* ── HERO BANNER ── */}
        <header className="rounded-3xl border border-[#E6BE6C]/45 bg-gradient-to-b from-[#132650]/95 via-[#0F1E3F]/95 to-[#0B152C]/95 p-7 sm:p-10 text-center shadow-2xl space-y-5 relative overflow-hidden">
          <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#E6BE6C]/18" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-center gap-3 text-[#E6BE6C]">
              <VeriduStarIcon className="w-7 h-7 drop-shadow-[0_0_14px_rgba(230,190,108,0.65)]" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-[0.22em]">
                Minigame Đầu Năm Mới · 01/01/2027
              </span>
              <VeriduStarIcon className="w-7 h-7 drop-shadow-[0_0_14px_rgba(230,190,108,0.65)]" />
            </div>

            <h1 className="font-display font-black text-3xl sm:text-5xl text-[#FAF0D7] tracking-tight leading-tight">
              Đức Maria, Mẹ Thiên Chúa
            </h1>
            <p className="font-serif italic text-xs sm:text-sm uppercase tracking-[0.16em] text-blue-200">
              Sancta Maria, Mater Dei · Theotokos
            </p>
            <p className="font-serif text-sm sm:text-base text-stone-300 max-w-2xl mx-auto leading-relaxed">
              Đố vui <strong className="text-[#FAF0D7]">5 câu về đặc ân, tín điều &amp; Kinh Thánh xoay quanh Đức Mẹ</strong> — Nhận ngay <strong className="text-[#E6BE6C]">Thiệp Năm Mới 2027 in Tên Thánh riêng</strong> và <strong className="text-[#E6BE6C]">Mã Dự Thưởng MARIA-XXXX</strong> quay số 06 phần quà lưu niệm Công giáo.
            </p>

            {/* Live Countdown to 01/01/2027 */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#071022]/90 border border-[#E6BE6C]/45 text-xs font-mono text-[#FAF0D7]">
              {countdown.ready && countdown.isArrived ? (
                <>
                  <VeriduCrossIcon className="w-3.5 h-3.5 text-[#E6BE6C]" />
                  <span>Chúc Mừng Đại Lễ Đức Maria, Mẹ Thiên Chúa &amp; Năm Mới 2027!</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#E6BE6C]" />
                  <span>Đếm ngược Lễ Mẹ Thiên Chúa 01/01/2027:</span>
                  <strong className="text-[#E6BE6C] tabular-nums">
                    {countdown.days} ngày {countdown.hours}:{countdown.minutes}:{countdown.seconds}
                  </strong>
                </>
              )}
            </div>
          </div>
        </header>

        {/* ── PUBLIC OFFICIAL WINNER BOARD (shown automatically once Admin draws!) ── */}
        {winners.length > 0 && (
          <section className="rounded-3xl border-2 border-[#E6BE6C]/60 bg-gradient-to-b from-[#1B2B54] to-[#0E1A36] p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-2 text-[#E6BE6C] text-xs font-mono font-bold uppercase tracking-[0.18em]">
                <Trophy className="w-4 h-4" />
                <span>Bảng Vàng Trúng Thưởng Chính Thức</span>
              </div>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#FAF0D7]">
                Chúc Mừng {String(winners.length).padStart(2, '0')} Thành Viên May Mắn!
              </h2>
              <p className="text-xs font-serif text-stone-300">
                Quay số ngẫu nhiên công khai từ hệ thống VERIDU. Quý anh chị có tên vui lòng Inbox Fanpage VERIDU trong vòng 72 giờ để xác nhận nhận quà.
              </p>
            </div>
            <div
              className={
                winners.length === 4
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
              }
            >
              {winners.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-[#E6BE6C]/40 bg-[#091328]/85 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-display font-black text-[#E6BE6C]">
                      {w.prize_rank}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E6BE6C]/20 text-[#FAF0D7] font-mono text-[10px] font-bold whitespace-nowrap">
                      {w.entry_code}
                    </span>
                  </div>
                  <div className="font-serif font-bold text-sm text-white truncate">
                    {w.winner_facebook_name}
                  </div>
                  <div className="text-[11px] font-serif text-stone-400 truncate">
                    {w.winner_display_name}
                    {w.winner_parish ? ` · ${w.winner_parish}` : ''}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── EMBARGO NOTICE (shown between early draw & 20:00 reveal) ── */}
        {winners.length === 0 && hasPendingWinners && (
          <section className="rounded-3xl border border-[#E6BE6C]/50 bg-gradient-to-b from-[#172850] to-[#0E1A36] p-6 sm:p-7 text-center shadow-xl space-y-2.5">
            <div className="inline-flex items-center gap-2 text-[#E6BE6C] text-xs font-mono font-bold uppercase tracking-[0.18em]">
              <Clock className="w-4 h-4" />
              <span>Đã Hoàn Tất Quay Số — Chờ Giờ Công Bố</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#FAF0D7]">
              Công Bố Lúc 20:00 Tối Nay (02/01/2027)
            </h2>
            <p className="text-xs sm:text-sm font-serif text-stone-300 max-w-2xl mx-auto leading-relaxed">
              Hệ thống VERIDU đã hoàn tất quay số ngẫu nhiên công khai. Bảng Vàng Trúng Thưởng sẽ tự động mở hiển thị vào lúc{' '}
              <strong className="text-[#E6BE6C]">20:00 ngày 02/01/2027</strong>, đồng bộ cùng bài công bố trên Fanpage VERIDU.
            </p>
            {resultsPublishAt && (
              <p className="text-[11px] font-mono text-stone-400">
                Trang sẽ tự cập nhật khi đến giờ công bố (UTC+7).
              </p>
            )}
          </section>
        )}

        {/* ── INTRO STEP ── */}
        {step === 'intro' && (
          <div className="space-y-6">
            {/* Prize Cards */}
            <section className="rounded-3xl border border-[#E6BE6C]/35 bg-[#0F1E3F]/90 p-6 sm:p-8 space-y-5 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <h2 className="font-display font-bold text-xl text-[#FAF0D7] flex items-center gap-2">
                  <Gift className="w-5 h-5 text-[#E6BE6C]" />
                  <span>Cơ Cấu 06 Phần Quà Lưu Niệm Công Giáo</span>
                </h2>
                <span className="text-xs font-mono text-[#E6BE6C] whitespace-nowrap">
                  Hạn chót: 23:59 · 01/01/2027
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {MARIAN_PRIZES_SUMMARY.map((p) => {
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-black text-base leading-tight">
                          {p.rank}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black/30 whitespace-nowrap shrink-0">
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

              <p className="text-xs font-serif text-stone-300/90 leading-relaxed">
                Điều kiện dự thưởng hợp lệ: Trả lời đúng tối thiểu{' '}
                <strong className="text-[#FAF0D7]">{MARIAN_PASS_SCORE}/5 câu</strong>, Like &amp; Share
                bài đăng Facebook ở chế độ công khai, bình luận{' '}
                <strong className="text-[#E6BE6C]">Mã Dự Thưởng MARIA-XXXX</strong> kèm tag 2 người
                bạn trước <strong className="text-[#FAF0D7]">{MARIAN_DEADLINE_TEXT}</strong>. Quay
                số công khai và công bố vào{' '}
                <strong className="text-[#FAF0D7]">{MARIAN_ANNOUNCE_TEXT}</strong>.
              </p>

              <p className="text-xs font-serif text-amber-200/90 leading-relaxed bg-[#071022]/60 border border-[#E6BE6C]/25 rounded-xl px-4 py-2.5">
                <strong>Quy định chống trùng mã:</strong> Mỗi mã{' '}
                <strong className="font-mono text-[#E6BE6C]">MARIA-XXXX</strong> do hệ thống VERIDU
                cấp là duy nhất và gắn liền với tên tài khoản Facebook đã ghi danh. Nếu dưới bài
                viết Facebook xuất hiện nhiều bình luận trùng mã số, Ban Tổ Chức sẽ đối chiếu dữ
                liệu hệ thống và{' '}
                <strong>
                  ưu tiên tính cho người bình luận hợp lệ sớm nhất (không chỉnh sửa bình luận)
                </strong>
                .
              </p>
            </section>

            {/* 3-Step Flow */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  num: '01',
                  title: 'Like & Share Facebook',
                  desc: 'Thích và Chia sẻ bài phát động Minigame trên Fanpage VERIDU ở chế độ Công khai.',
                },
                {
                  num: '02',
                  title: 'Trả Lời 5 Câu Về Đức Mẹ',
                  desc: 'Khám phá đặc ân, tín điều & Lời Chúa về Đức Maria (mỗi câu có gợi ý) để nhận mã MARIA-XXXX.',
                },
                {
                  num: '03',
                  title: 'Bình Luận Mã & Nhận Thiệp',
                  desc: 'Sao chép mã dán lại dưới bài Facebook (tag 2 bạn bè) và tải Thiệp Năm Mới 2027 in tên riêng.',
                },
              ].map((s) => (
                <div
                  key={s.num}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-2"
                >
                  <span className="text-xs font-mono font-black text-[#E6BE6C] tracking-widest">
                    BƯỚC {s.num}
                  </span>
                  <h3 className="font-display font-bold text-base text-[#FAF0D7]">
                    {s.title}
                  </h3>
                  <p className="text-xs font-serif text-stone-400 leading-relaxed">{s.desc}</p>
                  {s.num === '01' && (
                    <a
                      href={facebookPostUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-serif font-bold transition shadow-sm"
                    >
                      <span>Mở bài viết Facebook</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>

            {/* Entry Form */}
            <form
              onSubmit={handleStart}
              className="rounded-3xl border border-[#E6BE6C]/45 bg-[#102044]/95 p-6 sm:p-8 shadow-2xl space-y-5"
            >
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl text-[#FAF0D7] flex items-center gap-2">
                  <User className="w-5 h-5 text-[#E6BE6C]" />
                  <span>Thông Tin Ghi Danh &amp; In Lên Thiệp Năm Mới 2027</span>
                </h2>
                <p className="text-xs font-serif text-stone-400">
                  Mỗi tài khoản Facebook được cấp 01 mã dự thưởng duy nhất. Nếu đã đăng nhập VERIDU, bạn nhận thêm +200 Manna và huy hiệu Theotokos 2027!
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
                    placeholder="VD: Maria, Giuse, Têrêsa..."
                    className="w-full rounded-2xl bg-[#071022] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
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
                    placeholder="Nguyễn Thị Maria"
                    className="w-full rounded-2xl bg-[#071022] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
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
                    placeholder="Đúng tên FB bạn sẽ bình luận"
                    className="w-full rounded-2xl bg-[#071022] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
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
                    className="w-full rounded-2xl bg-[#071022] border border-white/15 focus:border-[#E6BE6C] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D8A74E] to-[#C29038] hover:from-[#E6BE6C] hover:to-[#D8A74E] text-[#081226] font-display font-black text-sm sm:text-base uppercase tracking-wider shadow-xl transition hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Bắt Đầu 5 Câu Đố Về Đức Mẹ</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ── QUIZ STEP ── */}
        {step === 'quiz' && currentQuestion && (
          <div className="rounded-3xl border border-[#E6BE6C]/45 bg-[#102044]/95 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#E6BE6C] font-bold">
                  CÂU {currentQuestion.order} / {MARIAN_QUIZ_QUESTIONS.length}
                </span>
                <span className="text-stone-400">
                  Đã chọn {answeredCount}/{MARIAN_QUIZ_QUESTIONS.length}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#D8A74E] to-[#FAF0D7] transition-all duration-300"
                  style={{
                    width: `${((currentIdx + 1) / MARIAN_QUIZ_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>
              <div className="flex gap-2 justify-center">
                {MARIAN_QUIZ_QUESTIONS.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setShowHint(false);
                    }}
                    className={`w-8 h-8 rounded-lg font-mono text-xs font-bold border transition cursor-pointer ${
                      idx === currentIdx
                        ? 'bg-[#D8A74E] text-[#081226] border-[#FAF0D7]'
                        : answers[idx] >= 0
                          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                          : 'bg-white/5 text-stone-400 border-white/10 hover:border-[#E6BE6C]/45'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-[#E6BE6C]">
                <VeriduScriptureIcon className="w-3.5 h-3.5" />
                <span>
                  {currentQuestion.scriptureRef} · {currentQuestion.cccRef}
                </span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#FAF0D7] leading-snug">
                {currentQuestion.question}
              </h2>
            </div>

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
                        : 'bg-[#071022]/85 border-white/12 text-stone-200 hover:border-[#E6BE6C]/50 hover:bg-[#162B5A]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'bg-[#E6BE6C] text-[#081226] border-[#FAF0D7]'
                          : 'bg-white/5 text-[#E6BE6C] border-[#D8A74E]/40'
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
                <div className="mt-2.5 p-4 rounded-2xl bg-[#071022]/90 border border-[#E6BE6C]/30 text-xs font-serif text-stone-300 space-y-2">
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

              {currentIdx < MARIAN_QUIZ_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIdx((i) => i + 1);
                    setShowHint(false);
                  }}
                  className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#081226] text-xs font-display font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Câu Tiếp Theo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting || answeredCount < MARIAN_QUIZ_QUESTIONS.length}
                  onClick={handleSubmitQuiz}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#D8A74E] to-[#C29038] hover:from-[#E6BE6C] hover:to-[#D8A74E] text-[#081226] text-xs sm:text-sm font-display font-black uppercase tracking-wider disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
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

        {/* ── RESULT STEP ── */}
        {step === 'result' && submitResult && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-[#E6BE6C]/55 bg-gradient-to-b from-[#172C5C] to-[#0D1A38] p-7 sm:p-9 text-center space-y-5 shadow-2xl">
              <div className="flex items-center justify-center gap-3 text-[#E6BE6C]">
                <VeriduCrownIcon className="w-8 h-8" />
                <VeriduStarIcon className="w-9 h-9" />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#E6BE6C]">
                  {submitResult.passed
                    ? 'HOÀN THÀNH XUẤT SẮC ĐỐ VUI ĐỨC MARIA, MẸ THIÊN CHÚA'
                    : 'CỐ GẮNG THÊM MỘT CHÚT NỮA NHÉ!'}
                </span>
                <h2 className="font-display font-black text-3xl sm:text-4xl text-[#FAF0D7]">
                  Điểm số của bạn: {submitResult.score} / {submitResult.total}
                </h2>
                {submitResult.bonusAwarded && (
                  <p className="text-xs font-serif text-emerald-300 font-bold">
                    Đã cộng +200 Manna và mở khóa huy hiệu “Theotokos 2027” vào tài khoản VERIDU của bạn!
                  </p>
                )}
              </div>

              {submitResult.entryCode ? (
                <div className="max-w-md mx-auto rounded-2xl bg-[#071022] border-2 border-[#E6BE6C]/70 p-5 space-y-3">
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
                      {copiedCode ? (
                        <Check className="w-4 h-4 text-emerald-300" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] font-serif text-stone-300 leading-relaxed">
                    {submitResult.alreadyRegistered
                      ? 'Tên Facebook này đã được cấp mã dự thưởng trước đó. Hệ thống giữ nguyên mã hợp lệ đầu tiên để đảm bảo công bằng.'
                      : submitResult.eligibleForDraw
                        ? `Hợp lệ tham gia quay số 06 phần quà lưu niệm Công giáo (công bố ${MARIAN_ANNOUNCE_TEXT}).`
                        : 'Đợt quay số đã hết hạn ngày 01/01/2027 — bạn vẫn được tải Thiệp Chúc Mừng Năm Mới kỷ niệm!'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm font-serif text-stone-300">
                    Bạn cần trả lời đúng tối thiểu{' '}
                    <strong className="text-[#E6BE6C]">{MARIAN_PASS_SCORE}/5 câu</strong> để nhận Mã
                    Dự Thưởng. Hãy xem giải thích bên dưới và thử lại ngay nhé!
                  </p>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#081226] font-display font-black text-xs uppercase tracking-wider cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Thử Lại Để Nhận Mã Dự Thưởng</span>
                  </button>
                </div>
              )}

              {submitResult.entryCode && (
                <div className="max-w-xl mx-auto pt-3 space-y-3">
                  <div className="rounded-2xl bg-white/[0.04] border border-white/12 p-4 text-left text-xs font-serif text-stone-200 leading-relaxed">
                    {buildFacebookComment()}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleCopyComment}
                      className="py-3.5 px-5 rounded-2xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#081226] font-display font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copiedComment ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>
                        {copiedComment ? 'Đã Sao Chép Bình Luận!' : 'Sao Chép Bình Luận Facebook'}
                      </span>
                    </button>
                    <a
                      href={facebookPostUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-display font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Mở Facebook Dán Bình Luận</span>
                    </a>
                  </div>
                </div>
              )}
            </section>

            {/* Personalized Downloadable Card */}
            {cardDataUrl && (
              <section className="rounded-3xl border border-[#E6BE6C]/40 bg-[#0F1E3F]/90 p-6 sm:p-8 space-y-5 shadow-xl text-center">
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-xl text-[#FAF0D7]">
                    Thiệp Chúc Mừng Lễ Mẹ Thiên Chúa &amp; Năm Mới 2027
                  </h3>
                  <p className="text-xs font-serif text-stone-400">
                    Bấm nút tải ảnh bên dưới (nếu đang mở bằng app Facebook trên điện thoại, bạn cũng có thể nhấn giữ vào ảnh để Lưu vào thư viện).
                  </p>
                </div>

                <div className="max-w-sm mx-auto rounded-2xl overflow-hidden border border-[#E6BE6C]/45 shadow-2xl">
                  <img
                    src={cardDataUrl}
                    alt="Thiệp Chúc Mừng Lễ Đức Maria, Mẹ Thiên Chúa 2027"
                    className="w-full h-auto block"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải Ảnh Thiệp Năm Mới 2027 (.PNG)</span>
                </button>
              </section>
            )}

            {/* Explanations */}
            <section className="rounded-3xl border border-white/10 bg-[#0F1E3F]/85 p-6 sm:p-8 space-y-5 shadow-xl">
              <h3 className="font-display font-bold text-xl text-[#FAF0D7]">
                Đáp Án &amp; Chú Giải Tín Điều – Kinh Thánh
              </h3>
              <div className="space-y-4">
                {submitResult.results.map((r, idx) => {
                  const q = MARIAN_QUIZ_QUESTIONS[idx];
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
                        <h4 className="font-display font-bold text-sm sm:text-base text-[#FAF0D7]">
                          Câu {r.order}: {q.question}
                        </h4>
                        {r.isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs font-serif text-emerald-300">
                        Đáp án đúng: <strong>{q.options[r.correctIndex]}</strong> ({r.scriptureRef} ·{' '}
                        {r.cccRef})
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
