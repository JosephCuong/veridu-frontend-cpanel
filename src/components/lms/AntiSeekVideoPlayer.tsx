'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Subtitles,
  ShieldCheck,
} from 'lucide-react';
import { VeriduStarIcon } from '@/components/icons/VeriduIcons';
import { InteractiveVideoConfig, SectionProgressState, VideoCheckpoint } from '@/types/lms';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
    __veriduYtApiPromise?: Promise<any>;
  }
}

function loadYouTubeIframeApi(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('SSR'));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (window.__veriduYtApiPromise) return window.__veriduYtApiPromise;

  window.__veriduYtApiPromise = new Promise((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      resolve(window.YT);
    };

    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return window.__veriduYtApiPromise;
}

export function extractYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const clean = url.trim();
  const patterns = [
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = clean.match(re);
    if (m && m[1]) return m[1];
  }
  return null;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface AntiSeekVideoPlayerProps {
  mediaUrl?: string;
  title: string;
  config?: InteractiveVideoConfig;
  initialState?: SectionProgressState;
  isSectionAlreadyCompleted?: boolean;
  onProgressHeartbeat?: (payload: {
    maxWatchedSec: number;
    durationSec: number;
    passedCheckpoints: string[];
    videoCompleted: boolean;
  }) => void;
  onVideoCompleted?: () => void;
}

