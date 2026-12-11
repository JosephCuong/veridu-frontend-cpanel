'use client';

import React, { useEffect, useState } from 'react';
import { Award, Calendar, CheckCircle2, Volume2, ArrowRight, Loader2 } from 'lucide-react';
import {
  VeriduCandleIcon,
  VeriduCrossIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import { ClosingPrayerConfig, SectionProgressState } from '@/types/lms';

interface ClosingPrayerStageProps {
  courseId: number | string;
  lessonId: number | string;
  config: ClosingPrayerConfig;
  initialState?: SectionProgressState;
  isLoggedIn: boolean;
  isAlreadyCompleted?: boolean;
  onGateChange: (ready: boolean, statePatch?: Partial<SectionProgressState>) => void;
  onBadgeAwarded?: (badgeName: string) => void;
}

export default function ClosingPrayerStage({
  courseId,
  lessonId,
  config,
  initialState,
  isLoggedIn,
  isAlreadyCompleted = false,
  onGateChange,
  onBadgeAwarded,
}: ClosingPrayerStageProps) {
  const [prayed, setPrayed] = useState(Boolean(isAlreadyCompleted || initialState?.badgeAwarded));
  const [awarding, setAwarding] = useState(false);

  useEffect(() => {
    onGateChange(prayed, { badgeAwarded: prayed });
  }, [prayed, onGateChange]);

  const handleConfirmPrayer = async () => {
    setPrayed(true);
    if (!config.badge) return;

    if (!isLoggedIn) {
      onBadgeAwarded?.(config.badge.name);
      return;
    }

    try {
      setAwarding(true);
      await fetch('/api/lms/badge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          lessonId,
          badgeSlug: config.badge.slug,
          badgeName: config.badge.name,
          badgeDescription: config.badge.description,
          badgeIcon: config.badge.icon || 'candle_hope',
        }),
      });
      onBadgeAwarded?.(config.badge.name);
    } catch {
      // still allow smooth completion
    } finally {
      setAwarding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Closing Liturgical Prayer Box */}
      <div className="p-6 sm:p-9 rounded-3xl bg-gradient-to-br from-[#231144] via-[#1B0E35] to-[#130A26] border-2 border-amber-500/50 text-center space-y-5 shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
          <VeriduCrossIcon className="w-3.5 h-3.5" />
          <span>{config.ritualNote || 'Nghi Thức Kết Thúc • Làm Dấu Thánh Giá'}</span>
        </div>

        <blockquote className="font-serif italic text-base sm:text-xl text-stone-100 leading-[1.9] max-w-2xl mx-auto">
          “{config.prayerText}”
        </blockquote>

        {config.prayerAudioUrl && (
          <div className="max-w-md mx-auto pt-2 flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-amber-400 shrink-0" />
            <audio src={config.prayerAudioUrl} controls className="w-full h-10" />
          </div>
        )}

        <div className="pt-2">
          {!prayed ? (
            <button
              type="button"
              disabled={awarding}
              onClick={handleConfirmPrayer}
              className="px-7 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-serif font-black text-sm shadow-xl shadow-amber-500/30 hover:scale-105 transition inline-flex items-center gap-2 cursor-pointer"
            >
              {awarding ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Amen — Xác Nhận Hoàn Tất &amp; Mở Khóa Huy Hiệu</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs sm:text-sm font-serif font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tạ ơn Chúa! Bạn đã hoàn tất lời nguyện kết bài học.</span>
            </div>
          )}
        </div>
      </div>

      {/* Electronic Badge Unlock Card */}
      {config.badge && (
        <div
          className={`p-5 sm:p-6 rounded-3xl border flex flex-col sm:flex-row items-center gap-5 transition-all ${
            prayed
              ? 'bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-amber-500/10 border-amber-400/60 shadow-xl'
              : 'bg-[var(--bg-main)] border-[var(--border-card)] opacity-75'
          }`}
        >
          <div
            className={`w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 border-2 ${
              prayed
                ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 border-yellow-200 shadow-lg shadow-amber-500/30'
                : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}
          >
            {config.badge.icon === 'star_veritas' ? (
              <VeriduStarIcon className="w-10 h-10" />
            ) : config.badge.icon?.startsWith('candle_') ? (
              <VeriduCandleIcon lit={prayed} className="w-10 h-10" />
            ) : (
              <Award className="w-10 h-10" />
            )}
          </div>
          <div className="text-center sm:text-left space-y-1 flex-1">
            <div className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
              {prayed ? 'HUY HIỆU ĐIỆN TỬ ĐÃ MỞ KHÓA' : 'HUY HIỆU PHẦN THƯỞNG BÀI HỌC'}
            </div>
            <h4 className="font-serif font-black text-lg sm:text-xl text-[var(--text-main)]">
              {config.badge.name}
            </h4>
            <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
              {config.badge.description}
            </p>
            {prayed && !isLoggedIn && (
              <p className="text-[11px] font-serif text-amber-400 pt-1">
                * Đăng nhập hoặc đăng ký tài khoản VERIDU để lưu vĩnh viễn huy hiệu này vào Hồ sơ học tập của bạn!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Blended Learning Parish Reminder & Next Lesson Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {config.parishMeetupNote && (
          <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400 font-mono">
              <Calendar className="w-4 h-4" />
              <span>Đồng Hành Tại Giáo Xứ</span>
            </div>
            <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
              {config.parishMeetupNote}
            </p>
          </div>
        )}

        {config.nextLessonPreview && (
          <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">
              <ArrowRight className="w-4 h-4" />
              <span>Chặng Hành Trình Tiếp Theo</span>
            </div>
            <h5 className="font-serif font-bold text-sm text-[var(--text-main)]">
              {config.nextLessonPreview.title}
            </h5>
            <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
              {config.nextLessonPreview.summary}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
