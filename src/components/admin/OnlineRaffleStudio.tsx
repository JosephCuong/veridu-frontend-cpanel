'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Gift,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { VeriduCrownIcon, VeriduStarIcon } from '@/components/icons/VeriduIcons';
import {
  MARIAN_CAMPAIGN_SLUG,
  MARIAN_PRIZE_SLOTS,
  MARIAN_RESULTS_PUBLISH_ISO_UTC,
  buildMarianWinnerAnnouncement,
} from '@/config/marianQuizData';

interface EntryRow {
  id: string;
  entry_code: string;
  christian_name: string;
  full_name: string;
  facebook_name: string;
  parish_diocese: string;
  score: number;
  total_questions: number;
  eligible_for_draw: boolean;
  facebook_verified: boolean;
  created_at: string;
}

interface DrawResultRow {
  id: string;
  campaign_slug: string;
  prize_order: number;
  prize_rank: string;
  entry_id: string;
  entry_code: string;
  winner_display_name: string;
  winner_facebook_name: string;
  winner_parish: string;
  drawn_at: string;
}

interface CampaignInfo {
  slug: string;
  title: string;
  facebook_post_url: string;
  deadline_at: string;
  is_active: boolean;
}

function playRaffleChime(freq: number, duration = 0.08, vol = 0.04) {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), duration * 1000 + 80);
  } catch {}
}

