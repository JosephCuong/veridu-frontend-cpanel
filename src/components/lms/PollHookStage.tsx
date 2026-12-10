'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Headphones, Sparkles, Video, Volume2 } from 'lucide-react';
import { PollHookConfig, SectionProgressState } from '@/types/lms';
import AdventWreathInteractive from './AdventWreathInteractive';
import { extractYouTubeVideoId } from './AntiSeekVideoPlayer';

interface PollHookStageProps {
  courseId: number | string;
  sectionId: number | string;
  config: PollHookConfig;
  initialState?: SectionProgressState;
  isAlreadyCompleted?: boolean;
  onGateChange: (ready: boolean, statePatch?: Partial<SectionProgressState>) => void;
}

function getOrCreateGuestSessionHash(): string {
  if (typeof window === 'undefined') return 'ssr';
  let h = localStorage.getItem('veridu_lms_guest_hash');
  if (!h) {
    h = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('veridu_lms_guest_hash', h);
  }
  return h;
}

export default function PollHookStage({
  courseId,
  sectionId,
  config,
  initialState,
  isAlreadyCompleted = false,
  onGateChange,
}: PollHookStageProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(initialState?.pollOption || null);
  const [percentages, setPercentages] = useState<Record<string, number>>({});
  const [totalVotes, setTotalVotes] = useState<number>(0);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [candleLit, setCandleLit] = useState<boolean>(
    Boolean(isAlreadyCompleted || initialState?.candleLit)
  );

  // Fetch existing anonymous poll aggregate on mount
  useEffect(() => {
    let active = true;
    const hash = getOrCreateGuestSessionHash();
    fetch(`/api/lms/poll?sectionId=${sectionId}&sessionHash=${encodeURIComponent(hash)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.success) return;
        setPercentages(data.percentages || {});
        setTotalVotes(Number(data.totalVotes) || 0);
        if (data.userVote) {
          setSelectedOption(data.userVote);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [sectionId]);

  // Notify parent whenever readiness changes
  useEffect(() => {
    const needsRitual = Boolean(config.ritualAction);
    const isReady = Boolean(isAlreadyCompleted || (selectedOption && (!needsRitual || candleLit)));
    onGateChange(isReady, {
      pollOption: selectedOption || undefined,
      candleLit,
    });
  }, [selectedOption, candleLit, isAlreadyCompleted, config.ritualAction, onGateChange]);

  const handleVote = async (optionKey: string) => {
    setSelectedOption(optionKey);
    setSubmittingVote(true);
    try {
      const hash = getOrCreateGuestSessionHash();
      const res = await fetch('/api/lms/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          sectionId,
          optionKey,
          sessionHash: hash,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setPercentages(data.percentages || {});
        setTotalVotes(Number(data.totalVotes) || 0);
      }
    } catch {
      // fallback optimistic display if offline
    } finally {
      setSubmittingVote(false);
    }
  };

  const ytIntroId = extractYouTubeVideoId(config.introVideoUrl);

  return (
    <div className="space-y-6">
      {/* 1.1 QUICK POLL 1-TOUCH */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 font-mono text-[10px] font-bold uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Hoạt Động 1.1 • Thăm Dò Nhanh 1 Chạm</span>
          </span>
          {selectedOption && (
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              {totalVotes > 0 ? `${totalVotes} lượt tham gia ẩn danh` : 'Đã ghi nhận lựa chọn'}
            </span>
          )}
        </div>

        <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-relaxed">
          {config.pollQuestion}
        </h3>

        <div className="space-y-2.5">
          {(config.pollOptions || []).map((opt) => {
            const isChosen = selectedOption === opt.key;
            const pct = percentages[opt.key] ?? (isChosen && totalVotes <= 1 ? 100 : 0);

            return (
              <button
                key={opt.key}
                type="button"
                disabled={submittingVote}
                onClick={() => handleVote(opt.key)}
                className={`relative w-full overflow-hidden p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isChosen
                    ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-purple-500/50'
                }`}
              >
                {/* Live Percentage Fill Bar after voting */}
                {selectedOption && (
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-700 ${
                      isChosen ? 'bg-amber-500/20' : 'bg-purple-500/10'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                )}

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full font-mono text-xs font-black flex items-center justify-center shrink-0 border ${
                        isChosen
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-[var(--bg-main)] text-amber-500 border-[var(--border-card)]'
                      }`}
                    >
                      {opt.key}
                    </span>
                    <span className="font-serif text-xs sm:text-sm text-[var(--text-main)] font-medium">
                      {opt.label}
                    </span>
                  </div>

                  {selectedOption && (
                    <div className="flex items-center gap-1.5 shrink-0 font-mono text-xs font-black text-amber-500">
                      <span>{pct}%</span>
                      {isChosen && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {selectedOption && (
          <p className="text-xs font-serif italic text-[var(--text-muted)]">
            Biểu đồ phần trăm hoàn toàn ẩn danh giúp chúng ta nhìn thấy thực trạng chung của thế hệ mình — không phán xét cá nhân.
          </p>
        )}
      </div>

      {/* 1.2 VIDEO TÌNH HUỐNG 60S + KERYGMA */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-500 font-mono text-[10px] font-bold uppercase tracking-wider">
            <Video className="w-3.5 h-3.5" />
            <span>Hoạt Động 1.2 • Tình Huống Cuộc Sống &amp; Dẫn Nhập Kerygma</span>
          </span>
        </div>

        {ytIntroId ? (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-[var(--border-card)] shadow-xl">
            <iframe
              src={`https://www.youtube.com/embed/${ytIntroId}?rel=0&modestbranding=1&cc_load_policy=1&cc_lang_pref=vi`}
              className="w-full h-full border-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={config.introVideoTitle || 'Video tình huống mở đầu'}
            />
          </div>
        ) : config.introVideoUrl && /\.(mp4|webm|ogg)(\?|$)/i.test(config.introVideoUrl) ? (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-[var(--border-card)] shadow-xl">
            <video src={config.introVideoUrl} controls playsInline className="w-full h-full object-contain" />
          </div>
        ) : (
          <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-500 text-[11px] font-serif flex items-center gap-2">
            <Video className="w-3.5 h-3.5 shrink-0" />
            <span>Video tình huống 60 giây hiện chưa được cập nhật — mời bạn đọc câu chuyện tình huống bên dưới.</span>
          </div>
        )}

        {config.introScenarioText && (
          <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] space-y-1.5">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-400">
              {config.introVideoTitle || 'Kịch Bản Tình Huống (60 giây)'}
            </div>
            <p className="font-serif text-xs sm:text-sm text-[var(--text-main)] leading-relaxed">
              {config.introScenarioText}
            </p>
          </div>
        )}

        {(config.kerygmaAudioUrl || config.kerygmaTranscript) && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-purple-500/5 to-transparent border-l-4 border-amber-500 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-500 font-mono">
              <Sparkles className="w-4 h-4" />
              <span>Lời Dẫn Kerygma (Tin Vui Mở Đầu)</span>
            </div>
            {config.kerygmaTranscript && (
              <blockquote className="font-serif italic text-sm sm:text-base text-[var(--text-main)] leading-relaxed">
                “{config.kerygmaTranscript}”
              </blockquote>
            )}
            {config.kerygmaAudioUrl ? (
              <div className="flex items-center gap-3 pt-1">
                <Headphones className="w-4 h-4 text-amber-500 shrink-0" />
                <audio src={config.kerygmaAudioUrl} controls className="w-full h-9" />
              </div>
            ) : (
              <div className="text-[11px] font-serif italic text-[var(--text-muted)] flex items-center gap-1.5 pt-1">
                <Headphones className="w-3.5 h-3.5 text-amber-500/70" />
                <span>Audio lời dẫn Kerygma đang được cập nhật.</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 1.3 RITUAL SYMBOLIC ACTION: LIGHT ADVENT CANDLE */}
      {config.ritualAction && (
        <AdventWreathInteractive
          mode="ritual_light"
          targetCandle={config.ritualAction.candleNumber || 1}
          isLit={candleLit}
          onLightCandle={() => setCandleLit(true)}
          buttonLabel={config.ritualAction.buttonLabel || 'Thắp Ngọn Nến Hy Vọng'}
          litMessage={
            config.ritualAction.litMessage ||
            'Ngọn Nến Hy Vọng đã bừng sáng! Nhấn "Hoàn Thành & Sang Chặng 2" ở bên dưới.'
          }
        />
      )}
    </div>
  );
}
