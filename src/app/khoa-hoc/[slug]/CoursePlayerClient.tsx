'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import {
  BookOpen,
  Clock,
  Video,
  Headphones,
  ChevronLeft,
  Award,
  Loader2,
  FileText,
  HelpCircle,
  Lock,
  Download,
  Maximize2,
  Check,
  PanelLeftClose,
  PanelLeft,
  Volume2,
  ExternalLink,
  Settings,
  LogIn,
  UserPlus,
} from 'lucide-react';
import {
  VeriduCandleIcon,
  VeriduCrossIcon,
  VeriduCrownIcon,
  VeriduKeysIcon,
  VeriduScriptureIcon,
  VeriduScrollIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import {
  fetchCourseBySlug,
  CourseDetail,
  LessonSection,
} from '@/lib/api';
import { getStoredUser, UserProfile } from '@/lib/auth';
import CourseCertificateModal, { CertificateData } from '@/components/CourseCertificateModal';
import { SectionProgressState } from '@/types/lms';
import PollHookStage from '@/components/lms/PollHookStage';
import SilenceStationStage from '@/components/lms/SilenceStationStage';
import InteractiveVideoStage from '@/components/lms/InteractiveVideoStage';
import QuizArenaStage from '@/components/lms/QuizArenaStage';
import UdlChallengeStage from '@/components/lms/UdlChallengeStage';
import ClosingPrayerStage from '@/components/lms/ClosingPrayerStage';
import AntiSeekVideoPlayer from '@/components/lms/AntiSeekVideoPlayer';

// ─── HELPER: LEGACY MULTI-SOURCE VIDEO & MEDIA EMBED RESOLVER ────────────────
function resolveMediaEmbedUrl(url?: string): {
  type: 'youtube' | 'facebook' | 'drive' | 'mp4' | 'direct' | 'none';
  embedUrl: string;
  originalUrl: string;
} {
  if (!url || typeof url !== 'string') return { type: 'none', embedUrl: '', originalUrl: '' };
  const clean = url.trim();

  if (clean.includes('youtube.com') || clean.includes('youtu.be')) {
    let videoId = '';
    if (clean.includes('embed/')) {
      videoId = clean.split('embed/')[1]?.split('?')[0] || '';
    } else if (clean.includes('watch?v=')) {
      videoId = clean.split('watch?v=')[1]?.split('&')[0] || '';
    } else if (clean.includes('youtu.be/')) {
      videoId = clean.split('youtu.be/')[1]?.split('?')[0] || '';
    } else if (clean.includes('shorts/')) {
      videoId = clean.split('shorts/')[1]?.split('?')[0] || '';
    }
    return {
      type: 'youtube',
      embedUrl: videoId
        ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&enablejsapi=1`
        : clean,
      originalUrl: clean,
    };
  }

  if (clean.includes('facebook.com') || clean.includes('fb.watch')) {
    return {
      type: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(clean)}&show_text=0&autoplay=0`,
      originalUrl: clean,
    };
  }

  if (clean.includes('drive.google.com')) {
    let fileId = '';
    const match = clean.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || clean.match(/id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) fileId = match[1];
    return {
      type: 'drive',
      embedUrl: fileId ? `https://drive.google.com/file/d/${fileId}/preview` : clean,
      originalUrl: clean,
    };
  }

  if (/\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(clean)) {
    return { type: 'mp4', embedUrl: clean, originalUrl: clean };
  }

  return { type: 'direct', embedUrl: clean, originalUrl: clean };
}

export interface CoursePlayerClientProps {
  initialCourse?: CourseDetail | null;
  initialSlug?: string;
}

export default function CoursePlayerClient({
  initialCourse = null,
  initialSlug,
}: CoursePlayerClientProps) {
  const params = useParams<{ slug: string }>();
  const slug = initialSlug || (Array.isArray(params?.slug) ? params.slug[0] : params?.slug || '');

  const [course, setCourse] = useState<CourseDetail | null>(initialCourse);
  const [loading, setLoading] = useState(!initialCourse);
  const [error, setError] = useState<string | null>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);
  const [activeSectionIndex, setActiveSectionIndex] = useState<number>(0);

  const [completedSections, setCompletedSections] = useState<(number | string)[]>([]);
  const [sectionStates, setSectionStates] = useState<Record<string, SectionProgressState>>({});
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);
  const [savingProgress, setSavingProgress] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);

  // Per-stage completion gate state
  const [stageGateReady, setStageGateReady] = useState<boolean>(true);
  const latestStatePatchRef = useRef<Partial<SectionProgressState> | undefined>(undefined);

  // Load User, Course Data (when not hydrated by SSR), Progress & Badges
  useEffect(() => {
    const currentUser = getStoredUser();
    setUser(currentUser);

    async function loadData() {
      try {
        let data = initialCourse && initialCourse.slug === slug ? initialCourse : null;
        if (!data) {
          setLoading(true);
          data = await fetchCourseBySlug(slug);
          if (!data) {
            setError('Không tìm thấy khóa học.');
            return;
          }
          setCourse(data);
        }

        // 1. Always restore local cache first for immediate UI feedback
        let localCompleted: (number | string)[] = [];
        try {
          const cached = localStorage.getItem(`veridu_course_progress_${data.id}`);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed)) localCompleted = parsed;
          }
        } catch {}

        // 2. If logged in, fetch authoritative progress & badges from Server API (HttpOnly cookie safe!)
        if (currentUser?.id) {
          try {
            const [progRes, badgeRes] = await Promise.all([
              fetch(`/api/lms/progress?courseId=${data.id}`),
              fetch(`/api/lms/badge?courseId=${data.id}`),
            ]);
            const progJson = await progRes.json();
            if (progJson?.success && progJson.progress) {
              const serverCompleted = Array.isArray(progJson.progress.completedSections)
                ? progJson.progress.completedSections
                : [];
              setCompletedSections(
                serverCompleted.length > 0 ? serverCompleted : localCompleted
              );
              if (progJson.progress.sectionStates) {
                setSectionStates(progJson.progress.sectionStates);
              }
            } else if (localCompleted.length > 0) {
              setCompletedSections(localCompleted);
            }

            const badgeJson = await badgeRes.json();
            if (badgeJson?.success && Array.isArray(badgeJson.badges)) {
              setEarnedBadges(badgeJson.badges.map((b: any) => String(b.badge_name || '')));
            }
          } catch {
            if (localCompleted.length > 0) setCompletedSections(localCompleted);
          }
        } else if (localCompleted.length > 0) {
          setCompletedSections(localCompleted);
        }
      } catch (err: any) {
        console.error('Error fetching course:', err);
        setError('Đã có lỗi xảy ra khi tải khóa học.');
      } finally {
        setLoading(false);
      }
    }

    if (slug) loadData();
  }, [slug]);

  const currentLessons = course?.lessons || [];
  const activeLesson = currentLessons[activeLessonIndex];
  const currentSections = activeLesson?.sections || [];
  const activeSection: LessonSection | undefined = currentSections[activeSectionIndex];

  const isAdventTheme = course?.liturgical_theme === 'advent_purple';
  const isSanctuaryMode = activeSection?.sectionType === 'silence_station';

  // Auth policy: Lesson 1 (or explicitly marked isFreePreview) is open for free trial; Lesson 2+ requires login
  const isLessonFreePreview = (lessonIdx: number) => {
    const les = currentLessons[lessonIdx];
    if (!les) return false;
    return lessonIdx === 0 || Boolean(les.isFreePreview);
  };

  const isCurrentLessonLockedForGuest = !user && !isLessonFreePreview(activeLessonIndex);

  const totalSectionsCount = useMemo(() => {
    if (!course?.lessons) return 0;
    return course.lessons.reduce((acc, l) => acc + (l.sections?.length || 0), 0);
  }, [course]);

  const progressPercent = useMemo(() => {
    if (totalSectionsCount === 0) return 0;
    return Math.min(100, Math.round((completedSections.length / totalSectionsCount) * 100));
  }, [completedSections, totalSectionsCount]);

  const isSectionCompleted = useCallback(
    (secId: number | string) => completedSections.some((id) => String(id) === String(secId)),
    [completedSections]
  );

  // Sequential Drip-Feeding rule
  const isSectionUnlocked = (lessonIdx: number, sectionIdx: number) => {
    if (!user && !isLessonFreePreview(lessonIdx)) return false;
    if (lessonIdx === 0 && sectionIdx === 0) return true;

    let previousSectionId: number | string | null = null;
    let found = false;

    for (let l = 0; l < currentLessons.length; l++) {
      const les = currentLessons[l];
      if (!les.sections) continue;
      for (let s = 0; s < les.sections.length; s++) {
        const sec = les.sections[s];
        if (l === lessonIdx && s === sectionIdx) {
          found = true;
          break;
        }
        previousSectionId = sec.id;
      }
      if (found) break;
    }

    if (!previousSectionId) return true;
    return isSectionCompleted(previousSectionId);
  };

  // Reset default gate readiness whenever activeSection changes
  useEffect(() => {
    latestStatePatchRef.current = undefined;
    if (!activeSection) {
      setStageGateReady(true);
      return;
    }
    if (isSectionCompleted(activeSection.id)) {
      setStageGateReady(true);
      return;
    }
    const gatedTypes = new Set([
      'poll_hook',
      'silence_station',
      'interactive_video',
      'quiz',
      'udl_challenge',
      'closing_prayer',
    ]);
    const isAntiSeekLegacyVideo =
      activeSection.sectionType === 'video' &&
      Boolean(activeSection.sectionConfig?.interactiveVideo?.antiSeekFirstWatch);

    setStageGateReady(!gatedTypes.has(activeSection.sectionType) && !isAntiSeekLegacyVideo);
  }, [activeSection?.id, activeSection?.sectionType, activeSection?.sectionConfig, isSectionCompleted]);

  const handleStageGateChange = useCallback(
    (ready: boolean, statePatch?: Partial<SectionProgressState>) => {
      setStageGateReady(ready);
      if (statePatch) {
        latestStatePatchRef.current = {
          ...(latestStatePatchRef.current || {}),
          ...statePatch,
        };
      }
    },
    []
  );

  // Mark Section Complete & Advance
  const handleCompleteAndNext = async () => {
    if (!course || !activeSection || !activeLesson) return;
    if (!stageGateReady) return;

    const alreadyDone = isSectionCompleted(activeSection.id);
    const updatedCompleted = alreadyDone
      ? completedSections
      : [...completedSections, activeSection.id];

    setCompletedSections(updatedCompleted);

    const statePatch = latestStatePatchRef.current;
    if (statePatch) {
      setSectionStates((prev) => ({
        ...prev,
        [String(activeSection.id)]: {
          ...(prev[String(activeSection.id)] || {}),
          ...statePatch,
        },
      }));
    }

    // Persist locally immediately
    try {
      localStorage.setItem(`veridu_course_progress_${course.id}`, JSON.stringify(updatedCompleted));
    } catch {}

    // Persist to Supabase via server API when logged in
    if (user?.id) {
      try {
        setSavingProgress(true);
        await fetch('/api/lms/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseId: course.id,
            lessonId: activeLesson.id,
            sectionId: activeSection.id,
            totalSectionsCount,
            sectionStatePatch: statePatch,
            isCompleted: true,
          }),
        });
      } catch (e) {
        console.warn('Could not persist LMS progress:', e);
      } finally {
        setSavingProgress(false);
      }
    }

    // Check 100% completion
    if (updatedCompleted.length >= totalSectionsCount && user?.id) {
      setShowCertificate(true);
      return;
    }

    // Advance stepper
    if (activeSectionIndex < currentSections.length - 1) {
      setActiveSectionIndex((prev) => prev + 1);
    } else if (activeLessonIndex < course.lessons.length - 1) {
      setActiveLessonIndex((prev) => prev + 1);
      setActiveSectionIndex(0);
    }
  };

  const handlePrevStep = () => {
    if (activeSectionIndex > 0) {
      setActiveSectionIndex((prev) => prev - 1);
    } else if (activeLessonIndex > 0 && course) {
      const prevLesson = course.lessons[activeLessonIndex - 1];
      const prevSectionsCount = prevLesson.sections?.length || 1;
      setActiveLessonIndex(activeLessonIndex - 1);
      setActiveSectionIndex(Math.max(0, prevSectionsCount - 1));
    }
  };

  const getSectionIcon = (type: string, className = 'w-4 h-4') => {
    switch (type) {
      case 'poll_hook':
        return <VeriduCandleIcon lit className={className} />;
      case 'silence_station':
        return <VeriduScriptureIcon className={className} />;
      case 'interactive_video':
        return <VeriduKeysIcon className={className} />;
      case 'video':
        return <Video className={className} />;
      case 'pdf':
        return <FileText className={className} />;
      case 'quiz':
        return <VeriduCrownIcon className={className} />;
      case 'udl_challenge':
        return <VeriduCrossIcon className={className} />;
      case 'closing_prayer':
        return <VeriduStarIcon className={className} />;
      case 'audio':
        return <Headphones className={className} />;
      default:
        return <VeriduScrollIcon className={className} />;
    }
  };

  const getSectionTypeLabel = (type: string) => {
    switch (type) {
      case 'poll_hook':
        return 'VIA · Khởi Hành';
      case 'silence_station':
        return 'VIA · Lắng Nghe';
      case 'interactive_video':
        return 'VERITAS · Khám Phá';
      case 'video':
        return 'VERITAS · Bài Giảng';
      case 'pdf':
        return 'Tài Liệu PDF';
      case 'quiz':
        return 'VERITAS · Chinh Phục';
      case 'udl_challenge':
        return 'VITA · Sống Đạo';
      case 'closing_prayer':
        return 'VITA · Sai Đi';
      case 'audio':
        return 'Audio Suy Niệm';
      default:
        return 'VERITAS · Khảo Cứu';
    }
  };

  const getGateLockMessage = (type?: string) => {
    switch (type) {
      case 'poll_hook':
        return 'Hãy chọn câu thăm dò & nhấn Thắp Nến để mở khóa';
      case 'silence_station':
        return 'Hoàn tất 2 phút Thinh lặng & gõ Nhật ký để tiếp tục';
      case 'interactive_video':
      case 'video':
        return 'Xem trọn vẹn bài giảng & vượt Điểm dừng để mở khóa';
      case 'quiz':
        return 'Cần vượt qua Quiz (≥ 80%) để mở khóa';
      case 'udl_challenge':
        return 'Chọn 1 thử thách & xác nhận cam kết để tiếp tục';
      case 'closing_prayer':
        return 'Nhấn "Amen — Xác Nhận Hoàn Tất" để nhận Huy hiệu';
      default:
        return 'Hoàn thành yêu cầu phần học để tiếp tục';
    }
  };

  const certificateData: CertificateData | null = useMemo(() => {
    if (!course) return null;
    return {
      courseTitle: course.title,
      courseSlug: course.slug,
      recipientName: user?.fullName || user?.displayName || 'Học Viên VERIDU',
      christianName: user?.christianName || '',
      certificateCode: `VERIDU-LMS-${course.id}-${String(user?.id || 'GUEST').slice(0, 6).toUpperCase()}`,
      issuedAt: new Date().toLocaleDateString('vi-VN'),
      instructorName: course.instructor_name || 'Ban Điều Hành Học Viện VERIDU',
    };
  }, [course, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin mx-auto" />
          <p className="font-serif text-[var(--text-muted)] text-sm tracking-wide">
            Đang mở không gian học tập Học Viện VERIDU...
          </p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col items-center justify-center p-4">
        <div className="max-w-md text-center space-y-4">
          <BookOpen className="w-12 h-12 text-amber-500 mx-auto opacity-80" />
          <h2 className="font-serif font-bold text-xl text-[var(--text-main)]">Không thể tải khóa học</h2>
          <p className="text-xs text-[var(--text-muted)] font-serif">
            {error || 'Khóa học không tồn tại hoặc đã bị ẩn.'}
          </p>
          <Link
            href="/khoa-hoc"
            prefetch={false}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Về Danh Mục Khóa Học</span>
          </Link>
        </div>
      </div>
    );
  }

  const loginRedirect = encodeURIComponent(`/khoa-hoc/${course.slug}`);
  const activeSectionState = activeSection ? sectionStates[String(activeSection.id)] : undefined;

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-500 ${
        isSanctuaryMode
          ? 'bg-[#120824] text-purple-50'
          : 'bg-[var(--bg-main)] text-[var(--text-main)]'
      }`}
    >
      {/* ── 1. STICKY TOP LMS TOOLBAR (Auto-minimized during Sanctuary Mode!) ── */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b px-4 sm:px-6 py-3 flex items-center justify-between transition-all duration-500 ${
          isSanctuaryMode
            ? 'bg-[#120824]/90 border-purple-500/20'
            : isAdventTheme
            ? 'bg-[#1B0F33]/95 border-purple-500/35 shadow-md text-stone-100'
            : 'bg-slate-900/95 dark:bg-slate-950/95 border-[var(--border-card)] shadow-md text-stone-100'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/khoa-hoc"
            prefetch={false}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-stone-300 hover:text-amber-400 hover:border-amber-500/50 transition shrink-0"
            title="Quay lại danh mục khóa học"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>

          {!isSanctuaryMode && (
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-stone-300 hover:text-amber-400 hover:border-amber-500/50 transition shrink-0 cursor-pointer"
              title={isSidebarOpen ? 'Thu gọn thanh tiến trình' : 'Mở thanh tiến trình'}
            >
              {isSidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeft className="w-4 h-4 text-amber-400" />
              )}
            </button>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-400 font-serif">
              <span>{course.category}</span>
              {course.target_audience && (
                <>
                  <span>•</span>
                  <span className="text-purple-300 hidden sm:inline">{course.target_audience}</span>
                </>
              )}
            </div>
            <h1 className="font-serif font-black text-xs sm:text-sm md:text-base text-white truncate max-w-xs sm:max-w-md lg:max-w-xl">
              {course.title}
            </h1>
          </div>
        </div>

        {/* Right Controls (Hidden in Sanctuary Mode per DFC 217-219 / UDL!) */}
        {isSanctuaryMode ? (
          <div className="text-[11px] font-mono uppercase tracking-widest text-purple-300 flex items-center gap-2 shrink-0">
            <VeriduScriptureIcon className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">VIA · Trạm Thinh Lặng</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex flex-col items-end">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[11px] text-stone-300 font-serif">Tiến độ:</span>
                <span className="font-black font-mono text-amber-400">{progressPercent}%</span>
              </div>
              <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {progressPercent >= 100 && user && (
              <button
                type="button"
                onClick={() => setShowCertificate(true)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:scale-105 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span className="hidden md:inline">Nhận Chứng Chỉ</span>
              </button>
            )}

            {!user && (
              <Link
                href={`/dang-nhap?redirect=${loginRedirect}`}
                prefetch={false}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition inline-flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng Nhập</span>
              </Link>
            )}

            {(user?.role === 'admin' ||
              user?.role === 'Quản Trị Viên' ||
              user?.role === 'instructor' ||
              user?.role === 'Giảng Viên Thần Học' ||
              user?.role === 'Giáo Lý Viên') && (
              <Link
                href={`/admin/khoa-hoc?edit=${course.id}`}
                prefetch={false}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-stone-300 hover:text-amber-400 transition shrink-0"
                title="Mở Studio Chỉnh Sửa Khóa Học"
              >
                <Settings className="w-4 h-4 text-amber-400" />
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Guest Free-Preview Banner (shown on Lesson 1 when not logged in, hidden in Sanctuary Mode) */}
      {!user && !isSanctuaryMode && !isCurrentLessonLockedForGuest && (
        <div className="bg-gradient-to-r from-amber-500/15 via-purple-600/15 to-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 flex flex-wrap items-center justify-center gap-3 text-xs font-serif">
          <span className="text-[var(--text-main)] inline-flex items-center gap-2">
            <VeriduStarIcon className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              Bạn đang <strong>học thử miễn phí Bài 1</strong>. Đăng ký tài khoản VERIDU để lưu tiến độ, nhận Huy hiệu và mở khóa trọn khóa học.
            </span>
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={`/dang-ky?redirect=${loginRedirect}`}
              prefetch={false}
              className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1"
            >
              <UserPlus className="w-3 h-3" />
              <span>Đăng Ký Miễn Phí</span>
            </Link>
            <Link
              href={`/dang-nhap?redirect=${loginRedirect}`}
              prefetch={false}
              className="px-3 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-main)] font-bold text-[11px]"
            >
              Đăng Nhập
            </Link>
          </div>
        </div>
      )}

      {/* ── 2. MAIN 2-COLUMN BODY ── */}
      <div className="flex-1 flex flex-col md:flex-row w-full max-w-full overflow-hidden">
        {/* LEFT SIDEBAR (Auto-hidden in Sanctuary Mode) */}
        {!isSanctuaryMode && (
          <aside
            className={`${
              isSidebarOpen ? 'w-full md:w-80 lg:w-96 flex' : 'hidden'
            } bg-[var(--bg-card)]/85 border-r border-[var(--border-card)] flex-col shrink-0 custom-scrollbar overflow-y-auto max-h-[calc(100vh-60px)] transition-all duration-300 z-20`}
          >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-[var(--border-card)] space-y-2.5">
              <div className="flex items-center justify-between text-xs font-serif font-bold uppercase tracking-wider text-[var(--text-main)]">
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  Giáo Trình Khóa Học
                </span>
                <span className="font-mono text-amber-500 font-black text-[11px]">
                  {completedSections.length} / {totalSectionsCount} Chặng
                </span>
              </div>
              <div className="w-full bg-slate-800/80 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Downloadable Workbook PDF Shortcut (prefers active lesson's own PDF) */}
              {(activeLesson?.documentUrl || course.workbook_pdf_url) && (
                <a
                  href={activeLesson?.documentUrl || course.workbook_pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-3 py-2 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/35 text-purple-400 text-[11px] font-serif font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {activeLesson?.documentUrl
                      ? `Tải Sổ Tay Học Viên — Bài ${activeLesson.orderNumber || activeLessonIndex + 1} (PDF)`
                      : 'Tải Sổ Tay Học Viên (PDF A4)'}
                  </span>
                </a>
              )}

              {/* Earned Badges Mini Strip */}
              {earnedBadges.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {earnedBadges.map((b, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 text-[10px] font-serif font-bold"
                    >
                      <Award className="w-3 h-3" />
                      <span>{b}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Lessons & Sections Tree */}
            <div className="p-3 space-y-3 flex-1 overflow-y-auto custom-scrollbar">
              {currentLessons.map((les, lIdx) => {
                const isLessonActive = lIdx === activeLessonIndex;
                const lessonSections = les.sections || [];
                const completedCountInLesson = lessonSections.filter((s) =>
                  isSectionCompleted(s.id)
                ).length;
                const isLessonDone =
                  lessonSections.length > 0 && completedCountInLesson === lessonSections.length;
                const lockedByAuth = !user && !isLessonFreePreview(lIdx);

                return (
                  <div
                    key={les.id}
                    className={`rounded-2xl border transition-all ${
                      isLessonActive
                        ? isAdventTheme
                          ? 'bg-[var(--bg-card)] border-purple-500/60 shadow-md ring-1 ring-purple-500/25'
                          : 'bg-[var(--bg-card)] border-amber-500/50 shadow-md ring-1 ring-amber-500/20'
                        : 'bg-[var(--bg-main)]/50 border-[var(--border-card)]/70 hover:border-[var(--border-card)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLessonIndex(lIdx);
                        setActiveSectionIndex(0);
                      }}
                      className="w-full p-3 border-b border-[var(--border-card)]/40 flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                          <span>Bài {les.orderNumber || lIdx + 1}</span>
                          {!user && isLessonFreePreview(lIdx) && (
                            <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[9px]">
                              HỌC THỬ
                            </span>
                          )}
                          {lockedByAuth && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[9px]">
                              ĐĂNG NHẬP
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif font-bold text-xs sm:text-sm text-[var(--text-main)] line-clamp-2 mt-0.5">
                          {les.title}
                        </h3>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          lockedByAuth
                            ? 'bg-slate-800 text-slate-400'
                            : isLessonDone
                            ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-500'
                        }`}
                      >
                        {lockedByAuth ? (
                          <Lock className="w-3 h-3" />
                        ) : isLessonDone ? (
                          'Xong ✓'
                        ) : (
                          `${completedCountInLesson}/${lessonSections.length}`
                        )}
                      </span>
                    </button>

                    <div className="p-2 space-y-1">
                      {lessonSections.map((sec, sIdx) => {
                        const isSecDone = isSectionCompleted(sec.id);
                        const isSecCurrent = isLessonActive && sIdx === activeSectionIndex;
                        const unlocked = isSectionUnlocked(lIdx, sIdx);

                        let stateClass =
                          'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]';
                        if (isSecCurrent) {
                          stateClass = isAdventTheme
                            ? 'bg-purple-500/20 text-purple-300 font-bold border border-purple-500/50 shadow-xs'
                            : 'bg-amber-500/15 text-amber-500 font-bold border border-amber-500/40 shadow-xs';
                        } else if (isSecDone) {
                          stateClass = 'text-emerald-500/90 hover:bg-emerald-500/10';
                        } else if (!unlocked) {
                          stateClass = 'opacity-40 cursor-not-allowed hover:bg-transparent';
                        }

                        return (
                          <button
                            key={sec.id}
                            type="button"
                            disabled={!unlocked && !lockedByAuth}
                            onClick={() => {
                              setActiveLessonIndex(lIdx);
                              setActiveSectionIndex(sIdx);
                            }}
                            className={`w-full p-2 rounded-xl text-left text-xs font-serif flex items-center justify-between gap-2 transition cursor-pointer ${stateClass}`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="shrink-0">
                                {getSectionIcon(sec.sectionType, 'w-3.5 h-3.5')}
                              </span>
                              <span className="truncate">{sec.title}</span>
                            </div>
                            <span className="shrink-0">
                              {isSecDone ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : !unlocked ? (
                                <Lock className="w-3 h-3 text-slate-500" />
                              ) : isSecCurrent ? (
                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping block" />
                              ) : null}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Instructor Footer Card */}
            {course.instructor_name && (
              <div className="p-3 border-t border-[var(--border-card)] bg-[var(--bg-main)]/40 flex items-center gap-3">
                {course.instructor_avatar ? (
                  <Image
                    src={course.instructor_avatar}
                    alt={course.instructor_name}
                    width={36}
                    height={36}
                    className="w-9 h-9 rounded-full object-cover border border-amber-500/40"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs border border-amber-500/30">
                    {course.instructor_name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[10px] text-[var(--text-muted)] font-serif uppercase">
                    Phụ Trách Đào Tạo
                  </div>
                  <div className="text-xs font-serif font-bold text-[var(--text-main)] truncate">
                    {course.instructor_name}
                  </div>
                  {course.instructor_title && (
                    <div className="text-[10px] text-amber-600 dark:text-amber-400 truncate">
                      {course.instructor_title}
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* RIGHT MAIN FOCUS CANVAS */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 custom-scrollbar overflow-y-auto max-h-[calc(100vh-60px)] space-y-6">
          <div className={`${isSanctuaryMode ? 'max-w-3xl' : 'max-w-4xl'} mx-auto space-y-6`}>
            {/* AUTH GATE CARD FOR LESSON 2+ WHEN GUEST */}
            {isCurrentLessonLockedForGuest ? (
              <div className="p-8 sm:p-12 rounded-3xl bg-[var(--bg-card)] border-2 border-amber-500/40 shadow-2xl text-center space-y-5">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-500">
                  <Lock className="w-8 h-8" />
                </div>
                <div className="space-y-2 max-w-lg mx-auto">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-amber-500 font-bold">
                    YÊU CẦU TÀI KHOẢN HỌC VIÊN VERIDU
                  </span>
                  <h2 className="font-serif font-black text-2xl sm:text-3xl text-[var(--text-main)]">
                    Đăng Ký Miễn Phí Để Tiếp Tục Khóa Học
                  </h2>
                  <p className="font-serif text-sm text-[var(--text-muted)] leading-relaxed">
                    Bạn đã trải nghiệm phần học thử <strong>Bài 1</strong>. Để mở khóa{' '}
                    <strong>{activeLesson?.title}</strong>, đồng bộ tiến độ học tập đa thiết bị,
                    lưu Nhật ký Thinh lặng riêng tư, nhận Huy hiệu và Chứng chỉ tốt nghiệp VERIDU,
                    hãy đăng nhập hoặc tạo tài khoản miễn phí ngay!
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    href={`/dang-ky?redirect=${loginRedirect}`}
                    prefetch={false}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-black text-sm shadow-lg shadow-amber-500/25 inline-flex items-center gap-2 transition"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Đăng Ký Tài Khoản Miễn Phí</span>
                  </Link>
                  <Link
                    href={`/dang-nhap?redirect=${loginRedirect}`}
                    prefetch={false}
                    className="px-6 py-3 rounded-2xl bg-[var(--bg-main)] hover:border-amber-500/60 border border-[var(--border-card)] text-[var(--text-main)] font-serif font-bold text-sm inline-flex items-center gap-2 transition"
                  >
                    <LogIn className="w-4 h-4 text-amber-500" />
                    <span>Đã Có Tài Khoản? Đăng Nhập</span>
                  </Link>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLessonIndex(0);
                      setActiveSectionIndex(0);
                    }}
                    className="text-xs font-serif text-amber-500 hover:underline cursor-pointer"
                  >
                    ← Quay lại xem Bài 1 (Học thử miễn phí)
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Stepper Pills Bar (Hidden in Sanctuary Mode) */}
                {!isSanctuaryMode && currentSections.length > 0 && (
                  <div className="p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-md flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar py-1">
                      {currentSections.map((sec, sIdx) => {
                        const isDone = isSectionCompleted(sec.id);
                        const isCurrent = sIdx === activeSectionIndex;
                        const unlocked = isSectionUnlocked(activeLessonIndex, sIdx);

                        let pillStyle =
                          'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-card)] hover:border-amber-500/40';
                        if (isCurrent) {
                          pillStyle = isAdventTheme
                            ? 'bg-purple-600 text-white font-bold border-purple-400 shadow-sm'
                            : 'bg-amber-500 text-slate-950 font-bold border-amber-500 shadow-sm';
                        } else if (isDone) {
                          pillStyle = 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
                        } else if (!unlocked) {
                          pillStyle = 'opacity-45 cursor-not-allowed bg-[var(--bg-main)]';
                        }

                        return (
                          <button
                            key={sec.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => setActiveSectionIndex(sIdx)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-serif flex items-center gap-1.5 shrink-0 transition cursor-pointer ${pillStyle}`}
                          >
                            {getSectionIcon(sec.sectionType, 'w-3.5 h-3.5')}
                            <span>Chặng {sIdx + 1}</span>
                            {isDone && <Check className="w-3 h-3" />}
                            {!unlocked && <Lock className="w-2.5 h-2.5" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-serif text-[var(--text-muted)]">
                        Chặng {activeSectionIndex + 1} / {currentSections.length}
                      </span>
                    </div>
                  </div>
                )}

                {/* Active Section Main Card */}
                {activeSection ? (
                  <div
                    className={`p-5 sm:p-8 rounded-3xl border shadow-xl space-y-6 transition-colors duration-500 ${
                      isSanctuaryMode
                        ? 'bg-[#1A0D33]/90 border-purple-400/30'
                        : 'bg-[var(--bg-card)] border-[var(--border-card)]'
                    }`}
                  >
                    {/* Section Header */}
                    <div
                      className={`border-b pb-5 space-y-2 ${
                        isSanctuaryMode ? 'border-purple-400/20' : 'border-[var(--border-card)]/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-md font-bold text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 ${
                            isSanctuaryMode || isAdventTheme
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {getSectionIcon(activeSection.sectionType, 'w-3 h-3')}
                          <span>{getSectionTypeLabel(activeSection.sectionType)}</span>
                        </span>
                        {activeSection.durationMinutes && !isSanctuaryMode && (
                          <span className="text-[11px] text-[var(--text-muted)] font-serif flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-500" />
                            <span>{activeSection.durationMinutes} phút</span>
                          </span>
                        )}
                      </div>
                      <h2
                        className={`font-serif font-black text-lg sm:text-2xl leading-snug ${
                          isSanctuaryMode ? 'text-white' : 'text-[var(--text-main)]'
                        }`}
                      >
                        {activeSection.title}
                      </h2>
                    </div>

                    {/* ── STAGE 1: POLL HOOK + INTRO VIDEO + CANDLE RITUAL ── */}
                    {activeSection.sectionType === 'poll_hook' &&
                      activeSection.sectionConfig?.pollHook && (
                        <PollHookStage
                          courseId={course.id}
                          sectionId={activeSection.id}
                          config={activeSection.sectionConfig.pollHook}
                          initialState={activeSectionState}
                          isAlreadyCompleted={isSectionCompleted(activeSection.id)}
                          onGateChange={handleStageGateChange}
                        />
                      )}

                    {/* ── STAGE 2: SILENCE STATION (SANCTUARY MODE) ── */}
                    {activeSection.sectionType === 'silence_station' &&
                      activeSection.sectionConfig?.silenceStation && (
                        <SilenceStationStage
                          courseId={course.id}
                          lessonId={activeLesson.id}
                          sectionId={activeSection.id}
                          config={activeSection.sectionConfig.silenceStation}
                          initialState={activeSectionState}
                          isLoggedIn={Boolean(user?.id)}
                          isAlreadyCompleted={isSectionCompleted(activeSection.id)}
                          onGateChange={handleStageGateChange}
                        />
                      )}

                    {/* ── STAGE 3: INTERACTIVE ANTI-SEEK VIDEO + STUDY GUIDE ── */}
                    {activeSection.sectionType === 'interactive_video' && (
                      <InteractiveVideoStage
                        courseId={course.id}
                        lessonId={activeLesson.id}
                        sectionId={activeSection.id}
                        title={activeSection.title}
                        mediaUrl={activeSection.mediaUrl}
                        contentHtml={activeSection.contentHtml}
                        workbookPdfUrl={course.workbook_pdf_url}
                        config={
                          activeSection.sectionConfig?.interactiveVideo || {
                            antiSeekFirstWatch: true,
                          }
                        }
                        initialState={activeSectionState}
                        isLoggedIn={Boolean(user?.id)}
                        totalSectionsCount={totalSectionsCount}
                        isAlreadyCompleted={isSectionCompleted(activeSection.id)}
                        onGateChange={handleStageGateChange}
                      />
                    )}

                    {/* ── STAGE 4: QUIZ ARENA + FLASHCARDS + SHUFFLE ── */}
                    {activeSection.sectionType === 'quiz' && (
                      <QuizArenaStage
                        sectionId={activeSection.id}
                        quizData={activeSection.quizData}
                        config={activeSection.sectionConfig?.quizConfig}
                        initialState={activeSectionState}
                        isAlreadyCompleted={isSectionCompleted(activeSection.id)}
                        onGateChange={handleStageGateChange}
                        onCompleteAndNext={handleCompleteAndNext}
                      />
                    )}

                    {/* ── STAGE 5: UDL 7-DAY CHALLENGE ── */}
                    {activeSection.sectionType === 'udl_challenge' &&
                      activeSection.sectionConfig?.udlChallenge && (
                        <UdlChallengeStage
                          courseId={course.id}
                          courseTitle={course.title}
                          lessonId={activeLesson.id}
                          sectionId={activeSection.id}
                          config={activeSection.sectionConfig.udlChallenge}
                          initialState={activeSectionState}
                          isLoggedIn={Boolean(user?.id)}
                          isAlreadyCompleted={isSectionCompleted(activeSection.id)}
                          onGateChange={handleStageGateChange}
                        />
                      )}

                    {/* ── STAGE 6: CLOSING PRAYER & BADGE ── */}
                    {activeSection.sectionType === 'closing_prayer' &&
                      activeSection.sectionConfig?.closingPrayer && (
                        <ClosingPrayerStage
                          courseId={course.id}
                          lessonId={activeLesson.id}
                          config={activeSection.sectionConfig.closingPrayer}
                          initialState={activeSectionState}
                          isLoggedIn={Boolean(user?.id)}
                          isAlreadyCompleted={isSectionCompleted(activeSection.id)}
                          onGateChange={handleStageGateChange}
                          onBadgeAwarded={(badgeName) => {
                            setEarnedBadges((prev) =>
                              prev.includes(badgeName) ? prev : [...prev, badgeName]
                            );
                          }}
                        />
                      )}

                    {/* ── LEGACY VIDEO RENDERER (Backwards compatible + optional Anti-Seek!) ── */}
                    {activeSection.sectionType === 'video' && (
                      <div className="space-y-4">
                        {activeSection.sectionConfig?.interactiveVideo?.antiSeekFirstWatch ? (
                          <AntiSeekVideoPlayer
                            mediaUrl={activeSection.mediaUrl}
                            title={activeSection.title}
                            config={activeSection.sectionConfig.interactiveVideo}
                            initialState={activeSectionState}
                            isSectionAlreadyCompleted={isSectionCompleted(activeSection.id)}
                            onVideoCompleted={() =>
                              handleStageGateChange(true, { videoCompleted: true })
                            }
                          />
                        ) : activeSection.mediaUrl ? (
                          (() => {
                            const parsed = resolveMediaEmbedUrl(activeSection.mediaUrl);
                            if (parsed.type === 'mp4') {
                              return (
                                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-[var(--border-card)] shadow-2xl">
                                  <video
                                    src={parsed.embedUrl}
                                    controls
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                              );
                            }
                            return (
                              <div className="space-y-2">
                                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-[var(--border-card)] shadow-2xl">
                                  <iframe
                                    src={parsed.embedUrl}
                                    className="w-full h-full border-none"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    title={activeSection.title}
                                  />
                                </div>
                                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-serif px-1">
                                  <span>Nguồn video: {parsed.type.toUpperCase()}</span>
                                  <a
                                    href={parsed.originalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-amber-500 hover:underline flex items-center gap-1"
                                  >
                                    <span>Mở tab mới</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            );
                          })()
                        ) : (
                          <div className="p-10 rounded-2xl bg-[var(--bg-main)] text-center space-y-3 border border-[var(--border-card)]">
                            <Video className="w-12 h-12 text-amber-500/50 mx-auto" />
                            <p className="font-serif text-sm text-[var(--text-muted)]">
                              Video bài giảng đang được cập nhật.
                            </p>
                          </div>
                        )}

                        {activeSection.contentHtml && (
                          <div
                            className="prose prose-invert max-w-none font-serif text-[var(--text-main)] text-sm sm:text-base leading-relaxed pt-3 border-t border-[var(--border-card)]/50"
                            dangerouslySetInnerHTML={{ __html: activeSection.contentHtml }}
                          />
                        )}
                      </div>
                    )}

                    {/* ── LEGACY TEXT RENDERER ── */}
                    {activeSection.sectionType === 'text' && (
                      <div className="space-y-4">
                        {activeSection.contentHtml ? (
                          <div
                            className="prose prose-invert max-w-none font-serif text-[var(--text-main)] text-base sm:text-lg leading-relaxed space-y-4"
                            dangerouslySetInnerHTML={{ __html: activeSection.contentHtml }}
                          />
                        ) : (
                          <p className="font-serif italic text-[var(--text-muted)] text-sm">
                            Nội dung bài khảo cứu đang được hoàn thiện.
                          </p>
                        )}
                      </div>
                    )}

                    {/* ── LEGACY PDF VIEWER ── */}
                    {activeSection.sectionType === 'pdf' && (
                      <div className="space-y-4">
                        {activeSection.mediaUrl ? (
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
                              <div className="flex items-center gap-2 text-xs font-serif text-[var(--text-main)]">
                                <FileText className="w-4 h-4 text-rose-500" />
                                <span className="font-bold">Tài Liệu Chuyên Khảo PDF</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <a
                                  href={activeSection.mediaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-400 transition"
                                >
                                  <Maximize2 className="w-3.5 h-3.5" />
                                  <span>Mở Toàn Màn Hình</span>
                                </a>
                                <a
                                  href={activeSection.mediaUrl}
                                  download
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-main)] font-bold text-xs flex items-center gap-1.5 hover:border-amber-500 transition"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Tải Về Máy</span>
                                </a>
                              </div>
                            </div>
                            <div className="relative w-full h-[600px] sm:h-[750px] rounded-2xl overflow-hidden border border-[var(--border-card)] bg-slate-950 shadow-inner">
                              <iframe
                                src={resolveMediaEmbedUrl(activeSection.mediaUrl).embedUrl}
                                className="w-full h-full border-none"
                                title={activeSection.title}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="p-10 rounded-2xl bg-[var(--bg-main)] text-center space-y-3 border border-[var(--border-card)]">
                            <FileText className="w-12 h-12 text-rose-500/50 mx-auto" />
                            <p className="font-serif text-sm text-[var(--text-muted)]">
                              Chưa có tệp PDF đính kèm cho phần này.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── LEGACY AUDIO RENDERER ── */}
                    {activeSection.sectionType === 'audio' && (
                      <div className="space-y-4">
                        {activeSection.mediaUrl ? (
                          <div className="p-6 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-4 text-center">
                            <Volume2 className="w-12 h-12 text-indigo-400 mx-auto" />
                            <h4 className="font-serif font-bold text-sm text-[var(--text-main)]">
                              Nghe Audio Lời Chúa &amp; Suy Niệm
                            </h4>
                            <audio src={activeSection.mediaUrl} controls className="w-full max-w-md mx-auto" />
                          </div>
                        ) : (
                          <div className="p-10 rounded-2xl bg-[var(--bg-main)] text-center space-y-3 border border-[var(--border-card)]">
                            <Headphones className="w-12 h-12 text-indigo-500/50 mx-auto" />
                            <p className="font-serif text-sm text-[var(--text-muted)]">
                              Bản ghi âm đang được chuẩn bị.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── BOTTOM NAVIGATION ACTIONS ── */}
                    <div
                      className={`flex flex-wrap items-center justify-between gap-4 pt-6 border-t ${
                        isSanctuaryMode ? 'border-purple-400/20' : 'border-[var(--border-card)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        disabled={activeLessonIndex === 0 && activeSectionIndex === 0}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-serif font-bold transition flex items-center gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
                          isSanctuaryMode
                            ? 'bg-purple-950/60 border-purple-400/30 text-purple-200 hover:border-amber-400/60'
                            : 'bg-[var(--bg-main)] border-[var(--border-card)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-amber-500/50'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Chặng Trước</span>
                      </button>

                      <div>
                        {!stageGateReady ? (
                          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/90 text-slate-400 border border-slate-700 text-xs font-serif font-bold cursor-not-allowed">
                            <Lock className="w-3.5 h-3.5 text-amber-500/80 shrink-0" />
                            <span>{getGateLockMessage(activeSection.sectionType)}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleCompleteAndNext}
                            disabled={savingProgress}
                            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {savingProgress && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            <span>
                              {activeLessonIndex === currentLessons.length - 1 &&
                              activeSectionIndex === currentSections.length - 1
                                ? user
                                  ? 'Hoàn Tất Khóa Học & Nhận Chứng Chỉ ✓'
                                  : 'Hoàn Tất Bài Học ✓'
                                : 'Hoàn Thành & Sang Chặng Kế Tiếp →'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </main>
      </div>

      {/* GRADUATION CERTIFICATE MODAL */}
      {showCertificate && (
        <CourseCertificateModal
          certificate={certificateData}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </div>
  );
}