export default function OnlineRaffleStudio() {
  const [campaignSlug, setCampaignSlug] = useState<string>(MARIAN_CAMPAIGN_SLUG);
  const [campaign, setCampaign] = useState<CampaignInfo | null>(null);
  const [entries, setEntries] = useState<EntryRow[]>([]);
  const [drawResults, setDrawResults] = useState<DrawResultRow[]>([]);
  const [stats, setStats] = useState({ total: 0, eligible: 0, verified: 0, perfectScore: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Controls
  const [fbUrlInput, setFbUrlInput] = useState('');
  const [savingFbUrl, setSavingFbUrl] = useState(false);
  const [selectedPrizeOrder, setSelectedPrizeOrder] = useState<number>(4);
  const [onlyVerified, setOnlyVerified] = useState(true);
  const [dryRun, setDryRun] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Drawing Reel Animation
  const [isSpinning, setIsSpinning] = useState(false);
  const [reelCode, setReelCode] = useState('MARIA-????');
  const [reelName, setReelName] = useState('Sẵn sàng quay số');
  const [latestWinner, setLatestWinner] = useState<{
    prizeRank: string;
    entryCode: string;
    facebookName: string;
    displayName: string;
    parish: string;
    dryRun: boolean;
  } | null>(null);
  const [copiedPost, setCopiedPost] = useState(false);
  const [isBeforePublish, setIsBeforePublish] = useState(false);
  const spinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const checkPublish = () => {
      setIsBeforePublish(Date.now() < new Date(MARIAN_RESULTS_PUBLISH_ISO_UTC).getTime());
    };
    checkPublish();
    const timer = setInterval(checkPublish, 30000);
    return () => clearInterval(timer);
  }, []);

  const loadData = useCallback(async (slug: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/giveaway/entries?campaign=${encodeURIComponent(slug)}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(
          res.status === 401 || res.status === 403
            ? 'Vui lòng đăng nhập bằng tài khoản Quản Trị Viên để sử dụng Hệ Thống Quay Số.'
            : data?.error || 'Không thể tải dữ liệu quay số.'
        );
      } else {
        setCampaign(data.campaign || null);
        setFbUrlInput(data.campaign?.facebook_post_url || '');
        setEntries(data.entries || []);
        setDrawResults(data.drawResults || []);
        if (data.stats) setStats(data.stats);
      }
    } catch {
      setErrorMsg('Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(campaignSlug);
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, [campaignSlug, loadData]);

  const wonEntryIds = useMemo(
    () => new Set(drawResults.map((d) => d.entry_id)),
    [drawResults]
  );

  const wonPrizeOrders = useMemo(
    () => new Map(drawResults.map((d) => [d.prize_order, d])),
    [drawResults]
  );

  const availablePool = useMemo(() => {
    const wonFb = new Set(
      drawResults.map((d) => String(d.winner_facebook_name || '').trim().toLowerCase())
    );
    return entries.filter((e) => {
      if (!e.eligible_for_draw) return false;
      if (onlyVerified && !e.facebook_verified) return false;
      if (wonEntryIds.has(e.id)) return false;
      const fb = String(e.facebook_name || '').trim().toLowerCase();
      if (fb && wonFb.has(fb)) return false;
      return true;
    });
  }, [entries, drawResults, onlyVerified, wonEntryIds]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      `${e.entry_code} ${e.christian_name} ${e.full_name} ${e.facebook_name} ${e.parish_diocese}`
        .toLowerCase()
        .includes(q)
    );
  }, [entries, searchQuery]);

  const handleSaveFbUrl = async () => {
    setSavingFbUrl(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/giveaway/entries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'update_campaign',
          campaignSlug,
          facebookPostUrl: fbUrlInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Không thể lưu link Facebook.');
      } else {
        setCampaign(data.campaign);
        setSuccessMsg(data.message || 'Đã cập nhật link bài viết Facebook!');
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch {
      setErrorMsg('Lỗi kết nối khi lưu link Facebook.');
    } finally {
      setSavingFbUrl(false);
    }
  };

  const handleToggleVerify = async (row: EntryRow) => {
    const nextVal = !row.facebook_verified;
    setEntries((prev) =>
      prev.map((e) => (e.id === row.id ? { ...e, facebook_verified: nextVal } : e))
    );
    try {
      const res = await fetch('/api/giveaway/entries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'toggle_verify',
          entryId: row.id,
          facebookVerified: nextVal,
        }),
      });
      if (!res.ok) {
        setEntries((prev) =>
          prev.map((e) => (e.id === row.id ? { ...e, facebook_verified: !nextVal } : e))
        );
      }
    } catch {
      setEntries((prev) =>
        prev.map((e) => (e.id === row.id ? { ...e, facebook_verified: !nextVal } : e))
      );
    }
  };

  const handleStartDraw = async () => {
    if (isSpinning) return;
    setErrorMsg('');
    setSuccessMsg('');
    setLatestWinner(null);
    setIsSpinning(true);

    try {
      const res = await fetch('/api/giveaway/draw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          campaignSlug,
          prizeOrder: selectedPrizeOrder,
          onlyVerified,
          dryRun,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data.winner) {
        setErrorMsg(data?.error || 'Không thể thực hiện quay số.');
        setIsSpinning(false);
        return;
      }

      const poolSamples: Array<{ code: string; name: string; fb: string }> =
        Array.isArray(data.poolCodes) && data.poolCodes.length > 0
          ? data.poolCodes
          : [
              {
                code: data.winner.entry_code,
                name: data.winner.winner_display_name,
                fb: data.winner.winner_facebook_name,
              },
            ];

      // Dramatic smooth-deceleration reel animation (~3.2s)
      const totalSteps = 28;
      let step = 0;
      const runTick = () => {
        step += 1;
        if (step < totalSteps) {
          const sample = poolSamples[Math.floor(Math.random() * poolSamples.length)];
          setReelCode(sample.code);
          setReelName(`${sample.fb} (${sample.name})`);
          if (soundOn) playRaffleChime(320 + step * 12, 0.045, 0.025);
          const delay = 45 + Math.pow(step / totalSteps, 2.6) * 260;
          spinTimerRef.current = setTimeout(runTick, delay);
        } else {
          setReelCode(data.winner.entry_code);
          setReelName(data.winner.winner_facebook_name);
          setLatestWinner({
            prizeRank: data.winner.prize_rank,
            entryCode: data.winner.entry_code,
            facebookName: data.winner.winner_facebook_name,
            displayName: data.winner.winner_display_name,
            parish: data.winner.winner_parish || '',
            dryRun: Boolean(data.dryRun),
          });
          if (soundOn) {
            playRaffleChime(523.25, 0.25, 0.06);
            setTimeout(() => playRaffleChime(659.25, 0.28, 0.06), 120);
            setTimeout(() => playRaffleChime(783.99, 0.45, 0.07), 240);
          }
          setIsSpinning(false);
          if (!data.dryRun) {
            setDrawResults((prev) =>
              [...prev, data.winner].sort((a, b) => a.prize_order - b.prize_order)
            );
            const beforeReveal =
              campaignSlug === MARIAN_CAMPAIGN_SLUG &&
              Date.now() < new Date(MARIAN_RESULTS_PUBLISH_ISO_UTC).getTime();
            setSuccessMsg(
              beforeReveal
                ? `Đã lưu ${data.winner.prize_rank}: ${data.winner.entry_code} (đang giữ kín trên /me-thien-chua đến đúng 20:00 ngày 02/01/2027)!`
                : `Đã lưu kết quả ${data.winner.prize_rank}: ${data.winner.entry_code} lên bảng vàng công khai!`
            );
            // Auto-select next undrawn slot downward (4 -> 3 -> 2 -> 1), avoiding jumping up to KK 3/KK 2
            const orderedDesc = [...MARIAN_PRIZE_SLOTS].reverse();
            const isAvailable = (order: number) =>
              order !== selectedPrizeOrder && !wonPrizeOrders.has(order);
            const nextBelow = orderedDesc.find(
              (s) => s.prizeOrder < selectedPrizeOrder && isAvailable(s.prizeOrder)
            );
            const nextUndrawn = nextBelow || orderedDesc.find((s) => isAvailable(s.prizeOrder));
            if (nextUndrawn) setSelectedPrizeOrder(nextUndrawn.prizeOrder);
          }
        }
      };
      runTick();
    } catch {
      setErrorMsg('Lỗi kết nối máy chủ khi quay số.');
      setIsSpinning(false);
    }
  };

  const handleRemoveWinner = async (resultId: string, rank: string) => {
    if (!confirm(`Bạn có chắc muốn hủy kết quả "${rank}" để quay lại?`)) return;
    try {
      const res = await fetch(`/api/giveaway/draw?id=${encodeURIComponent(resultId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setDrawResults((prev) => prev.filter((r) => r.id !== resultId));
        setLatestWinner(null);
        setSuccessMsg(`Đã hủy ${rank}. Bạn có thể quay lại hạng giải này.`);
      }
    } catch {}
  };

  const handleCopyWinnerPost = async () => {
    const text = buildMarianWinnerAnnouncement(drawResults);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPost(true);
      setTimeout(() => setCopiedPost(false), 2500);
    } catch {}
  };

  const handleExportCsv = () => {
    if (entries.length === 0) return;
    const headers = [
      'Mã Dự Thưởng',
      'Tên Thánh',
      'Họ và Tên',
      'Tên Facebook',
      'Giáo Xứ / Giáo Phận',
      'Điểm',
      'Hợp Lệ Thời Hạn',
      'Đã Xác Minh FB',
      'Trúng Giải',
      'Thời Gian Nộp',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const winnerMap = new Map(drawResults.map((w) => [w.entry_id, w.prize_rank]));
    const rows = entries.map((e) =>
      [
        esc(e.entry_code),
        esc(e.christian_name),
        esc(e.full_name),
        esc(e.facebook_name),
        esc(e.parish_diocese),
        esc(`${e.score}/${e.total_questions}`),
        esc(e.eligible_for_draw ? 'Có' : 'Không'),
        esc(e.facebook_verified ? 'Đã duyệt' : 'Chưa duyệt'),
        esc(winnerMap.get(e.id) || ''),
        esc(new Date(e.created_at).toLocaleString('vi-VN')),
      ].join(',')
    );
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quay-so-${campaignSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const activePrizeSlot =
    MARIAN_PRIZE_SLOTS.find((s) => s.prizeOrder === selectedPrizeOrder) ||
    MARIAN_PRIZE_SLOTS[5];

  return (
    <div className="min-h-screen bg-[#071022] text-stone-100 pt-24 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Bar */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E6BE6C]/25 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <Link
                href="/admin"
                className="p-2 rounded-xl bg-white/5 border border-white/15 hover:border-[#E6BE6C]/60 text-stone-300 hover:text-[#E6BE6C] transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#E6BE6C]">
                <Trophy className="w-4 h-4" />
                <span>Hệ Thống Quay Số Ngẫu Nhiên Công Khai</span>
              </div>
            </div>
            <h1 className="font-display font-black text-2xl sm:text-4xl text-[#FAF0D7]">
              Quay Số Trúng Thưởng Online VERIDU
            </h1>
            <p className="text-xs font-serif text-stone-400">
              Quay ngẫu nhiên bằng mã hóa <code className="font-mono text-[#E6BE6C]">crypto.getRandomValues</code> phía máy chủ — Livestream minh bạch, đồng bộ tức thì lên bảng vàng website.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={campaignSlug}
              onChange={(e) => setCampaignSlug(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#0F1E3F] border border-[#E6BE6C]/40 text-xs font-serif font-bold text-[#FAF0D7] outline-none"
            >
              <option value="me-thien-chua-2027">Lễ Mẹ Thiên Chúa (01/01/2027)</option>
              <option value="noel-2026">Giáng Sinh 2026 (Noel)</option>
            </select>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="p-2.5 rounded-xl bg-white/5 border border-white/15 text-[#E6BE6C] cursor-pointer"
              title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => loadData(campaignSlug)}
              disabled={loading}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm Mới</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={entries.length === 0}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-serif font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất CSV</span>
            </button>
            <Link
              href={campaignSlug === 'noel-2026' ? '/giang-sinh' : '/me-thien-chua'}
              target="_blank"
              className="px-3.5 py-2.5 rounded-xl bg-[#D8A74E]/20 border border-[#E6BE6C]/45 text-[#E6BE6C] text-xs font-serif font-bold inline-flex items-center gap-1.5"
            >
              <span>Xem Trang Công Khai</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Feedback banners */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-serif flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs font-serif flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#0F1E3F]/85 border border-white/10 p-4">
            <div className="text-[11px] font-serif text-stone-400">Tổng Mã Đã Cấp</div>
            <div className="text-2xl font-mono font-black text-white mt-1">{stats.total}</div>
          </div>
          <div className="rounded-2xl bg-[#0F1E3F]/85 border border-white/10 p-4">
            <div className="text-[11px] font-serif text-stone-400">Đạt Hợp Lệ (≥4/5, Đúng Hạn)</div>
            <div className="text-2xl font-mono font-black text-amber-300 mt-1">{stats.eligible}</div>
          </div>
          <div className="rounded-2xl bg-[#0F1E3F]/85 border border-white/10 p-4">
            <div className="text-[11px] font-serif text-stone-400">Đã Xác Minh Like/Share FB</div>
            <div className="text-2xl font-mono font-black text-emerald-400 mt-1">{stats.verified}</div>
          </div>
          <div className="rounded-2xl bg-[#0F1E3F]/85 border border-white/10 p-4">
            <div className="text-[11px] font-serif text-stone-400">Rổ Quay Còn Lại</div>
            <div className="text-2xl font-mono font-black text-sky-300 mt-1">{availablePool.length}</div>
          </div>
        </div>

        {/* Live Facebook Post URL Bar */}
        <div className="rounded-2xl bg-[#0F1E3F]/90 border border-[#E6BE6C]/30 p-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="text-xs font-serif font-bold text-[#E6BE6C] shrink-0">
            Link Bài Đăng Facebook Trực Tiếp:
          </div>
          <input
            type="url"
            value={fbUrlInput}
            onChange={(e) => setFbUrlInput(e.target.value)}
            placeholder="https://www.facebook.com/..."
            className="flex-1 rounded-xl bg-[#071022] border border-white/15 px-3.5 py-2 text-xs text-white font-mono outline-none focus:border-[#E6BE6C]"
          />
          <button
            type="button"
            disabled={savingFbUrl}
            onClick={handleSaveFbUrl}
            className="px-4 py-2 rounded-xl bg-[#D8A74E] hover:bg-[#E6BE6C] text-[#071022] font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
          >
            {savingFbUrl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Lưu Link FB</span>
          </button>
        </div>

        {/* ── LIVESTREAM LUCKY DRAW STAGE ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Drum Stage (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl border-2 border-[#E6BE6C]/50 bg-gradient-to-b from-[#162854] via-[#101F42] to-[#0B152C] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#E6BE6C]">
                <VeriduStarIcon className="w-6 h-6" />
                <span className="font-display font-bold text-lg text-[#FAF0D7]">
                  Đang chọn: {activePrizeSlot.prizeRank}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-serif">
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyVerified}
                    onChange={(e) => setOnlyVerified(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span>Chỉ quay mã đã duyệt FB</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-amber-200">
                  <input
                    type="checkbox"
                    checked={dryRun}
                    onChange={(e) => setDryRun(e.target.checked)}
                    className="accent-amber-500"
                  />
                  <span>Chế độ quay thử (Demo)</span>
                </label>
              </div>
            </div>

            {/* Prize Slot Picker */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[...MARIAN_PRIZE_SLOTS].reverse().map((slot) => {
                const alreadyWon = wonPrizeOrders.has(slot.prizeOrder);
                const selected = selectedPrizeOrder === slot.prizeOrder;
                return (
                  <button
                    key={slot.prizeOrder}
                    type="button"
                    onClick={() => setSelectedPrizeOrder(slot.prizeOrder)}
                    className={`py-2 px-2 rounded-xl border text-[11px] font-mono font-bold transition cursor-pointer ${
                      selected
                        ? 'bg-[#D8A74E] text-[#071022] border-[#FAF0D7]'
                        : alreadyWon
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                          : 'bg-white/5 text-stone-300 border-white/15 hover:border-[#E6BE6C]/60'
                    }`}
                  >
                    {slot.shortLabel} {alreadyWon ? '✓' : ''}
                  </button>
                );
              })}
            </div>

            {/* Big Golden Digital Reel */}
            <div className="rounded-3xl bg-[#071022] border-2 border-[#E6BE6C]/65 p-8 sm:p-10 text-center space-y-3 shadow-inner relative overflow-hidden">
              <div className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#E6BE6C]">
                {isSpinning
                  ? 'ĐANG QUAY NGẪU NHIÊN...'
                  : latestWinner
                    ? latestWinner.dryRun
                      ? 'KẾT QUẢ QUAY THỬ (KHÔNG LƯU)'
                      : `CHÚC MỪNG ${latestWinner.prizeRank.toUpperCase()}`
                    : activePrizeSlot.reward}
              </div>

              <div
                className={`font-mono font-black text-4xl sm:text-6xl tracking-widest transition-transform ${
                  isSpinning ? 'text-amber-300 scale-105' : 'text-white'
                }`}
              >
                {reelCode}
              </div>

              <div className="font-display font-bold text-lg sm:text-2xl text-[#FAF0D7] min-h-[32px]">
                {reelName}
              </div>

              {latestWinner && !isSpinning && (
                <p className="text-xs font-serif text-stone-300">
                  {latestWinner.displayName}
                  {latestWinner.parish ? ` · ${latestWinner.parish}` : ''}
                </p>
              )}
            </div>

            {/* Spin Trigger */}
            <button
              type="button"
              disabled={isSpinning || availablePool.length === 0}
              onClick={handleStartDraw}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D8A74E] to-[#C29038] hover:from-[#E6BE6C] hover:to-[#D8A74E] text-[#071022] font-display font-black text-base sm:text-lg uppercase tracking-wider shadow-xl disabled:opacity-50 inline-flex items-center justify-center gap-2.5 cursor-pointer transition hover:scale-[1.01]"
            >
              {isSpinning ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Đang Chọn Ngẫu Nhiên...</span>
                </>
              ) : (
                <>
                  <Gift className="w-5 h-5" />
                  <span>
                    {dryRun
                      ? `Quay Thử ${activePrizeSlot.prizeRank}`
                      : `Quay Chính Thức ${activePrizeSlot.prizeRank}`}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Right: Official Winner Board (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl border border-[#E6BE6C]/35 bg-[#0F1E3F]/90 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <h2 className="font-display font-bold text-lg text-[#FAF0D7] flex items-center gap-2">
                <VeriduCrownIcon className="w-5 h-5 text-[#E6BE6C]" />
                <span>Bảng Vàng 06 Giải Thưởng</span>
              </h2>
              <button
                type="button"
                onClick={handleCopyWinnerPost}
                disabled={drawResults.length === 0}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-[#E6BE6C]/40 text-[#E6BE6C] text-[11px] font-serif font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                {copiedPost ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPost ? 'Đã chép' : 'Chép bài FB'}</span>
              </button>
            </div>

            {campaignSlug === MARIAN_CAMPAIGN_SLUG && isBeforePublish && (
              <div className="rounded-xl bg-amber-500/10 border border-[#E6BE6C]/35 px-3.5 py-2.5 text-[11px] font-serif text-amber-100 leading-relaxed">
                <strong>Chế độ giữ kín đến 20:00:</strong> Kết quả quay trước chỉ hiển thị trong trang quản trị này (để bạn quay video &amp; chép bài FB). Trên <span className="font-mono text-[#E6BE6C]">/me-thien-chua</span>, Bảng Vàng sẽ tự động mở đúng <strong>20:00 tối nay (02/01/2027)</strong>.
              </div>
            )}

            <div className="space-y-2.5">
              {MARIAN_PRIZE_SLOTS.map((slot) => {
                const win = wonPrizeOrders.get(slot.prizeOrder);
                return (
                  <div
                    key={slot.prizeOrder}
                    className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                      win
                        ? 'bg-emerald-500/10 border-emerald-400/40'
                        : 'bg-[#071022]/65 border-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#E6BE6C]">
                          {slot.prizeRank}
                        </span>
                        {win && (
                          <span className="px-2 py-0.5 rounded-full bg-[#E6BE6C]/20 font-mono text-[10px] font-bold text-[#FAF0D7]">
                            {win.entry_code}
                          </span>
                        )}
                      </div>
                      {win ? (
                        <div className="text-xs font-serif text-white truncate mt-0.5">
                          {win.winner_facebook_name} ({win.winner_display_name})
                        </div>
                      ) : (
                        <div className="text-[11px] font-serif text-stone-500 mt-0.5">
                          Chưa quay thưởng
                        </div>
                      )}
                    </div>
                    {win && (
                      <button
                        type="button"
                        onClick={() => handleRemoveWinner(win.id, slot.prizeRank)}
                        className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 transition shrink-0 cursor-pointer"
                        title="Hủy & quay lại giải này"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── PARTICIPANT MANAGEMENT & FACEBOOK VERIFICATION TABLE ── */}
        <section className="rounded-3xl border border-white/10 bg-[#0F1E3F]/85 p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display font-bold text-lg text-[#FAF0D7] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#E6BE6C]" />
              <span>Danh Sách Mã Dự Thưởng &amp; Xác Minh Facebook ({filteredEntries.length})</span>
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm mã, tên, Facebook..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#071022] border border-white/15 text-xs text-white outline-none focus:border-[#E6BE6C]"
              />
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="p-8 text-center text-xs font-serif text-stone-400 rounded-2xl bg-[#071022]/50 border border-white/10">
              Chưa có người chơi nào trong chiến dịch này.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#071022] text-stone-400 font-mono uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Mã</th>
                    <th className="px-4 py-3">Tên Facebook</th>
                    <th className="px-4 py-3">Họ &amp; Tên</th>
                    <th className="px-4 py-3">Điểm</th>
                    <th className="px-4 py-3">Trạng Thái</th>
                    <th className="px-4 py-3">Xác Minh Like/Share FB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredEntries.map((e) => {
                    const won = wonEntryIds.has(e.id);
                    return (
                      <tr key={e.id} className={won ? 'bg-emerald-500/10' : 'hover:bg-white/[0.03]'}>
                        <td className="px-4 py-2.5 font-mono font-bold text-[#E6BE6C] whitespace-nowrap">
                          {e.entry_code}
                        </td>
                        <td className="px-4 py-2.5 font-serif font-bold text-white">
                          {e.facebook_name}
                        </td>
                        <td className="px-4 py-2.5 font-serif text-stone-300">
                          {[e.christian_name, e.full_name].filter(Boolean).join(' ')}
                          {e.parish_diocese ? (
                            <span className="block text-[10px] text-stone-500">{e.parish_diocese}</span>
                          ) : null}
                        </td>
                        <td className="px-4 py-2.5 font-mono font-bold">
                          {e.score}/{e.total_questions}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {won ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[10px] font-bold">
                              Đã trúng thưởng
                            </span>
                          ) : e.eligible_for_draw ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                              Hợp lệ
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-stone-500/20 text-stone-400 text-[10px] font-bold">
                              Quá hạn
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          <button
                            type="button"
                            onClick={() => handleToggleVerify(e)}
                            className={`px-3 py-1 rounded-lg border text-[11px] font-serif font-bold inline-flex items-center gap-1 cursor-pointer transition ${
                              e.facebook_verified
                                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                                : 'bg-white/5 border-white/15 text-stone-300 hover:border-[#E6BE6C]/50'
                            }`}
                          >
                            {e.facebook_verified ? (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Đã xác minh</span>
                              </>
                            ) : (
                              <span>Đánh dấu đã duyệt</span>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
