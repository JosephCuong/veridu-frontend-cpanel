'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Mail,
  ShieldCheck,
  CalendarDays,
  Send,
  Loader2,
  ClipboardList,
  Check,
} from 'lucide-react';
import { SectionProgressState, UdlChallengeConfig } from '@/types/lms';

const DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

interface UdlChallengeStageProps {
  courseId: number | string;
  courseTitle: string;
  lessonId: number | string;
  sectionId: number | string;
  config: UdlChallengeConfig;
  initialState?: SectionProgressState;
  isLoggedIn: boolean;
  isAlreadyCompleted?: boolean;
  onGateChange: (ready: boolean, statePatch?: Partial<SectionProgressState>) => void;
}

export default function UdlChallengeStage({
  courseId,
  courseTitle,
  lessonId,
  sectionId,
  config,
  initialState,
  isLoggedIn,
  isAlreadyCompleted = false,
  onGateChange,
}: UdlChallengeStageProps) {
  const [selectedChoiceId, setSelectedChoiceId] = useState<number | null>(
    initialState?.udlChoiceId || null
  );
  const [dailyChecks, setDailyChecks] = useState<boolean[]>([false, false, false, false, false, false, false]);
  const [journalText, setJournalText] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [zaloCopied, setZaloCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ text: string; type: 'ok' | 'info' } | null>(null);
  const [committed, setCommitted] = useState<boolean>(
    Boolean(isAlreadyCompleted || initialState?.udlCompleted)
  );

  // Load saved submission from Supabase / localStorage
  useEffect(() => {
    const localKey = `veridu_lms_udl_${sectionId}`;
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(localKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.selectedChoiceId) setSelectedChoiceId(parsed.selectedChoiceId);
          if (Array.isArray(parsed.dailyChecks)) setDailyChecks(parsed.dailyChecks);
          if (parsed.journalText) setJournalText(parsed.journalText);
          if (parsed.proofUrl) setProofUrl(parsed.proofUrl);
          if (parsed.committed) setCommitted(true);
        }
      } catch {}
    }

    if (isLoggedIn) {
      fetch(`/api/lms/submission?sectionId=${sectionId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data?.success && data.submission?.payload) {
            const p = data.submission.payload;
            if (p.selectedChoiceId) setSelectedChoiceId(Number(p.selectedChoiceId));
            if (Array.isArray(p.dailyChecks)) setDailyChecks(p.dailyChecks);
            if (p.journalText) setJournalText(String(p.journalText));
            if (p.proofUrl) setProofUrl(String(p.proofUrl));
            setCommitted(true);
          }
        })
        .catch(() => {});
    }
  }, [sectionId, isLoggedIn]);

  // Report readiness (choosing 1/3 challenge + confirming commitment unlocks Stage 6 right away; student can come back during the 7 days to update checklist & proof!)
  useEffect(() => {
    const ready = Boolean(isAlreadyCompleted || (selectedChoiceId !== null && committed));
    onGateChange(ready, {
      udlChoiceId: selectedChoiceId || undefined,
      udlCompleted: ready,
    });
  }, [selectedChoiceId, committed, isAlreadyCompleted, onGateChange]);

  const activeChoice = (config.choices || []).find((c) => c.id === selectedChoiceId) || null;

  const handleCopyZalo = () => {
    const text =
      config.parentZaloTemplate ||
      `Kính chào Quý Phụ huynh! Con vừa chọn thử thách 7 ngày "${config.challengeTitle}" (${
        activeChoice?.title || ''
      }) trong khóa học ${courseTitle} trên VERIDU. Kính nhờ ba/mẹ đồng hành và khích lệ con trong tuần này nhé!`;
    navigator.clipboard.writeText(text);
    setZaloCopied(true);
    setTimeout(() => setZaloCopied(false), 2500);
  };

  const handleSaveCommitment = async () => {
    if (!selectedChoiceId || !activeChoice) return;
    setCommitted(true);

    const payload = {
      selectedChoiceId,
      selectedChoiceTitle: activeChoice.title,
      dailyChecks,
      journalText: journalText.trim(),
      proofUrl: proofUrl.trim(),
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(
        `veridu_lms_udl_${sectionId}`,
        JSON.stringify({ ...payload, committed: true })
      );
    }

    if (!isLoggedIn) {
      setSaveMessage({
        text: 'Đã ghi nhận cam kết tạm thời trên thiết bị (Đăng nhập để đồng bộ lên hồ sơ và gửi email cho phụ huynh).',
        type: 'info',
      });
      return;
    }

    try {
      setSaving(true);
      setSaveMessage(null);
      const res = await fetch('/api/lms/submission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          lessonId,
          sectionId,
          submissionType: 'udl_challenge',
          payload,
          parentEmail: parentEmail.trim() || undefined,
          courseTitle,
          challengeTitle: config.challengeTitle,
          selectedOptionTitle: activeChoice.title,
          selectedOptionDescription: activeChoice.description,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setSaveMessage({
          text: data.emailSent
            ? 'Đã lưu cam kết thực hành 7 ngày và gửi email tóm tắt tới Phụ huynh thành công!'
            : 'Đã lưu cam kết & tiến độ thực hành 7 ngày vào tài khoản VERIDU!',
          type: 'ok',
        });
      }
    } catch {
      setSaveMessage({ text: 'Đã lưu cục bộ trên máy.', type: 'info' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-purple-950/70 via-indigo-950/60 to-slate-900 border border-purple-500/35 space-y-2 text-stone-100">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-300 font-bold block">
          DỰ ÁN THỰC HÀNH {config.durationDays || 7} NGÀY • ĐA DẠNG BIỂU ĐẠT (UDL)
        </span>
        <h3 className="font-serif font-black text-lg sm:text-xl text-white">
          {config.challengeTitle}
        </h3>
        <p className="text-xs sm:text-sm font-serif text-purple-200/90 leading-relaxed">
          Hãy chọn <strong>1 trong {config.choices?.length || 3} thử thách</strong> phù hợp nhất với hoàn cảnh của bạn để thực hành từ Thứ Hai đến Thứ Bảy và đồng hành cùng gia đình.
        </p>
      </div>

      {/* 3 UDL Challenge Option Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(config.choices || []).map((choice) => {
          const isPicked = selectedChoiceId === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              onClick={() => setSelectedChoiceId(choice.id)}
              className={`p-5 rounded-3xl border text-left flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                isPicked
                  ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/30 shadow-lg'
                  : 'bg-[var(--bg-main)] border-[var(--border-card)] hover:border-purple-500/50'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      isPicked
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                    }`}
                  >
                    Lựa chọn {choice.id}
                  </span>
                  {isPicked && <CheckCircle2 className="w-5 h-5 text-amber-500" />}
                </div>
                <h4 className="font-serif font-bold text-base text-[var(--text-main)]">
                  {choice.title}
                </h4>
                <div className="text-[11px] font-serif italic text-amber-500">{choice.subtitle}</div>
                <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                  {choice.description}
                </p>
              </div>
              <div className="pt-3 border-t border-[var(--border-card)] text-[11px] font-serif text-[var(--text-muted)]">
                <strong className="text-[var(--text-main)]">Minh chứng:</strong> {choice.evidenceHint}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive 7-Day Tracker & Evidence Submission (shown once a choice is picked) */}
      {activeChoice && (
        <div className="p-5 sm:p-6 rounded-3xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-5 animate-in fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-card)] pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-amber-500" />
              <h4 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                Bảng Theo Dõi 7 Ngày — {activeChoice.title}
              </h4>
            </div>
            <span className="text-xs font-mono text-emerald-500 font-bold">
              {dailyChecks.filter(Boolean).length}/7 ngày đã hoàn thành
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {DAY_LABELS.map((day, idx) => {
              const checked = Boolean(dailyChecks[idx]);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() =>
                    setDailyChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  className={`py-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                    checked
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 font-bold'
                      : 'bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-muted)] hover:border-amber-500/50'
                  }`}
                >
                  <span className="text-[11px] font-mono">{day}</span>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                      checked
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'border-slate-600'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Reflection & Optional Proof */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-serif font-bold text-[var(--text-main)]">
                Nhật ký ngắn / Chia sẻ thực hành (50–100 chữ — có thể bổ sung cuối tuần)
              </label>
              <textarea
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
                rows={3}
                placeholder="Ghi lại trải nghiệm vượt qua cám dỗ, niềm vui cầu nguyện cùng gia đình hoặc thông điệp bạn muốn gửi gắm..."
                className="w-full rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] focus:border-amber-500 focus:outline-none p-3 text-xs sm:text-sm font-serif text-[var(--text-main)]"
              />
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-serif font-bold text-[var(--text-main)]">
                  Liên kết ảnh/sản phẩm minh chứng (Tùy chọn — không yêu cầu lộ mặt)
                </label>
                <input
                  type="url"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  placeholder="https://... (Ảnh góc cầu nguyện / thiết kế / bảng tick)"
                  className="w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] focus:border-amber-500 focus:outline-none px-3 py-2 text-xs text-[var(--text-main)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-serif font-bold text-[var(--text-main)] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-500" />
                  <span>Email Phụ huynh để gửi tóm tắt nhiệm vụ (Tùy chọn)</span>
                </label>
                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="phuhuynh@gmail.com"
                  className="w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] focus:border-amber-500 focus:outline-none px-3 py-2 text-xs text-[var(--text-main)]"
                />
              </div>
            </div>
          </div>

          {/* Safe Environment + Zalo Parent Message Helper */}
          <div className="p-4 rounded-2xl bg-indigo-950/35 border border-indigo-500/30 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>An Toàn Số (Safe Environment) &amp; Kết Nối Zalo Phụ Huynh</span>
              </div>
              <button
                type="button"
                onClick={handleCopyZalo}
                className="px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{zaloCopied ? 'Đã Sao Chép Mẫu Tin Zalo!' : 'Copy Mẫu Tin Gửi Zalo Phụ Huynh'}</span>
              </button>
            </div>
            <p className="text-[11px] font-serif text-[var(--text-muted)] leading-relaxed">
              {config.safeEnvironmentNote ||
                'Không yêu cầu đăng ảnh khuôn mặt cá nhân công khai; khuyến khích phụ huynh đồng hành và xác nhận cùng Huynh trưởng tại giáo xứ.'}
            </p>
          </div>

          {/* Confirm Commitment CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-xs font-serif">
              {saveMessage ? (
                <span className={saveMessage.type === 'ok' ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                  {saveMessage.text}
                </span>
              ) : committed ? (
                <span className="text-emerald-400 font-semibold">
                  ✓ Đã ghi nhận cam kết thử thách! Bạn có thể sang Chặng 6 ngay bây giờ.
                </span>
              ) : (
                <span className="text-[var(--text-muted)]">
                  Nhấn xác nhận cam kết để mở khóa Chặng 6 (Cầu Nguyện Kết &amp; Nhận Huy Hiệu).
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveCommitment}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{committed ? 'Cập Nhật Tiến Độ Thực Hành' : 'Xác Nhận Cam Kết Thử Thách ✓'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Optional Rubric Reference Accordion */}
      {config.rubricCriteria && config.rubricCriteria.length > 0 && (
        <details className="rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] p-4">
          <summary className="cursor-pointer font-serif font-bold text-xs text-amber-500 flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            <span>Xem Tiêu Chí Đánh Giá (Rubric 3 Mức Dành Cho Huynh Trưởng / Phụ Huynh)</span>
          </summary>
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-left border-collapse text-xs font-serif">
              <thead>
                <tr className="border-b border-[var(--border-card)] text-[11px] text-purple-400">
                  <th className="p-2">Tiêu chí</th>
                  <th className="p-2">Cần cố gắng</th>
                  <th className="p-2 text-emerald-400">Đạt yêu cầu (Mở Huy hiệu)</th>
                  <th className="p-2 text-amber-400">Xuất sắc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-card)] text-[var(--text-muted)]">
                {config.rubricCriteria.map((r, i) => (
                  <tr key={i}>
                    <td className="p-2 font-bold text-[var(--text-main)]">{r.criterion}</td>
                    <td className="p-2">{r.notYet}</td>
                    <td className="p-2">{r.achieved}</td>
                    <td className="p-2">{r.excellent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