export default function AntiSeekVideoPlayer({
  mediaUrl,
  title,
  config,
  initialState,
  isSectionAlreadyCompleted = false,
  onProgressHeartbeat,
  onVideoCompleted,
}: AntiSeekVideoPlayerProps) {
  const antiSeekEnabled = config?.antiSeekFirstWatch !== false;
  const maxPlaybackRate = config?.maxPlaybackRate || 1;
  const pauseOnTabHidden = config?.pauseOnTabHidden !== false;
  const completionThresholdPct = config?.completionThresholdPct || 95;
  const checkpoints = config?.checkpoints || [];

  const ytVideoId = extractYouTubeVideoId(mediaUrl);
  const isDirectVideo = Boolean(mediaUrl && /\.(mp4|webm|ogg)(\?|$)/i.test(mediaUrl.trim()));
  const engine: 'youtube' | 'html5' | 'empty' = ytVideoId
    ? 'youtube'
    : isDirectVideo
    ? 'html5'
    : 'empty';

  const wrapperRef = useRef<HTMLDivElement>(null);
  const ytContainerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);
  const html5VideoRef = useRef<HTMLVideoElement>(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialState?.durationSec || 0);
  const [maxWatchedSec, setMaxWatchedSec] = useState(initialState?.maxWatchedSec || 0);
  const [passedCheckpoints, setPassedCheckpoints] = useState<string[]>(
    initialState?.passedCheckpoints || []
  );
  const [videoCompleted, setVideoCompleted] = useState(
    Boolean(isSectionAlreadyCompleted || initialState?.videoCompleted)
  );
  const [activeCheckpoint, setActiveCheckpoint] = useState<VideoCheckpoint | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Checkpoint interaction state
  const [selectedLeftIdx, setSelectedLeftIdx] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<number, number>>({});
  const [shuffledRightIndices, setShuffledRightIndices] = useState<number[]>([]);
  const [selectedSingleIdx, setSelectedSingleIdx] = useState<number | null>(null);
  const [checkpointError, setCheckpointError] = useState<string | null>(null);

  // Refs to avoid stale closures inside polling / event handlers
  const maxWatchedRef = useRef(maxWatchedSec);
  const durationRef = useRef(duration);
  const passedCpRef = useRef<string[]>(passedCheckpoints);
  const completedRef = useRef(videoCompleted);
  const activeCpRef = useRef<VideoCheckpoint | null>(activeCheckpoint);
  const lastHeartbeatAtRef = useRef<number>(0);

  useEffect(() => {
    maxWatchedRef.current = maxWatchedSec;
  }, [maxWatchedSec]);
  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);
  useEffect(() => {
    passedCpRef.current = passedCheckpoints;
  }, [passedCheckpoints]);
  useEffect(() => {
    completedRef.current = videoCompleted;
  }, [videoCompleted]);
  useEffect(() => {
    activeCpRef.current = activeCheckpoint;
  }, [activeCheckpoint]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const emitHeartbeat = useCallback(
    (force = false, overrideCompleted?: boolean, overridePassed?: string[]) => {
      const now = Date.now();
      if (!force && now - lastHeartbeatAtRef.current < 18000) return;
      lastHeartbeatAtRef.current = now;
      onProgressHeartbeat?.({
        maxWatchedSec: Math.round(maxWatchedRef.current),
        durationSec: Math.round(durationRef.current),
        passedCheckpoints: overridePassed || passedCpRef.current,
        videoCompleted: overrideCompleted !== undefined ? overrideCompleted : completedRef.current,
      });
    },
    [onProgressHeartbeat]
  );

  const pausePlayback = useCallback(() => {
    if (engine === 'youtube' && ytPlayerRef.current?.pauseVideo) {
      ytPlayerRef.current.pauseVideo();
    } else if (engine === 'html5' && html5VideoRef.current) {
      html5VideoRef.current.pause();
    }
  }, [engine]);

  const playPlayback = useCallback(() => {
    if (activeCpRef.current) return;
    if (engine === 'youtube' && ytPlayerRef.current?.playVideo) {
      ytPlayerRef.current.playVideo();
    } else if (engine === 'html5' && html5VideoRef.current) {
      html5VideoRef.current.play().catch(() => {});
    }
  }, [engine]);

  const seekToTime = useCallback(
    (sec: number) => {
      const clamped = Math.max(0, sec);
      if (engine === 'youtube' && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(clamped, true);
      } else if (engine === 'html5' && html5VideoRef.current) {
        html5VideoRef.current.currentTime = clamped;
      }
      setCurrentTime(clamped);
    },
    [engine]
  );

  const openCheckpoint = useCallback(
    (cp: VideoCheckpoint) => {
      pausePlayback();
      setActiveCheckpoint(cp);
      setCheckpointError(null);
      setSelectedLeftIdx(null);
      setMatchedPairs({});
      setSelectedSingleIdx(null);

      if (cp.type === 'match_pairs' && cp.pairs && cp.pairs.length > 0) {
        const indices = cp.pairs.map((_, i) => i);
        // Deterministic reverse/shuffle so pairs aren't trivially aligned
        const reversed = [...indices].reverse();
        setShuffledRightIndices(reversed);
      }
    },
    [pausePlayback]
  );

  const evaluateTick = useCallback(
    (cur: number, dur: number) => {
      if (!Number.isFinite(cur)) return;
      if (dur > 0 && dur !== durationRef.current) {
        setDuration(dur);
        durationRef.current = dur;
      }

      const isLocked = antiSeekEnabled && !completedRef.current;

      // 1. Anti-seek forward guard
      if (isLocked && cur > maxWatchedRef.current + 1.8) {
        seekToTime(maxWatchedRef.current);
        showToast('Lần xem đầu tiên đã khóa tua nhanh — hãy xem trọn vẹn bài giảng nhé!');
        return;
      }

      setCurrentTime(cur);

      // 2. Advance high-water mark when watching legitimately
      if (cur > maxWatchedRef.current && cur <= maxWatchedRef.current + 2.2) {
        maxWatchedRef.current = cur;
        setMaxWatchedSec(cur);
      } else if (!isLocked && cur > maxWatchedRef.current) {
        maxWatchedRef.current = cur;
        setMaxWatchedSec(cur);
      }

      // 3. Check in-video Pop-up Checkpoints
      if (!activeCpRef.current && checkpoints.length > 0) {
        for (const cp of checkpoints) {
          if (!passedCpRef.current.includes(cp.id) && cur >= cp.atSeconds) {
            openCheckpoint(cp);
            return;
          }
        }
      }

      // 4. Check completion threshold (>= 95% + all checkpoints passed)
      const allCpPassed = checkpoints.every((cp) => passedCpRef.current.includes(cp.id));
      if (
        !completedRef.current &&
        dur > 0 &&
        allCpPassed &&
        (maxWatchedRef.current / dur) * 100 >= completionThresholdPct
      ) {
        completedRef.current = true;
        setVideoCompleted(true);
        emitHeartbeat(true, true);
        onVideoCompleted?.();
        showToast('Tuyệt vời! Bạn đã hoàn tất 100% bài giảng — thanh tua ôn tập đã mở khóa.');
      } else {
        emitHeartbeat(false);
      }
    },
    [
      antiSeekEnabled,
      checkpoints,
      completionThresholdPct,
      emitHeartbeat,
      onVideoCompleted,
      openCheckpoint,
      seekToTime,
      showToast,
    ]
  );

  // ── YOUTUBE IFRAME API ENGINE ────────────────────────────────────────────────
  useEffect(() => {
    if (engine !== 'youtube' || !ytVideoId || !ytContainerRef.current) return;
    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytContainerRef.current) return;
        const playerMount = document.createElement('div');
        ytContainerRef.current.innerHTML = '';
        ytContainerRef.current.appendChild(playerMount);

        ytPlayerRef.current = new YT.Player(playerMount, {
          videoId: ytVideoId,
          width: '100%',
          height: '100%',
          playerVars: {
            controls: 0,
            disablekb: 1,
            rel: 0,
            modestbranding: 1,
            fs: 0,
            iv_load_policy: 3,
            cc_load_policy: config?.forceSubtitlesOn === false ? 0 : 1,
            cc_lang_pref: 'vi',
            playsinline: 1,
            origin: typeof window !== 'undefined' ? window.location.origin : undefined,
          },
          events: {
            onReady: (e: any) => {
              if (cancelled) return;
              setIsReady(true);
              const d = Number(e.target.getDuration?.() || 0);
              if (d > 0) {
                setDuration(d);
                durationRef.current = d;
              }
              if (maxWatchedRef.current > 2 && maxWatchedRef.current < d - 3) {
                e.target.seekTo(maxWatchedRef.current, true);
                e.target.pauseVideo();
              }
            },
            onStateChange: (e: any) => {
              if (cancelled) return;
              const state = e.data;
              if (state === YT.PlayerState.PLAYING) {
                if (activeCpRef.current) {
                  e.target.pauseVideo();
                  return;
                }
                // Enforce playback rate cap on first watch
                const rate = Number(e.target.getPlaybackRate?.() || 1);
                if (antiSeekEnabled && !completedRef.current && rate > maxPlaybackRate) {
                  e.target.setPlaybackRate(maxPlaybackRate);
                }
                setIsPlaying(true);
              } else if (state === YT.PlayerState.PAUSED) {
                setIsPlaying(false);
                emitHeartbeat(true);
              } else if (state === YT.PlayerState.ENDED) {
                setIsPlaying(false);
                const d = Number(e.target.getDuration?.() || durationRef.current || 0);
                if (d > 0) {
                  evaluateTick(d, d);
                }
              }
            },
            onPlaybackRateChange: (e: any) => {
              if (antiSeekEnabled && !completedRef.current && e.data > maxPlaybackRate) {
                e.target.setPlaybackRate(maxPlaybackRate);
                showToast(`Tốc độ xem tối đa lần đầu là ${maxPlaybackRate}x.`);
              }
            },
          },
        });

        pollTimer = setInterval(() => {
          const p = ytPlayerRef.current;
          if (!p || typeof p.getCurrentTime !== 'function') return;
          const st = typeof p.getPlayerState === 'function' ? p.getPlayerState() : -1;
          if (st === 1) {
            const cur = Number(p.getCurrentTime() || 0);
            const dur = Number(p.getDuration?.() || durationRef.current || 0);
            evaluateTick(cur, dur);
          }
        }, 300);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {}
      ytPlayerRef.current = null;
    };
  }, [engine, ytVideoId, antiSeekEnabled, maxPlaybackRate, config?.forceSubtitlesOn, emitHeartbeat, evaluateTick, showToast]);

  // ── PAUSE WHEN TAB HIDDEN (STRICT FOCUS POLICY) ─────────────────────────────
  useEffect(() => {
    if (!pauseOnTabHidden || !antiSeekEnabled) return;
    const onVisibility = () => {
      if (document.hidden && isPlaying && !completedRef.current) {
        pausePlayback();
        showToast('Video tạm dừng vì bạn vừa chuyển sang tab khác.');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [pauseOnTabHidden, antiSeekEnabled, isPlaying, pausePlayback, showToast]);

  // ── FULLSCREEN LISTENER ──────────────────────────────────────────────────────
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const togglePlay = () => {
    if (activeCheckpoint) return;
    if (isPlaying) pausePlayback();
    else playPlayback();
  };

  const toggleMute = () => {
    if (engine === 'youtube' && ytPlayerRef.current) {
      if (isMuted) ytPlayerRef.current.unMute();
      else ytPlayerRef.current.mute();
      setIsMuted(!isMuted);
    } else if (engine === 'html5' && html5VideoRef.current) {
      html5VideoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await wrapperRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {}
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * duration;

    if (antiSeekEnabled && !videoCompleted && targetSec > maxWatchedSec + 0.5) {
      showToast('Bạn chỉ có thể tua lại đoạn đã xem trong lần học đầu tiên.');
      return;
    }
    seekToTime(targetSec);
  };

  const handleVerifyCheckpoint = () => {
    if (!activeCheckpoint) return;
    let passed = false;

    if (activeCheckpoint.type === 'match_pairs' && activeCheckpoint.pairs) {
      const total = activeCheckpoint.pairs.length;
      if (Object.keys(matchedPairs).length < total) {
        setCheckpointError('Vui lòng ghép đủ tất cả các cặp trước khi xác nhận.');
        return;
      }
      passed = activeCheckpoint.pairs.every((_, leftIdx) => matchedPairs[leftIdx] === leftIdx);
    } else if (activeCheckpoint.type === 'single_choice') {
      if (selectedSingleIdx === null) {
        setCheckpointError('Vui lòng chọn một phương án trả lời.');
        return;
      }
      passed = selectedSingleIdx === (activeCheckpoint.correctIndex ?? 0);
    }

    if (!passed) {
      setCheckpointError('Chưa chính xác! Hãy đọc kỹ lại nội dung và thử ghép lại nhé.');
      setMatchedPairs({});
      setSelectedLeftIdx(null);
      return;
    }

    const updatedPassed = Array.from(new Set([...passedCheckpoints, activeCheckpoint.id]));
    setPassedCheckpoints(updatedPassed);
    passedCpRef.current = updatedPassed;
    setActiveCheckpoint(null);
    setCheckpointError(null);
    emitHeartbeat(true, undefined, updatedPassed);
    showToast('Chính xác! Video tiếp tục phát phân đoạn tiếp theo.');
    setTimeout(() => playPlayback(), 150);
  };

  const watchedPercent =
    duration > 0 ? Math.min(100, Math.round((maxWatchedSec / duration) * 100)) : videoCompleted ? 100 : 0;
  const currentPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Empty / Pending video URL state (graceful fallback before author uploads YouTube Unlisted)
  if (engine === 'empty') {
    return (
      <div className="rounded-3xl border border-purple-500/30 bg-gradient-to-br from-[#1B1035] to-[#0F172A] p-7 sm:p-8 text-center space-y-4 shadow-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Dữ liệu Video bài giảng chưa được cập nhật</span>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mx-auto text-amber-400">
          <Play className="w-7 h-7" />
        </div>
        <div className="space-y-1.5 max-w-lg mx-auto">
          <h4 className="font-serif font-bold text-base sm:text-lg text-white">{title}</h4>
          <p className="text-xs sm:text-sm text-purple-200/85 font-serif leading-relaxed">
            Video bài giảng cho phần này hiện đang được hoàn thiện và cập nhật. Bạn vẫn có thể học trọn vẹn qua{' '}
            <strong>Dàn ý bài giảng</strong>, <strong>Vòng Nến Mùa Vọng</strong> và{' '}
            <strong>Bảng Ghi Nhớ</strong> ngay bên dưới.
          </p>
        </div>
        {!videoCompleted ? (
          <button
            type="button"
            onClick={() => {
              completedRef.current = true;
              setVideoCompleted(true);
              onVideoCompleted?.();
            }}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs transition cursor-pointer inline-flex items-center gap-2 shadow-lg shadow-amber-500/20"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Xác Nhận Đã Đọc Nội Dung Bài Giảng →</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-serif font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Đã xác nhận hoàn thành Chặng 3 — Bạn có thể sang Chặng 4 (Quiz).</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="relative rounded-3xl overflow-hidden bg-slate-950 border border-purple-500/35 shadow-2xl select-none"
    >
      {/* Top Status Strip */}
      <div className="px-4 py-2.5 bg-slate-950/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          {antiSeekEnabled && !videoCompleted ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold">
              <Lock className="w-3 h-3" />
              <span>Chế độ học trọn vẹn</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Đã Hoàn Tất • Mở Khóa Tua Ôn Tập</span>
            </span>
          )}
          <span className="hidden sm:inline-flex items-center gap-1 text-slate-400 font-mono">
            <Subtitles className="w-3.5 h-3.5 text-purple-400" />
            <span>Phụ đề Tiếng Việt</span>
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-amber-300 font-bold">
          <span>Tiến độ xem: {watchedPercent}%</span>
          {checkpoints.length > 0 && (
            <span className="text-purple-300">
              • Điểm dừng: {passedCheckpoints.length}/{checkpoints.length}
            </span>
          )}
        </div>
      </div>

      {/* Main 16:9 Media Viewport */}
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        {engine === 'youtube' ? (
          <>
            <div ref={ytContainerRef} className="w-full h-full pointer-events-none" />
            {/* Transparent click-shield over YouTube iframe to prevent skipping/leaving */}
            <div
              onClick={togglePlay}
              className="absolute inset-0 z-10 cursor-pointer flex items-center justify-center group"
              aria-label={isPlaying ? 'Tạm dừng video' : 'Phát video'}
            >
              {!isPlaying && !activeCheckpoint && (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/95 text-slate-950 flex items-center justify-center shadow-2xl shadow-amber-500/40 group-hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 fill-slate-950 ml-1" />
                </div>
              )}
            </div>
          </>
        ) : (
          <video
            ref={html5VideoRef}
            src={mediaUrl}
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
            onClick={togglePlay}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setIsReady(true);
              setDuration(v.duration || 0);
              durationRef.current = v.duration || 0;
              if (config?.forceSubtitlesOn !== false && v.textTracks && v.textTracks.length > 0) {
                v.textTracks[0].mode = 'showing';
              }
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => {
              setIsPlaying(false);
              emitHeartbeat(true);
            }}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              evaluateTick(v.currentTime, v.duration || durationRef.current);
            }}
            onSeeking={(e) => {
              const v = e.currentTarget;
              if (antiSeekEnabled && !completedRef.current && v.currentTime > maxWatchedRef.current + 1.5) {
                v.currentTime = maxWatchedRef.current;
                showToast('Lần xem đầu tiên đã khóa tua nhanh — hãy xem trọn vẹn bài giảng nhé!');
              }
            }}
            onRateChange={(e) => {
              const v = e.currentTarget;
              if (antiSeekEnabled && !completedRef.current && v.playbackRate > maxPlaybackRate) {
                v.playbackRate = maxPlaybackRate;
                showToast(`Tốc độ xem tối đa lần đầu là ${maxPlaybackRate}x.`);
              }
            }}
            onEnded={(e) => {
              const v = e.currentTarget;
              evaluateTick(v.duration || durationRef.current, v.duration || durationRef.current);
            }}
          >
            {config?.subtitleVttUrl && (
              <track
                kind="subtitles"
                src={config.subtitleVttUrl}
                srcLang="vi"
                label="Tiếng Việt"
                default
              />
            )}
          </video>
        )}

        {/* Toast Notification Overlay */}
        {toastMsg && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-md px-4 py-2 rounded-2xl bg-slate-900/95 border border-amber-400/60 text-amber-200 text-xs font-serif font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* ── IN-VIDEO POP-UP CHECKPOINT OVERLAY ── */}
        {activeCheckpoint && (
          <div className="absolute inset-0 z-40 bg-[#120926]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <div className="w-full max-w-xl rounded-3xl bg-[#1D1138] border-2 border-amber-400/70 p-5 sm:p-6 shadow-2xl space-y-4 text-stone-100 my-auto">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[11px] font-bold uppercase">
                  <VeriduStarIcon className="w-3.5 h-3.5" />
                  <span>Điểm Dừng Ôn Tập • {formatTime(activeCheckpoint.atSeconds)}</span>
                </span>
                <span className="text-[11px] text-purple-300 font-serif">Trả lời đúng để xem tiếp</span>
              </div>

              <h4 className="font-serif font-bold text-base sm:text-lg text-white leading-snug">
                {activeCheckpoint.prompt}
              </h4>

              {/* Match Pairs UI (Mobile-friendly tap-to-match) */}
              {activeCheckpoint.type === 'match_pairs' && activeCheckpoint.pairs && (
                <div className="space-y-3">
                  <p className="text-[11px] text-purple-200 font-serif italic">
                    Chạm chọn 1 ô bên trái, sau đó chạm vào ô tương ứng bên phải để ghép đôi:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      {activeCheckpoint.pairs.map((p, lIdx) => {
                        const isSelected = selectedLeftIdx === lIdx;
                        const matchedR = matchedPairs[lIdx];
                        return (
                          <button
                            key={lIdx}
                            type="button"
                            onClick={() => setSelectedLeftIdx(lIdx)}
                            className={`w-full p-3 rounded-2xl border text-left text-xs font-serif transition cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500 text-slate-950 font-bold border-amber-300 shadow-lg'
                                : matchedR !== undefined
                                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                                : 'bg-white/5 border-purple-400/30 text-stone-100 hover:border-amber-400/60'
                            }`}
                          >
                            <div className="font-bold">{p.left}</div>
                            {matchedR !== undefined && activeCheckpoint.pairs?.[matchedR] && (
                              <div className="text-[10px] mt-1 text-emerald-300 font-mono">
                                → {activeCheckpoint.pairs[matchedR].right}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2">
                      {shuffledRightIndices.map((rIdx) => {
                        const pair = activeCheckpoint.pairs?.[rIdx];
                        if (!pair) return null;
                        const isUsed = Object.values(matchedPairs).includes(rIdx);
                        return (
                          <button
                            key={rIdx}
                            type="button"
                            disabled={selectedLeftIdx === null}
                            onClick={() => {
                              if (selectedLeftIdx === null) return;
                              setMatchedPairs((prev) => ({ ...prev, [selectedLeftIdx]: rIdx }));
                              setSelectedLeftIdx(null);
                              setCheckpointError(null);
                            }}
                            className={`w-full p-3 rounded-2xl border text-left text-xs font-serif transition ${
                              isUsed
                                ? 'bg-purple-900/40 border-purple-500/40 text-purple-300 opacity-75'
                                : selectedLeftIdx !== null
                                ? 'bg-amber-500/15 border-amber-400/60 text-amber-100 hover:bg-amber-500/30 cursor-pointer'
                                : 'bg-white/5 border-white/15 text-stone-300 cursor-not-allowed opacity-70'
                            }`}
                          >
                            {pair.right}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Single Choice UI */}
              {activeCheckpoint.type === 'single_choice' && activeCheckpoint.options && (
                <div className="space-y-2">
                  {activeCheckpoint.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedSingleIdx(idx);
                        setCheckpointError(null);
                      }}
                      className={`w-full p-3 rounded-2xl border text-left text-xs sm:text-sm font-serif transition cursor-pointer ${
                        selectedSingleIdx === idx
                          ? 'bg-amber-500 text-slate-950 font-bold border-amber-300'
                          : 'bg-white/5 border-purple-400/30 text-stone-100 hover:border-amber-400/60'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  ))}
                </div>
              )}

              {checkpointError && (
                <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-serif">
                  {checkpointError}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleVerifyCheckpoint}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs shadow-lg cursor-pointer"
                >
                  Xác Nhận &amp; Tiếp Tục Xem Video →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Anti-Seek Control Bar */}
      <div className="bg-slate-950/95 px-4 py-3 space-y-2.5 border-t border-white/10">
        {/* 2-Layer Scrubber Bar with Checkpoint Markers */}
        <div
          onClick={handleProgressBarClick}
          className="relative h-2.5 w-full rounded-full bg-slate-800 cursor-pointer group"
          title={
            antiSeekEnabled && !videoCompleted
              ? 'Chỉ được tua lại phần đã xem'
              : 'Nhấp để tua đến vị trí bất kỳ'
          }
        >
          {/* Max Watched Buffer */}
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-purple-500/45 transition-all"
            style={{ width: `${watchedPercent}%` }}
          />
          {/* Current Playback Fill */}
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
            style={{ width: `${currentPercent}%` }}
          />
          {/* Checkpoint Diamond Markers */}
          {duration > 0 &&
            checkpoints.map((cp) => {
              const leftPct = Math.min(98, Math.max(2, (cp.atSeconds / duration) * 100));
              const isDone = passedCheckpoints.includes(cp.id);
              return (
                <span
                  key={cp.id}
                  style={{ left: `${leftPct}%` }}
                  title={`Điểm dừng tương tác (${formatTime(cp.atSeconds)})`}
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 shadow ${
                    isDone
                      ? 'bg-emerald-400 border-slate-950'
                      : 'bg-amber-400 border-slate-950 animate-pulse'
                  }`}
                />
              );
            })}
        </div>

        {/* Bottom Controls Row */}
        <div className="flex items-center justify-between gap-2 text-stone-200">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              disabled={!isReady && engine === 'youtube'}
              className="w-9 h-9 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
              title={isPlaying ? 'Tạm dừng' : 'Phát'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={() => seekToTime(Math.max(0, currentTime - 10))}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono flex items-center gap-1 cursor-pointer"
              title="Tua lùi 10 giây"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>-10s</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 cursor-pointer"
              title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-stone-200" />}
            </button>

            <span className="text-xs font-mono text-slate-300">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-block text-[11px] font-mono text-slate-400 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800">
              {maxPlaybackRate}x
            </span>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 cursor-pointer"
              title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
