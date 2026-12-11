'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Lock, Play, Pause, Volume2, Shield, CheckCircle2, Save, Loader2 } from 'lucide-react';
import { VeriduScriptureIcon } from '@/components/icons/VeriduIcons';
import { SilenceStationConfig, SectionProgressState } from '@/types/lms';

interface SilenceStationStageProps {
  courseId: number | string;
  lessonId: number | string;
  sectionId: number | string;
  config: SilenceStationConfig;
  initialState?: SectionProgressState;
  isLoggedIn: boolean;
  isAlreadyCompleted?: boolean;
  onGateChange: (ready: boolean, statePatch?: Partial<SectionProgressState>) => void;
}

function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function SilenceStationStage({
  courseId,
  lessonId,
  sectionId,
  config,
  initialState,
  isLoggedIn,
  isAlreadyCompleted = false,
  onGateChange,
}: SilenceStationStageProps) {
  const targetSeconds = Math.max(10, config.silenceDurationSeconds || 120);
  const minJournalChars = Math.max(5, config.minJournalChars || 15);
  const pauseOnTabHidden = config.pauseOnTabHidden !== false;

  const [timerStarted, setTimerStarted] = useState(
    Boolean(isAlreadyCompleted || initialState?.silenceCompleted)
  );
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState<number>(
    isAlreadyCompleted || initialState?.silenceCompleted
      ? targetSeconds
      : initialState?.silenceElapsedSec || 0
  );
  const [pausedByTab, setPausedByTab] = useState(false);

  const [reflection, setReflection] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingJournal, setSavingJournal] = useState(false);
  const loadedRef = useRef(false);

  const silenceDone = elapsedSec >= targetSeconds;
  const journalValid = reflection.trim().length >= minJournalChars;

  // Load saved private reflection (Supabase if logged in, localStorage for guest Lesson 1 preview)
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    const localKey = `veridu_lms_silence_${sectionId}`;
    const cached = typeof window !== 'undefined' ? localStorage.getItem(localKey) : null;
    if (cached) setReflection(cached);

    if (isLoggedIn) {
      fetch(`/api/lms/submission?sectionId=${sectionId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data?.success && data.submission?.payload?.reflection) {
            setReflection(String(data.submission.payload.reflection));
          }
        })
        .catch(() => {});
    }
  }, [sectionId, isLoggedIn]);

  // Countdown interval
  useEffect(() => {
    if (!timerRunning || silenceDone) return;
    const interval = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= targetSeconds) {
          setTimerRunning(false);
          return targetSeconds;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, silenceDone, targetSeconds]);

  // Pause silence timer when student leaves the tab (prevents background tab cheating)
  useEffect(() => {
    if (!pauseOnTabHidden) return;
    const handleVisibility = () => {
      if (document.hidden && timerRunning && !silenceDone) {
        setTimerRunning(false);
        setPausedByTab(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [pauseOnTabHidden, timerRunning, silenceDone]);

  // Report gate readiness to parent player
  useEffect(() => {
    const ready = Boolean(isAlreadyCompleted || (silenceDone && journalValid));
    onGateChange(ready, {
      silenceElapsedSec: elapsedSec,
      silenceCompleted: silenceDone,
    });
  }, [silenceDone, journalValid, elapsedSec, isAlreadyCompleted, onGateChange]);

  const handleSaveJournal = async () => {
    if (!journalValid) return;
    const trimmed = reflection.trim();
    if (typeof window !== 'undefined') {
      localStorage.setItem(`veridu_lms_silence_${sectionId}`, trimmed);
    }

    if (!isLoggedIn) {
      setSavedNotice('Đã lưu tạm trên thiết bị (Đăng nhập để đồng bộ nhật ký riêng tư lên tài khoản).');
      return;
    }

    try {
      setSavingJournal(true);
      setSavedNotice(null);
      const res = await fetch('/api/lms/submission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          lessonId,
          sectionId,
          submissionType: 'silence_journal',
          payload: {
            reflection: trimmed,
            silenceSecondsCompleted: elapsedSec,
          },
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setSavedNotice('Đã lưu Nhật ký Thinh lặng riêng tư của bạn.');
      }
    } catch {
      setSavedNotice('Đã lưu cục bộ trên máy.');
    } finally {
      setSavingJournal(false);
    }
  };

  const remainingSec = Math.max(0, targetSeconds - elapsedSec);
  const progressRatio = Math.min(1, elapsedSec / targetSeconds);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  return (
    <div className="space-y-7 text-purple-50">
      {/* Sanctuary Intro Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-purple-950/60 border border-purple-400/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-amber-300 shrink-0">
            <VeriduScriptureIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-300 font-bold">
              VIA · TRẠM THINH LẶNG BÊN LỜI CHÚA
            </div>
            <p className="text-xs text-purple-200/85 font-serif mt-0.5">
              Tạm gác mọi ồn ào và thanh tiến độ để tâm hồn lắng đọng trước Lời Chúa.
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-white/5 border border-purple-400/30 text-purple-200">
          {config.scriptureTranslation || 'Bản dịch CGKPV'}
        </span>
      </div>

      {/* Gospel Proclamation Block */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#241345] to-[#1A0D33] border border-purple-400/35 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-400/20 pb-3">
          <h3 className="font-serif font-bold text-base sm:text-lg text-amber-300">
            Công Bố Lời Chúa — {config.scriptureReference}
          </h3>
          {config.scriptureAudioUrl ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-purple-200 font-serif">
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span>Nghe công bố song song</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-purple-300/75 font-serif italic">
              <Volume2 className="w-3.5 h-3.5 text-amber-400/70" />
              <span>Audio công bố Lời Chúa đang được cập nhật</span>
            </span>
          )}
        </div>

        {config.scriptureAudioUrl && (
          <audio src={config.scriptureAudioUrl} controls className="w-full h-10" />
        )}

        <blockquote className="font-serif italic text-base sm:text-xl leading-[1.9] text-stone-100 border-l-4 border-amber-400 pl-5 py-1">
          “{config.scriptureText}”
        </blockquote>
        <div className="text-right font-mono text-xs text-amber-300/90 font-semibold">
          — {config.scriptureReference} ({config.scriptureTranslation || 'CGKPV'})
        </div>
      </div>

      {/* 120-Second Mandatory Silence Countdown */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#160B2B] border border-purple-400/30 text-center space-y-5 shadow-xl">
        <div className="space-y-1">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-purple-300 font-bold">
            ĐỒNG HỒ THINH LẶNG BẮT BUỘC ({Math.round(targetSeconds / 60)} PHÚT)
          </div>
          <p className="font-serif italic text-sm sm:text-base text-amber-200/95 max-w-xl mx-auto pt-2 leading-relaxed">
            “{config.meditationQuote}”
            {config.meditationRef && (
              <span className="block not-italic font-mono text-xs text-purple-300 mt-1">
                ({config.meditationRef})
              </span>
            )}
          </p>
        </div>

        {/* Circular Timer Ring */}
        <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132">
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="rgba(168, 85, 247, 0.2)"
              strokeWidth="7"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={silenceDone ? '#34D399' : '#F59E0B'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {silenceDone ? (
              <>
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-1" />
                <span className="text-[11px] font-mono font-bold text-emerald-300">HOÀN TẤT</span>
              </>
            ) : (
              <>
                <span className="font-mono font-black text-2xl text-amber-300">
                  {formatMMSS(remainingSec)}
                </span>
                <span className="text-[10px] font-serif text-purple-300">còn lại</span>
              </>
            )}
          </div>
        </div>

        {!silenceDone && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setTimerStarted(true);
                setPausedByTab(false);
                setTimerRunning((prev) => !prev);
              }}
              className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition"
            >
              {timerRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Tạm Dừng Thinh Lặng</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>{timerStarted ? 'Tiếp Tục Thinh Lặng' : 'Bắt Đầu 2 Phút Thinh Lặng'}</span>
                </>
              )}
            </button>
            {pausedByTab && (
              <p className="text-xs text-amber-300 font-serif">
                Đồng hồ vừa tạm dừng vì bạn rời khỏi trang — hãy ở lại và tiếp tục nhé.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Private Silence Journal */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#1E103B] border border-purple-400/35 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <h4 className="font-serif font-bold text-sm sm:text-base text-white">
              Nhật Ký Thinh Lặng (Hoàn Toàn Riêng Tư)
            </h4>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
            <Lock className="w-3 h-3" />
            <span>Chỉ mình bạn thấy</span>
          </span>
        </div>

        <p className="font-serif italic text-xs sm:text-sm text-purple-200 leading-relaxed">
          {config.journalPrompt}
        </p>

        <textarea
          value={reflection}
          onChange={(e) => {
            setReflection(e.target.value);
            if (typeof window !== 'undefined') {
              localStorage.setItem(`veridu_lms_silence_${sectionId}`, e.target.value);
            }
          }}
          rows={4}
          placeholder="Viết ít nhất 1 câu chân thành thưa với Chúa lúc này (nội dung này không công khai cho lớp)..."
          className="w-full rounded-2xl bg-[#120824] border border-purple-400/30 focus:border-amber-400 focus:outline-none p-4 text-sm font-serif text-white placeholder:text-purple-300/50 leading-relaxed"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-serif">
            {journalValid ? (
              <span className="text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Đã đủ nội dung ({reflection.trim().length} ký tự)</span>
              </span>
            ) : (
              <span className="text-amber-300/90">
                Cần thêm ít nhất {Math.max(0, minJournalChars - reflection.trim().length)} ký tự để mở khóa Chặng 3.
              </span>
            )}
            {savedNotice && <div className="text-[11px] text-purple-300 mt-1">{savedNotice}</div>}
          </div>

          <button
            type="button"
            disabled={!journalValid || savingJournal}
            onClick={handleSaveJournal}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-serif font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            {savingJournal ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Lưu Nhật Ký Riêng Tư</span>
          </button>
        </div>
      </div>
    </div>
  );
}
