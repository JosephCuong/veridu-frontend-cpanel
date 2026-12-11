'use client';

import React from 'react';
import { Plus, Trash2, Lock, Award } from 'lucide-react';
import {
  VeriduCandleIcon,
  VeriduCrossIcon,
  VeriduScriptureIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import { LmsSectionConfig, LmsSectionType } from '@/types/lms';

interface LmsStageConfigEditorProps {
  sectionType: LmsSectionType;
  mediaUrl: string;
  config: LmsSectionConfig;
  onMediaUrlChange: (url: string) => void;
  onConfigChange: (nextConfig: LmsSectionConfig) => void;
}

export default function LmsStageConfigEditor({
  sectionType,
  mediaUrl,
  config,
  onMediaUrlChange,
  onConfigChange,
}: LmsStageConfigEditorProps) {
  // ── 1. POLL HOOK STAGE EDITOR ──────────────────────────────────────────────
  if (sectionType === 'poll_hook') {
    const poll = config.pollHook || {
      pollQuestion: '',
      pollOptions: [
        { key: 'A', label: '' },
        { key: 'B', label: '' },
        { key: 'C', label: '' },
      ],
      ritualAction: {
        type: 'light_advent_candle',
        candleNumber: 1,
        buttonLabel: 'Thắp Ngọn Nến Hy Vọng',
      },
    };
    const updatePoll = (patch: Partial<typeof poll>) =>
      onConfigChange({ ...config, pollHook: { ...poll, ...patch } });

    return (
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-2">
            <VeriduCandleIcon lit className="w-4 h-4 text-amber-400" />
            VIA · Khởi Hành (Thăm Dò &amp; Thắp Nến)
          </h4>
          <input
            type="text"
            value={poll.pollQuestion}
            onChange={(e) => updatePoll({ pollQuestion: e.target.value })}
            placeholder="Câu hỏi thăm dò mở đầu..."
            className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100"
          />
          <div className="space-y-2">
            {(poll.pollOptions || []).map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-xs font-bold flex items-center justify-center">
                  {opt.key}
                </span>
                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => {
                    const next = [...poll.pollOptions];
                    next[idx] = { ...next[idx], label: e.target.value };
                    updatePoll({ pollOptions: next });
                  }}
                  placeholder={`Phương án ${opt.key}`}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-xs text-stone-200"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Video Tình Huống 60s (YouTube Unlisted) &amp; Lời Dẫn Kerygma
          </h4>
          <input
            type="text"
            value={poll.introVideoUrl || ''}
            onChange={(e) => updatePoll({ introVideoUrl: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=... (Link YouTube Unlisted tình huống 60s)"
            className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs font-mono text-stone-200"
          />
          <textarea
            rows={3}
            value={poll.introScenarioText || ''}
            onChange={(e) => updatePoll({ introScenarioText: e.target.value })}
            placeholder="Tóm tắt kịch bản tình huống (hiển thị kèm video)..."
            className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-200"
          />
          <textarea
            rows={3}
            value={poll.kerygmaTranscript || ''}
            onChange={(e) => updatePoll({ kerygmaTranscript: e.target.value })}
            placeholder="Lời dẫn Kerygma (45 giây)..."
            className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-200"
          />
          <input
            type="text"
            value={poll.kerygmaAudioUrl || ''}
            onChange={(e) => updatePoll({ kerygmaAudioUrl: e.target.value })}
            placeholder="Link Audio Kerygma MP3 (tùy chọn)"
            className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs font-mono text-stone-200"
          />
        </div>

        <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] text-stone-400 block mb-1">Ngọn nến Mùa Vọng (1–4)</label>
            <input
              type="number"
              min={1}
              max={4}
              value={poll.ritualAction?.candleNumber || 1}
              onChange={(e) =>
                updatePoll({
                  ritualAction: {
                    type: 'light_advent_candle',
                    ...(poll.ritualAction || {}),
                    candleNumber: Number(e.target.value) || 1,
                  },
                })
              }
              className="w-full px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-xs text-stone-200"
            />
          </div>
          <div>
            <label className="text-[11px] text-stone-400 block mb-1">Nhãn nút Thắp Nến</label>
            <input
              type="text"
              value={poll.ritualAction?.buttonLabel || ''}
              onChange={(e) =>
                updatePoll({
                  ritualAction: {
                    type: 'light_advent_candle',
                    ...(poll.ritualAction || {}),
                    buttonLabel: e.target.value,
                  },
                })
              }
              placeholder="Thắp Ngọn Nến Hy Vọng"
              className="w-full px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-xs text-stone-200"
            />
          </div>
        </div>
      </div>
    );
  }

  // ── 2. SILENCE STATION EDITOR ──────────────────────────────────────────────
  if (sectionType === 'silence_station') {
    const s = config.silenceStation || {
      scriptureReference: 'Mc 13:33–37',
      scriptureTranslation: 'CGKPV',
      scriptureText: '',
      silenceDurationSeconds: 120,
      meditationQuote: '',
      meditationRef: '',
      journalPrompt: '',
      minJournalChars: 15,
      pauseOnTabHidden: true,
    };
    const updateS = (patch: Partial<typeof s>) =>
      onConfigChange({ ...config, silenceStation: { ...s, ...patch } });

    return (
      <div className="space-y-4 p-5 rounded-2xl bg-purple-950/35 border border-purple-500/30">
        <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-2">
          <VeriduScriptureIcon className="w-4 h-4 text-amber-300" />
          VIA · Lắng Nghe (Trạm Thinh Lặng &amp; Lời Chúa)
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={s.scriptureReference}
            onChange={(e) => updateS({ scriptureReference: e.target.value })}
            placeholder="Đoạn Lời Chúa (VD: Mc 13:33–37)"
            className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100"
          />
          <input
            type="text"
            value={s.scriptureTranslation || 'CGKPV'}
            onChange={(e) => updateS({ scriptureTranslation: e.target.value })}
            placeholder="Bản dịch (CGKPV)"
            className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100"
          />
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-200">
            <span className="text-stone-400">Thinh lặng:</span>
            <input
              type="number"
              min={10}
              value={s.silenceDurationSeconds}
              onChange={(e) => updateS({ silenceDurationSeconds: Number(e.target.value) || 120 })}
              className="w-16 bg-transparent font-mono font-bold text-amber-300 focus:outline-hidden"
            />
            <span>giây</span>
          </div>
        </div>
        <textarea
          rows={4}
          value={s.scriptureText}
          onChange={(e) => updateS({ scriptureText: e.target.value })}
          placeholder="Bản văn Lời Chúa (CGKPV)..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 leading-relaxed"
        />
        <input
          type="text"
          value={s.scriptureAudioUrl || ''}
          onChange={(e) => updateS({ scriptureAudioUrl: e.target.value })}
          placeholder="Link Audio công bố Lời Chúa MP3 (tùy chọn)"
          className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs font-mono text-stone-200"
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={s.meditationQuote}
            onChange={(e) => updateS({ meditationQuote: e.target.value })}
            placeholder="Câu suy niệm trong 2 phút thinh lặng..."
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100"
          />
          <input
            type="text"
            value={s.meditationRef || ''}
            onChange={(e) => updateS({ meditationRef: e.target.value })}
            placeholder="Trích dẫn (VD: Is 64:7)"
            className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100"
          />
        </div>
        <textarea
          rows={2}
          value={s.journalPrompt}
          onChange={(e) => updateS({ journalPrompt: e.target.value })}
          placeholder="Câu hỏi gợi ý cho Nhật ký Thinh lặng riêng tư..."
          className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100"
        />
      </div>
    );
  }

  // ── 3. INTERACTIVE VIDEO (ANTI-SEEK + CHECKPOINTS + STUDY GUIDE) ───────────
  if (sectionType === 'interactive_video') {
    const iv = config.interactiveVideo || {
      antiSeekFirstWatch: true,
      maxPlaybackRate: 1,
      pauseOnTabHidden: true,
      completionThresholdPct: 95,
      forceSubtitlesOn: true,
      checkpoints: [],
      studyGuideRows: [],
      visualExplorer: { type: 'advent_wreath_interactive' },
    };
    const updateIv = (patch: Partial<typeof iv>) =>
      onConfigChange({ ...config, interactiveVideo: { ...iv, ...patch } });

    return (
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-stone-900/60 border border-amber-500/30 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Chặng 3 — Video Microlearning YouTube Unlisted (Khóa Tua 100% Chuẩn COS)
          </h4>
          <input
            type="text"
            value={mediaUrl}
            onChange={(e) => onMediaUrlChange(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... (Dán link YouTube Unlisted hoặc MP4 CDN)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-xs font-mono text-stone-100"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-300">
            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-950 border border-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={iv.antiSeekFirstWatch !== false}
                onChange={(e) => updateIv({ antiSeekFirstWatch: e.target.checked })}
                className="accent-amber-500"
              />
              <span>Khóa tua lần xem đầu</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-950 border border-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={iv.pauseOnTabHidden !== false}
                onChange={(e) => updateIv({ pauseOnTabHidden: e.target.checked })}
                className="accent-amber-500"
              />
              <span>Tạm dừng khi đổi tab</span>
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-950 border border-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={iv.forceSubtitlesOn !== false}
                onChange={(e) => updateIv({ forceSubtitlesOn: e.target.checked })}
                className="accent-amber-500"
              />
              <span>Bật phụ đề Việt mặc định</span>
            </label>
          </div>
        </div>

        {/* Pop-up Checkpoints List */}
        <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold uppercase tracking-wider text-purple-300">
              Điểm Dừng Tương Tác Trong Video (Pop-up Checkpoints)
            </h5>
            <button
              type="button"
              onClick={() =>
                updateIv({
                  checkpoints: [
                    ...(iv.checkpoints || []),
                    {
                      id: `cp_${Date.now()}`,
                      atSeconds: 360,
                      type: 'match_pairs',
                      prompt: 'Ghép đúng hai chiều kích của Mùa Vọng:',
                      pairs: [
                        { left: 'Chiều kích 1', right: 'Lễ Giáng Sinh (Quá khứ)' },
                        { left: 'Chiều kích 2', right: 'Ngày Quang Lâm (Tương lai)' },
                      ],
                    },
                  ],
                })
              }
              className="px-3 py-1 rounded-lg bg-purple-600/30 border border-purple-500/40 text-purple-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm Điểm Dừng
            </button>
          </div>

          {(iv.checkpoints || []).map((cp, idx) => (
            <div key={cp.id || idx} className="p-3 rounded-xl bg-stone-950 border border-stone-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-amber-400 font-mono font-bold">Mốc giây:</span>
                  <input
                    type="number"
                    min={5}
                    value={cp.atSeconds}
                    onChange={(e) => {
                      const next = [...(iv.checkpoints || [])];
                      next[idx] = { ...next[idx], atSeconds: Number(e.target.value) || 60 };
                      updateIv({ checkpoints: next });
                    }}
                    className="w-20 px-2 py-1 rounded bg-stone-900 border border-stone-700 font-mono text-amber-300"
                  />
                  <span className="text-stone-400 text-[11px]">
                    ({Math.floor(cp.atSeconds / 60)}:{String(cp.atSeconds % 60).padStart(2, '0')})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateIv({
                      checkpoints: (iv.checkpoints || []).filter((_, i) => i !== idx),
                    })
                  }
                  className="text-stone-400 hover:text-rose-400 p-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={cp.prompt}
                onChange={(e) => {
                  const next = [...(iv.checkpoints || [])];
                  next[idx] = { ...next[idx], prompt: e.target.value };
                  updateIv({ checkpoints: next });
                }}
                placeholder="Câu hỏi Pop-up..."
                className="w-full px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-100"
              />
            </div>
          ))}
        </div>

        {/* Study Guide 3-Column Rows */}
        <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Bảng Ghi Nhớ Giáo Lý 3 Cột (Study Guide Chuẩn Hồng Ân)
            </h5>
            <button
              type="button"
              onClick={() =>
                updateIv({
                  studyGuideRows: [
                    ...(iv.studyGuideRows || []),
                    { scripture: '', teenExplanation: '', catechismMemory: '' },
                  ],
                })
              }
              className="px-3 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm Dòng
            </button>
          </div>
          {(iv.studyGuideRows || []).map((row, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-2 p-2.5 rounded-xl bg-stone-950 border border-stone-800">
              <textarea
                rows={2}
                value={row.scripture}
                onChange={(e) => {
                  const next = [...(iv.studyGuideRows || [])];
                  next[idx] = { ...next[idx], scripture: e.target.value };
                  updateIv({ studyGuideRows: next });
                }}
                placeholder="Cột 1: Lời Chúa & Giáo huấn"
                className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-100"
              />
              <textarea
                rows={2}
                value={row.teenExplanation}
                onChange={(e) => {
                  const next = [...(iv.studyGuideRows || [])];
                  next[idx] = { ...next[idx], teenExplanation: e.target.value };
                  updateIv({ studyGuideRows: next });
                }}
                placeholder="Cột 2: Dẫn giải đời sống"
                className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-100"
              />
              <div className="flex gap-1.5">
                <textarea
                  rows={2}
                  value={row.catechismMemory}
                  onChange={(e) => {
                    const next = [...(iv.studyGuideRows || [])];
                    next[idx] = { ...next[idx], catechismMemory: e.target.value };
                    updateIv({ studyGuideRows: next });
                  }}
                  placeholder="Cột 3: Nội dung ghi nhớ"
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-100"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateIv({
                      studyGuideRows: (iv.studyGuideRows || []).filter((_, i) => i !== idx),
                    })
                  }
                  className="text-stone-500 hover:text-rose-400 self-start p-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 4. UDL CHALLENGE EDITOR ────────────────────────────────────────────────
  if (sectionType === 'udl_challenge') {
    const udl = config.udlChallenge || {
      challengeTitle: 'Nghĩa Sĩ Canh Cổng – Tuần I',
      durationDays: 7,
      choices: [],
      parentZaloTemplate: '',
    };
    const updateUdl = (patch: Partial<typeof udl>) =>
      onConfigChange({ ...config, udlChallenge: { ...udl, ...patch } });

    return (
      <div className="space-y-4 p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
            <VeriduCrossIcon className="w-4 h-4 text-amber-400" />
            VITA · Sống Đạo (Thực Hành 7 Ngày)
          </h4>
          <button
            type="button"
            onClick={() =>
              updateUdl({
                choices: [
                  ...(udl.choices || []),
                  {
                    id: (udl.choices?.length || 0) + 1,
                    title: 'Lựa chọn mới',
                    subtitle: '',
                    description: '',
                    evidenceHint: '',
                  },
                ],
              })
            }
            className="px-3 py-1 rounded-lg bg-indigo-600/30 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm Lựa Chọn
          </button>
        </div>
        <input
          type="text"
          value={udl.challengeTitle}
          onChange={(e) => updateUdl({ challengeTitle: e.target.value })}
          placeholder="Tên chiến dịch thử thách (VD: Nghĩa Sĩ Canh Cổng – Tuần I)"
          className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs font-bold text-stone-100"
        />

        <div className="space-y-3">
          {(udl.choices || []).map((ch, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={ch.title}
                  onChange={(e) => {
                    const next = [...udl.choices];
                    next[idx] = { ...next[idx], title: e.target.value };
                    updateUdl({ choices: next });
                  }}
                  placeholder={`Tiêu đề Lựa chọn ${idx + 1}`}
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs font-bold text-amber-200"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateUdl({ choices: udl.choices.filter((_, i) => i !== idx) })
                  }
                  className="text-stone-400 hover:text-rose-400 p-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={ch.description}
                onChange={(e) => {
                  const next = [...udl.choices];
                  next[idx] = { ...next[idx], description: e.target.value };
                  updateUdl({ choices: next });
                }}
                placeholder="Mô tả yêu cầu thực hành..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-200"
              />
              <input
                type="text"
                value={ch.evidenceHint}
                onChange={(e) => {
                  const next = [...udl.choices];
                  next[idx] = { ...next[idx], evidenceHint: e.target.value };
                  updateUdl({ choices: next });
                }}
                placeholder="Gợi ý minh chứng nộp..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-300"
              />
            </div>
          ))}
        </div>

        <textarea
          rows={3}
          value={udl.parentZaloTemplate || ''}
          onChange={(e) => updateUdl({ parentZaloTemplate: e.target.value })}
          placeholder="Mẫu tin nhắn Zalo gửi nhóm Phụ huynh..."
          className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-200"
        />
      </div>
    );
  }

  // ── 5. CLOSING PRAYER & BADGE EDITOR ───────────────────────────────────────
  if (sectionType === 'closing_prayer') {
    const cp = config.closingPrayer || {
      ritualNote: 'Nghi Thức Kết Thúc Bài Học • Đứng Thẳng, Làm Dấu Thánh Giá',
      prayerText: '',
      badge: { slug: 'huy-hieu-bai-1', name: 'Người Canh Cổng Hy Vọng', description: '', icon: 'candle_hope' },
      parishMeetupNote: '',
    };
    const updateCp = (patch: Partial<typeof cp>) =>
      onConfigChange({ ...config, closingPrayer: { ...cp, ...patch } });

    return (
      <div className="space-y-4 p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30">
        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
          <VeriduStarIcon className="w-4 h-4" />
          VITA · Sai Đi (Lời Nguyện Kết &amp; Huy Hiệu)
        </h4>
        <textarea
          rows={4}
          value={cp.prayerText}
          onChange={(e) => updateCp({ prayerText: e.target.value })}
          placeholder="Lời nguyện kết bài học..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 leading-relaxed"
        />
        <input
          type="text"
          value={cp.prayerAudioUrl || ''}
          onChange={(e) => updateCp({ prayerAudioUrl: e.target.value })}
          placeholder="Link Audio đọc lời nguyện kết MP3 (tùy chọn)"
          className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs font-mono text-stone-200"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-stone-950 border border-stone-800">
          <div className="sm:col-span-2 text-xs font-bold text-amber-400 flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Huy Hiệu Điện Tử Trao Tặng
          </div>
          <input
            type="text"
            value={cp.badge?.name || ''}
            onChange={(e) =>
              updateCp({
                badge: {
                  slug: cp.badge?.slug || 'badge-lesson',
                  description: cp.badge?.description || '',
                  icon: cp.badge?.icon || 'candle_hope',
                  name: e.target.value,
                },
              })
            }
            placeholder="Tên Huy Hiệu (VD: Người Canh Cổng Hy Vọng)"
            className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-100"
          />
          <input
            type="text"
            value={cp.badge?.slug || ''}
            onChange={(e) =>
              updateCp({
                badge: {
                  name: cp.badge?.name || '',
                  description: cp.badge?.description || '',
                  icon: cp.badge?.icon || 'candle_hope',
                  slug: e.target.value,
                },
              })
            }
            placeholder="Mã huy hiệu (nguoi-canh-cong-hy-vong)"
            className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs font-mono text-stone-200"
          />
          <input
            type="text"
            value={cp.badge?.description || ''}
            onChange={(e) =>
              updateCp({
                badge: {
                  slug: cp.badge?.slug || 'badge-lesson',
                  name: cp.badge?.name || '',
                  icon: cp.badge?.icon || 'candle_hope',
                  description: e.target.value,
                },
              })
            }
            placeholder="Mô tả ý nghĩa huy hiệu..."
            className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-200"
          />
        </div>
        <textarea
          rows={2}
          value={cp.parishMeetupNote || ''}
          onChange={(e) => updateCp({ parishMeetupNote: e.target.value })}
          placeholder="Ghi chú hẹn gặp tại buổi sinh hoạt Giáo lý Chúa Nhật ở giáo xứ..."
          className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-200"
        />
      </div>
    );
  }

  return null;
}
