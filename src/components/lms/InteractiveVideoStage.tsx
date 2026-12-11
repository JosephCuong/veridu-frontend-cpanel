'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Download } from 'lucide-react';
import {
  VeriduCandleIcon,
  VeriduKeysIcon,
  VeriduScrollIcon,
} from '@/components/icons/VeriduIcons';
import { InteractiveVideoConfig, SectionProgressState } from '@/types/lms';
import AntiSeekVideoPlayer from './AntiSeekVideoPlayer';
import AdventWreathInteractive from './AdventWreathInteractive';

interface InteractiveVideoStageProps {
  courseId: number | string;
  lessonId: number | string;
  sectionId: number | string;
  title: string;
  mediaUrl?: string;
  contentHtml?: string;
  workbookPdfUrl?: string;
  config: InteractiveVideoConfig;
  initialState?: SectionProgressState;
  isLoggedIn: boolean;
  totalSectionsCount: number;
  isAlreadyCompleted?: boolean;
  onGateChange: (ready: boolean, statePatch?: Partial<SectionProgressState>) => void;
}

export default function InteractiveVideoStage({
  courseId,
  lessonId,
  sectionId,
  title,
  mediaUrl,
  contentHtml,
  workbookPdfUrl,
  config,
  initialState,
  isLoggedIn,
  totalSectionsCount,
  isAlreadyCompleted = false,
  onGateChange,
}: InteractiveVideoStageProps) {
  const [videoCompleted, setVideoCompleted] = useState(
    Boolean(isAlreadyCompleted || initialState?.videoCompleted)
  );
  const [activeSubTab, setActiveSubTab] = useState<'segments' | 'study_guide' | 'explorer'>('study_guide');

  useEffect(() => {
    onGateChange(videoCompleted || isAlreadyCompleted, {
      videoCompleted: videoCompleted || isAlreadyCompleted,
    });
  }, [videoCompleted, isAlreadyCompleted, onGateChange]);

  const handleHeartbeat = async (payload: {
    maxWatchedSec: number;
    durationSec: number;
    passedCheckpoints: string[];
    videoCompleted: boolean;
  }) => {
    if (payload.videoCompleted && !videoCompleted) {
      setVideoCompleted(true);
    }

    // Persist locally for guests & offline resilience
    if (typeof window !== 'undefined') {
      localStorage.setItem(`veridu_lms_watch_${sectionId}`, JSON.stringify(payload));
    }

    if (!isLoggedIn) return;

    try {
      await fetch('/api/lms/video-heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          lessonId,
          sectionId,
          totalSectionsCount,
          ...payload,
        }),
      });
    } catch {
      // silent retry on next heartbeat
    }
  };

  const pdfHref = config.workbookPdfUrl || workbookPdfUrl;

  return (
    <div className="space-y-6">
      {/* 3.1 Anti-Seek Video Player with Pop-up Checkpoints */}
      <AntiSeekVideoPlayer
        mediaUrl={mediaUrl}
        title={title}
        config={config}
        initialState={initialState}
        isSectionAlreadyCompleted={isAlreadyCompleted}
        onProgressHeartbeat={handleHeartbeat}
        onVideoCompleted={() => setVideoCompleted(true)}
      />

      {/* Sub-navigation for Study Guide / Segments / Interactive Wreath */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap gap-2">
          {config.studyGuideRows && config.studyGuideRows.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveSubTab('study_guide')}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'study_guide'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-card)] hover:border-amber-500/40'
              }`}
            >
              <VeriduKeysIcon className="w-3.5 h-3.5" />
              <span>Bảng Ghi Nhớ</span>
            </button>
          )}
          {config.segments && config.segments.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveSubTab('segments')}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'segments'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-card)] hover:border-amber-500/40'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Dàn Ý Bài Giảng</span>
            </button>
          )}
          {config.visualExplorer?.type === 'advent_wreath_interactive' && (
            <button
              type="button"
              onClick={() => setActiveSubTab('explorer')}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'explorer'
                  ? 'bg-purple-600 text-white border-purple-400 shadow-sm'
                  : 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-card)] hover:border-purple-500/40'
              }`}
            >
              <VeriduCandleIcon lit className="w-3.5 h-3.5" />
              <span>Vòng Nến Mùa Vọng</span>
            </button>
          )}
        </div>

        {pdfHref && (
          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/40 text-purple-400 text-xs font-serif font-bold inline-flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải Sổ Tay Học Viên (PDF)</span>
          </a>
        )}
      </div>

      {/* 3.2 3-Column Hồng Ân Study Guide Table */}
      {activeSubTab === 'study_guide' && config.studyGuideRows && config.studyGuideRows.length > 0 && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-main)] overflow-hidden shadow-md">
          <div className="px-5 py-3.5 bg-purple-950/70 border-b border-purple-500/30 flex items-center gap-2 text-xs font-serif font-bold text-amber-300 uppercase tracking-wider">
            <VeriduScrollIcon className="w-4 h-4" />
            <span>Bảng Ghi Nhớ Giáo Lý</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-serif">
              <thead>
                <tr className="bg-[var(--bg-card)] border-b border-[var(--border-card)] text-[11px] uppercase tracking-wider text-amber-500">
                  <th className="p-3.5 sm:p-4 w-[26%]">Lời Chúa &amp; Giáo Huấn</th>
                  <th className="p-3.5 sm:p-4 w-[37%]">Dẫn Giải Gắn Với Đời Sống</th>
                  <th className="p-3.5 sm:p-4 w-[37%]">Nội Dung Giáo Lý (Ghi Nhớ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-card)]">
                {config.studyGuideRows.map((row, i) => (
                  <tr key={i} className="hover:bg-purple-500/[0.04] transition-colors">
                    <td className="p-3.5 sm:p-4 align-top font-bold text-purple-400 leading-relaxed">
                      {row.scripture}
                    </td>
                    <td className="p-3.5 sm:p-4 align-top text-[var(--text-muted)] leading-relaxed">
                      {row.teenExplanation}
                    </td>
                    <td className="p-3.5 sm:p-4 align-top text-[var(--text-main)] font-medium leading-relaxed">
                      {row.catechismMemory}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Video Microlearning Segment Breakdown */}
      {activeSubTab === 'segments' && config.segments && config.segments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {config.segments.map((seg, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-2"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-amber-500 font-bold">
                <span>PHÂN ĐOẠN {idx + 1}</span>
                <span>
                  {Math.floor(seg.startSec / 60)}:{String(seg.startSec % 60).padStart(2, '0')} –{' '}
                  {Math.floor(seg.endSec / 60)}:{String(seg.endSec % 60).padStart(2, '0')}
                </span>
              </div>
              <h5 className="font-serif font-bold text-sm text-[var(--text-main)]">{seg.title}</h5>
              {seg.summary && (
                <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                  {seg.summary}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Interactive Advent Wreath Explorer */}
      {activeSubTab === 'explorer' && config.visualExplorer?.type === 'advent_wreath_interactive' && (
        <AdventWreathInteractive
          mode="explorer"
          targetCandle={config.visualExplorer.candleNumber || 1}
        />
      )}

      {/* Optional Supplemental Rich HTML Notes */}
      {contentHtml && (
        <div
          className="prose prose-invert max-w-none font-serif text-[var(--text-main)] text-sm sm:text-base leading-relaxed pt-3 border-t border-[var(--border-card)]/50"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
      )}
    </div>
  );
}
