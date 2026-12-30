'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  LogIn,
  Mic2,
  Music,
  Play,
  User,
  PlayCircle,
  Loader2,
  ChevronRight,
  ScrollText,
  ShieldCheck,
  Clock,
  Heart,
  MonitorDown,
} from 'lucide-react';
import {
  SEASON_ACCENT_MAP,
  SacredMusicItem,
  getYoutubeEmbedUrl,
} from '@/lib/sacredMusic';
import { clearAuthData, getStoredUser, UserProfile } from '@/lib/auth';
import { supabase } from '@/lib/supabaseClient';
import AuthModal from '@/components/AuthModal';
import AdBanner from '@/components/AdBanner';
import { VeriduCrossIcon, VeriduLyreIcon } from '@/components/icons/VeriduIcons';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';
import EditorialBreadcrumb from '@/components/editorial/EditorialBreadcrumb';

interface RelatedPostSummary {
  slug: string;
  title: string;
  excerpt?: string | null;
  category?: string | null;
}

interface SacredMusicDetailClientProps {
  item: SacredMusicItem;
  relatedPost: RelatedPostSummary | null;
  relatedHymns: SacredMusicItem[];
}

const MASS_SEQUENCE_PARTS = [
  'Nhập Lễ',
  'Đáp Ca',
  'Dâng Lễ',
  'Hiệp Lễ',
  'Kết Lễ',
] as const;

const DOWNLOAD_GATE_SECONDS = 5;

type LiturgicalNoteBlock =
  | { type: 'paragraph'; label?: string; text: string }
  | { type: 'list'; items: Array<{ label?: string; text: string }> };

function splitLeadingLabel(line: string): { label?: string; text: string } {
  const match = line.match(/^([^:]{2,48}):\s+(.+)$/);
  if (!match) return { text: line };
  const candidateLabel = match[1].trim();
  const rest = match[2].trim();
  if (!rest || /[.,;!?]/.test(candidateLabel)) return { text: line };
  return { label: candidateLabel, text: rest };
}

function parseLiturgicalNoteBlocks(raw: string): LiturgicalNoteBlock[] {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const chunks = normalized
    .split(/\n\s*\n+/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const blocks: LiturgicalNoteBlock[] = [];

  for (const chunk of chunks) {
    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const isBulletBlock = lines.length > 0 && lines.every((l) => /^[-•]\s+/.test(l));
    if (isBulletBlock) {
      blocks.push({
        type: 'list',
        items: lines.map((l) => splitLeadingLabel(l.replace(/^[-•]\s+/, '').trim())),
      });
      continue;
    }

    // Support mixed chunks where a heading line precedes bullet items
    const firstBulletIdx = lines.findIndex((l) => /^[-•]\s+/.test(l));
    if (firstBulletIdx > 0) {
      const introText = lines.slice(0, firstBulletIdx).join(' ');
      const parsedIntro = splitLeadingLabel(introText);
      blocks.push({ type: 'paragraph', ...parsedIntro });
      blocks.push({
        type: 'list',
        items: lines
          .slice(firstBulletIdx)
          .map((l) => splitLeadingLabel(l.replace(/^[-•]\s+/, '').trim())),
      });
      continue;
    }

    const joined = lines.join(' ');
    blocks.push({ type: 'paragraph', ...splitLeadingLabel(joined) });
  }

  return blocks;
}

export default function SacredMusicDetailClient({
  item,
  relatedPost,
  relatedHymns,
}: SacredMusicDetailClientProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState('');
  const [pendingAction, setPendingAction] = useState<'download' | 'preview' | null>(null);

  const [activeVideoTab, setActiveVideoTab] = useState<'main' | 'karaoke'>('main');
  const [pdfLoading, setPdfLoading] = useState<'download' | 'preview' | null>(null);
  const [pdfError, setPdfError] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [viewsCount, setViewsCount] = useState<number>(item.views || 0);
  const [downloadsCount, setDownloadsCount] = useState<number>(item.downloads || 0);
  const [copiedLyrics, setCopiedLyrics] = useState(false);

  // AdSense-compliant polite 5-second download preparation gate
  const [downloadGate, setDownloadGate] = useState<{
    url: string;
    fileName: string;
    remaining: number;
  } | null>(null);
  const gateTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
    const onUserUpdate = (e: Event) => {
      const custom = e as CustomEvent<UserProfile | null>;
      setUser(custom.detail ?? getStoredUser());
    };
    window.addEventListener('veridu_user_updated', onUserUpdate);
    return () => window.removeEventListener('veridu_user_updated', onUserUpdate);
  }, []);

  // Countdown timer for download preparation gate
  useEffect(() => {
    if (!downloadGate || downloadGate.remaining <= 0) {
      if (gateTimerRef.current) {
        clearInterval(gateTimerRef.current);
        gateTimerRef.current = null;
      }
      return;
    }

    gateTimerRef.current = setInterval(() => {
      setDownloadGate((prev) => {
        if (!prev) return null;
        if (prev.remaining <= 1) {
          return { ...prev, remaining: 0 };
        }
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);

    return () => {
      if (gateTimerRef.current) {
        clearInterval(gateTimerRef.current);
        gateTimerRef.current = null;
      }
    };
  }, [downloadGate?.url, downloadGate?.remaining === 0]);

  // Live accurate view tracking (1 increment per browser session + fresh sync for views & downloads)
  useEffect(() => {
    let cancelled = false;
    const sessionKey = `veridu_sm_viewed_${item.slug}`;
    let alreadyCounted = false;
    try {
      alreadyCounted = Boolean(window.sessionStorage.getItem(sessionKey));
    } catch {}

    const syncStats = async () => {
      try {
        const res = await fetch(`/api/sacred-music/view/${encodeURIComponent(item.slug)}`, {
          method: alreadyCounted ? 'GET' : 'POST',
          cache: 'no-store',
        });
        const data = await res.json().catch(() => null);
        if (!cancelled && res.ok && data?.success) {
          if (typeof data.views === 'number') setViewsCount(data.views);
          if (typeof data.downloads === 'number') setDownloadsCount(data.downloads);
          if (!alreadyCounted) {
            try {
              window.sessionStorage.setItem(sessionKey, '1');
            } catch {}
          }
        }
      } catch {}
    };

    syncStats();
    return () => {
      cancelled = true;
    };
  }, [item.slug]);

  const mainEmbedUrl = getYoutubeEmbedUrl(item.youtube_url);
  const karaokeEmbedUrl = getYoutubeEmbedUrl(item.karaoke_youtube_url);
  const hasSeparateKaraoke =
    Boolean(karaokeEmbedUrl) && karaokeEmbedUrl !== mainEmbedUrl;

  const currentEmbedUrl =
    activeVideoTab === 'karaoke' && karaokeEmbedUrl ? karaokeEmbedUrl : mainEmbedUrl;

  const seasonStyle =
    SEASON_ACCENT_MAP[item.liturgical_season] || SEASON_ACCENT_MAP['Thường Niên'];

  /**
   * Build authenticated headers: includes client Supabase access_token as Bearer fallback
   * in addition to HttpOnly cookies (self-heals sessions if cookies were rotated/stale).
   */
  const buildAuthHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {};
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token && token.split('.').length === 3) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Ignore client storage errors; HttpOnly cookie still works
    }
    return headers;
  };

  const triggerDirectDownload = (url: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const requestPdfAccess = async (mode: 'download' | 'preview', skipClientUserCheck = false) => {
    setPdfError('');

    if (!skipClientUserCheck && !user) {
      setPendingAction(mode);
      setAuthNotice(
        'Vui lòng đăng nhập hoặc tạo tài khoản VERIDU miễn phí để xem trước và tải về bản nhạc PDF.'
      );
      setIsAuthOpen(true);
      return;
    }

    setPdfLoading(mode);
    try {
      const endpoint = `/api/sacred-music/download/${encodeURIComponent(item.slug)}?mode=${mode}`;
      let headers = await buildAuthHeaders();

      let res = await fetch(endpoint, {
        method: 'GET',
        credentials: 'include',
        headers,
      });

      // Auto-heal once via server /api/auth/refresh if access cookie just expired
      if (res.status === 401) {
        const refreshRes = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        }).catch(() => null);

        if (refreshRes?.ok) {
          const refreshJson = await refreshRes.json().catch(() => ({}));
          if (refreshJson?.session?.access_token && refreshJson?.session?.refresh_token) {
            await supabase.auth
              .setSession({
                access_token: refreshJson.session.access_token,
                refresh_token: refreshJson.session.refresh_token,
              })
              .catch(() => {});
          }
          headers = await buildAuthHeaders();
          res = await fetch(endpoint, {
            method: 'GET',
            credentials: 'include',
            headers,
          });
        }
      }

      const data = await res.json().catch(() => ({}));

      if (res.status === 401 || data?.requiresAuth) {
        // Session genuinely expired (72h+): sync UI state cleanly so card does not falsely show "Đã mở khóa"
        clearAuthData();
        setUser(null);
        window.dispatchEvent(new CustomEvent('veridu_user_updated', { detail: null }));
        setPendingAction(mode);
        setAuthNotice(
          data?.error ||
            'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại tài khoản VERIDU để tiếp tục.'
        );
        setIsAuthOpen(true);
        return;
      }

      if (!res.ok || !data?.success) {
        setPdfError(data?.error || 'Không thể mở bản nhạc PDF lúc này. Vui lòng thử lại sau.');
        return;
      }

      if (mode === 'preview') {
        if (data.previewUrl) {
          setPreviewUrl(data.previewUrl);
        } else {
          setPdfError('Không tìm thấy liên kết xem trước PDF.');
        }
      } else {
        if (typeof data.downloads === 'number') {
          setDownloadsCount(data.downloads);
        } else {
          setDownloadsCount((c) => c + 1);
        }

        const safeName = data.fileName || `${item.slug}.pdf`;
        if (data.downloadUrl) {
          if (data.skipWait) {
            // Admins & VIP supporters download immediately without waiting
            triggerDirectDownload(data.downloadUrl, safeName);
          } else {
            // Polite 5-second preparation gate with AdSense placement
            setDownloadGate({
              url: data.downloadUrl,
              fileName: safeName,
              remaining: DOWNLOAD_GATE_SECONDS,
            });
          }
        }
      }
    } catch {
      setPdfError('Lỗi kết nối mạng khi yêu cầu tải bản nhạc PDF.');
    } finally {
      setPdfLoading(null);
    }
  };

  const handleAuthSuccess = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    setAuthNotice('');
    setIsAuthOpen(false);
    if (pendingAction) {
      const nextAction = pendingAction;
      setPendingAction(null);
      setTimeout(() => {
        requestPdfAccess(nextAction, true);
      }, 250);
    }
  };

  const handleCopyLyrics = async () => {
    if (!item.lyrics) return;
    try {
      await navigator.clipboard.writeText(item.lyrics);
      setCopiedLyrics(true);
      setTimeout(() => setCopiedLyrics(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const scriptureHref =
    item.scripture_book_slug && item.scripture_chapter
      ? `/kinh-thanh/${item.scripture_book_slug}/${item.scripture_chapter}`
      : item.psalm_number
      ? `/kinh-thanh/thanh-vinh/${item.psalm_number}`
      : null;

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-24 pt-20 text-[var(--text-main)] sm:pt-24">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[var(--border-card)] bg-[var(--bg-card)]/75 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <EditorialBreadcrumb
            items={[
              { label: 'Trang Chủ', href: '/' },
              { label: 'Thánh Nhạc', href: '/thanh-nhac' },
              { label: item.title },
            ]}
          />

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium ${seasonStyle.badge}`}
            >
              <span className={`h-2 w-2 rounded-full ${seasonStyle.dot}`} />
              {item.liturgical_season}
            </span>
            <span className="rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-2.5 py-0.5 font-sans text-[11px] font-medium text-[var(--text-muted)]">
              {item.mass_part}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* ── LEFT MAIN COLUMN (8 cols) ── */}
          <div className="space-y-6 lg:col-span-8">
            {/* Header Title */}
            <header className="space-y-3">
              <h1
                className="font-display font-medium leading-[1.16] tracking-tight text-[var(--text-main)]"
                style={{ fontSize: 'clamp(1.75rem, 1.3rem + 1.5vw, 2.75rem)' }}
              >
                {item.title}
              </h1>
              {item.title_en && (
                <p className="font-serif text-sm italic text-[var(--text-muted)] sm:text-base">
                  {item.title_en}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 font-serif text-xs text-[var(--text-muted)] sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-main)]">
                  <User className="h-4 w-4 text-[var(--accent-gold)]" />
                  Nhạc sĩ: {item.composer}
                </span>
                {item.musical_key && (
                  <span className="rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-2.5 py-0.5 font-mono text-[11px]">
                    Tone: {item.musical_key}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-4 h-4" /> {viewsCount} lượt xem
                </span>
                {item.has_pdf && (
                  <span className="inline-flex items-center gap-1">
                    <Download className="w-4 h-4" /> {downloadsCount} lượt tải PDF
                  </span>
                )}
              </div>
            </header>

            {/* YouTube / Audio Player Card */}
            {(currentEmbedUrl || item.audio_url) && (
              <div className="rounded-2xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border-card)] shadow-md">
                {hasSeparateKaraoke && (
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border-card)] bg-[var(--bg-main)]/50">
                    <button
                      type="button"
                      onClick={() => setActiveVideoTab('main')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        activeVideoTab === 'main'
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      Bản Hát Mẫu
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveVideoTab('karaoke')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        activeVideoTab === 'karaoke'
                          ? 'bg-purple-600 text-white shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <Mic2 className="w-3.5 h-3.5" />
                      Karaoke / Đệm Đàn
                    </button>
                  </div>
                )}

                {currentEmbedUrl && (
                  <div className="relative aspect-video w-full bg-black">
                    <iframe
                      src={currentEmbedUrl}
                      title={item.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}

                {item.audio_url && (
                  <div className="p-4 border-t border-[var(--border-card)] bg-[var(--bg-main)]/40">
                    <div className="text-xs font-semibold text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-amber-500" />
                      Bản Thu Âm MP3 / Audio
                    </div>
                    <audio controls className="w-full" src={item.audio_url} />
                  </div>
                )}

                {item.youtube_url && (
                  <div className="px-4 py-3 border-t border-[var(--border-card)] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--text-muted)]">
                      Phát trực tiếp từ kênh Thánh Nhạc VERIDU trên YouTube
                    </span>
                    <a
                      href={item.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>Mở trên YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* ── PROTECTED SIGNED-STREAM SHEET MUSIC PDF CARD ── */}
            {item.has_pdf && (
              <div className="space-y-4 rounded-[24px] border border-[var(--accent-gold)]/35 bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      {user ? <FileText className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-serif text-lg font-bold text-[var(--text-main)]">
                          Bản Nhạc Sheet PDF Chuẩn Phụng Vụ
                        </h2>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-700 dark:text-amber-300">
                          {user ? (
                            <>
                              <ShieldCheck className="w-3 h-3" /> Đã mở khóa
                            </>
                          ) : (
                            'Dành cho thành viên'
                          )}
                        </span>
                      </div>

                      {user ? (
                        <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                          Xin chào{' '}
                          <strong className="text-[var(--text-main)]">
                            {user.displayName || user.email}
                          </strong>
                          ! Bản nhạc PDF được truyền tải trực tiếp, bảo mật phiên tải trong 10 phút giúp ca đoàn xem mượt và in ấn chuẩn A4.
                        </p>
                      ) : (
                        <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                          Bản nhạc PDF chất lượng cao được chia sẻ hoàn toàn miễn phí cho thành viên VERIDU.{' '}
                          <strong className="text-[var(--text-main)]">
                            Mời bạn đăng nhập hoặc đăng ký tài khoản
                          </strong>{' '}
                          để xem trước trực tuyến và tải sheet nhạc về máy.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {authNotice && !user && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-900 dark:text-amber-200 font-medium">
                    {authNotice}
                  </div>
                )}

                {pdfError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-700 dark:text-rose-300 font-medium">
                    {pdfError}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {user ? (
                    <>
                      <button
                        type="button"
                        disabled={pdfLoading !== null}
                        onClick={() => requestPdfAccess('download')}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-5 py-2.5 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)] disabled:opacity-60 sm:text-sm"
                      >
                        {pdfLoading === 'download' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                        <span>Tải Bản Nhạc PDF</span>
                      </button>

                      <button
                        type="button"
                        disabled={pdfLoading !== null}
                        onClick={() => {
                          if (previewUrl) {
                            setPreviewUrl(null);
                          } else {
                            requestPdfAccess('preview');
                          }
                        }}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-main)] hover:border-amber-500/60 border border-[var(--border-card)] text-[var(--text-main)] font-semibold text-xs sm:text-sm transition cursor-pointer"
                      >
                        {pdfLoading === 'preview' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Eye className="w-4 h-4 text-amber-500" />
                        )}
                        <span>{previewUrl ? 'Ẩn Xem Trước PDF' : 'Xem Trước PDF Trực Tiếp'}</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => requestPdfAccess('download')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-5 py-2.5 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)] sm:text-sm"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Đăng Nhập / Đăng Ký Để Tải PDF</span>
                    </button>
                  )}
                </div>

                {/* Polite 5-Second Download Preparation Gate (AdSense Compliant) */}
                {downloadGate && user && (
                  <div className="mt-4 pt-4 border-t border-amber-500/25 space-y-5">
                    <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="inline-flex items-center gap-2 font-serif font-bold text-[var(--text-main)]">
                          <Clock className="w-4 h-4 text-amber-500" />
                          {downloadGate.remaining > 0
                            ? `Đang chuẩn bị tệp PDF chuẩn in ấn A4 (${downloadGate.remaining}s)...`
                            : 'Bản nhạc PDF đã sẵn sàng tải về máy!'}
                        </span>
                        <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                          {Math.round(
                            ((DOWNLOAD_GATE_SECONDS - downloadGate.remaining) /
                              DOWNLOAD_GATE_SECONDS) *
                              100
                          )}
                          %
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-700"
                          style={{
                            width: `${Math.round(
                              ((DOWNLOAD_GATE_SECONDS - downloadGate.remaining) /
                                DOWNLOAD_GATE_SECONDS) *
                                100
                            )}%`,
                          }}
                        />
                      </div>

                      {/* AdSense slot clearly separated from download action button */}
                      <div className="pt-2">
                        <AdBanner
                          slotId="sacred-music-download-gate"
                          format="horizontal"
                          customTitle="Tủ Sách & Thư Viện Thánh Nhạc VERIDU"
                          customSubtitle="Quảng cáo đồng hành giúp duy trì máy chủ tốc độ cao và chia sẻ miễn phí bản nhạc PDF cho các ca đoàn."
                          customLink="/go/ung-ho-veridu"
                        />
                      </div>

                      <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          disabled={downloadGate.remaining > 0}
                          onClick={() => triggerDirectDownload(downloadGate.url, downloadGate.fileName)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm shadow-md transition cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>
                            {downloadGate.remaining > 0
                              ? `Vui lòng đợi ${downloadGate.remaining} giây...`
                              : `Tải Ngay (${downloadGate.fileName})`}
                          </span>
                        </button>

                        <Link
                          href="/go/ung-ho-veridu"
                          prefetch={false}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span>Ủng hộ duy trì máy chủ VERIDU</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {/* Embedded Same-Origin Signed PDF Preview (No Google Drive Sign-In Prompt) */}
                {previewUrl && user && (
                  <div className="pt-3 border-t border-[var(--border-card)] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-main)] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                        Xem trước trực tuyến bản nhạc PDF (liên kết bảo mật 10 phút)
                      </span>
                      <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline font-medium"
                      >
                        Mở tab mới <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="w-full h-[540px] sm:h-[680px] rounded-xl overflow-hidden border border-[var(--border-card)] bg-stone-900">
                      <iframe
                        src={`${previewUrl}#toolbar=1&view=FitH`}
                        title={`Xem trước bản nhạc ${item.title}`}
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── LITURGICAL MASS SEQUENCE CROSS-LINKING BAR ── */}
            <div className="rounded-2xl p-5 bg-[var(--bg-card)] border border-[var(--border-card)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                  <VeriduLyreIcon className="w-4 h-4 text-amber-500" />
                  <span>Chọn Trọn Bộ Thánh Ca {item.liturgical_season}</span>
                </h2>
                <Link
                  href={`/thanh-nhac?season=${encodeURIComponent(item.liturgical_season)}`}
                  prefetch={false}
                  className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  Xem toàn bộ {item.liturgical_season} &rarr;
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {MASS_SEQUENCE_PARTS.map((part) => {
                  const isCurrent = part === item.mass_part;
                  return (
                    <Link
                      key={part}
                      href={`/thanh-nhac?season=${encodeURIComponent(item.liturgical_season)}&part=${encodeURIComponent(part)}`}
                      prefetch={false}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        isCurrent
                          ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                          : 'bg-[var(--bg-main)] border-[var(--border-card)] text-[var(--text-muted)] hover:border-amber-500/40 hover:text-[var(--text-main)]'
                      }`}
                    >
                      {part}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Description / Liturgical Notes */}
            {item.description && (
              <section
                aria-labelledby="liturgical-notes-heading"
                className="rounded-2xl p-5 sm:p-7 bg-[var(--bg-card)] border border-[var(--border-card)] space-y-5"
              >
                <div className="pb-3.5 border-b border-[var(--border-card)]">
                  <h2
                    id="liturgical-notes-heading"
                    className="font-serif text-lg sm:text-xl font-bold text-[var(--text-main)] flex items-center gap-2.5"
                  >
                    <VeriduCrossIcon className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Giới Thiệu &amp; Ghi Chú Phụng Vụ</span>
                  </h2>
                </div>

                <div className="space-y-4">
                  {parseLiturgicalNoteBlocks(item.description).map((block, idx) =>
                    block.type === 'list' ? (
                      <ul
                        key={idx}
                        className="space-y-2.5 rounded-xl p-4 sm:p-5 bg-[var(--bg-main)] border border-[var(--border-card)]"
                      >
                        {block.items.map((entry, itemIdx) => (
                          <li
                            key={itemIdx}
                            className="flex items-start gap-3 text-[15px] sm:text-base text-[var(--text-main)] leading-[1.75]"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-[0.65rem] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="flex-1">
                              {entry.label && (
                                <strong className="font-semibold text-[var(--text-main)]">
                                  {entry.label}:{' '}
                                </strong>
                              )}
                              <span className="text-[var(--text-main)]/90">{entry.text}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p
                        key={idx}
                        className="text-[15px] sm:text-base text-[var(--text-main)] leading-[1.85]"
                      >
                        {block.label && (
                          <strong className="font-serif font-bold text-amber-700 dark:text-amber-400">
                            {block.label}:{' '}
                          </strong>
                        )}
                        <span>{block.text}</span>
                      </p>
                    )
                  )}
                </div>
              </section>
            )}

            {/* Lyrics Card */}
            {item.lyrics && (
              <div className="rounded-2xl p-5 sm:p-6 bg-[var(--bg-card)] border border-[var(--border-card)] space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif text-lg font-bold text-[var(--text-main)] flex items-center gap-2">
                    <ScrollText className="w-4 h-4 text-amber-500" />
                    <span>Lời Ca / Bản Văn Đáp Ca</span>
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopyLyrics}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-card)] hover:border-amber-500/50 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
                  >
                    {copiedLyrics ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Sao chép lời</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] font-serif text-sm sm:text-base leading-relaxed whitespace-pre-line text-[var(--text-main)]">
                  {item.lyrics}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT SIDEBAR (4 cols) ── */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Liturgical Metadata Box */}
            <div className="rounded-2xl p-5 bg-[var(--bg-card)] border border-[var(--border-card)] space-y-4">
              <h3 className="font-serif text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                <VeriduLyreIcon className="w-4 h-4 text-amber-500" />
                <span>Thông Tin Tác Phẩm</span>
              </h3>
              <dl className="divide-y divide-[var(--border-card)] text-xs sm:text-sm">
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[var(--text-muted)]">Tác giả / Nhạc sĩ</dt>
                  <dd className="font-semibold text-right text-[var(--text-main)]">
                    {item.composer}
                  </dd>
                </div>
                {item.lyricist && (
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[var(--text-muted)]">Lời ca</dt>
                    <dd className="font-semibold text-right text-[var(--text-main)]">
                      {item.lyricist}
                    </dd>
                  </div>
                )}
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[var(--text-muted)]">Mùa Phụng Vụ</dt>
                  <dd className="font-semibold text-right text-[var(--text-main)]">
                    {item.liturgical_season}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[var(--text-muted)]">Phần Lễ</dt>
                  <dd className="font-semibold text-right text-[var(--text-main)]">
                    {item.mass_part}
                  </dd>
                </div>
                {item.liturgical_year && (
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[var(--text-muted)]">Năm Phụng Vụ</dt>
                    <dd className="font-semibold text-right text-[var(--text-main)]">
                      {item.liturgical_year}
                    </dd>
                  </div>
                )}
                {item.musical_key && (
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[var(--text-muted)]">Giọng / Tone</dt>
                    <dd className="font-mono font-semibold text-right text-[var(--text-main)]">
                      {item.musical_key}
                    </dd>
                  </div>
                )}
                {item.voicing && (
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[var(--text-muted)]">Bè / Trình bày</dt>
                    <dd className="font-semibold text-right text-[var(--text-main)]">
                      {item.voicing}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Scripture Cross-Link Card */}
            {scriptureHref && (
              <Link
                href={scriptureHref}
                prefetch={false}
                className="block rounded-2xl p-5 bg-gradient-to-br from-amber-500/10 to-[var(--bg-card)] border border-amber-500/30 hover:border-amber-500/60 transition group space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Kinh Thánh Liên Kết</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-amber-500 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="font-serif font-bold text-base text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition">
                  {item.scripture_ref || `Thánh Vịnh ${item.psalm_number}`}
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Đọc trọn vẹn bản văn Kinh Thánh gốc kèm chú giải ngay trên VERIDU.
                </p>
              </Link>
            )}

            {/* Related Theological Article Card */}
            {relatedPost && (
              <Link
                href={`/${relatedPost.slug}`}
                prefetch={false}
                className="block rounded-2xl p-5 bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 transition group space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Bài Viết Suy Niệm Cùng Chủ Đề
                  </span>
                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-amber-500 transition" />
                </div>
                <div className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition line-clamp-2">
                  {relatedPost.title}
                </div>
                {relatedPost.excerpt && (
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                    {relatedPost.excerpt}
                  </p>
                )}
              </Link>
            )}

            {/* VERIDU Desktop Companion & Sponsor Cross-Link Card (/go/...) */}
            <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--bg-card)] to-[var(--bg-card)] border border-emerald-500/25 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <span className="inline-flex items-center gap-1.5">
                  <MonitorDown className="w-3.5 h-3.5" />
                  <span>Hệ Sinh Thái VERIDU</span>
                </span>
                <span className="font-mono text-[10px] opacity-75">v1.2.0 Win64</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Đọc trọn bộ <strong className="text-[var(--text-main)]">73 sách Kinh Thánh</strong> song song 2 bản dịch &amp; <strong className="text-[var(--text-main)]">Lịch Phụng Vụ Offline</strong> trên máy tính Windows.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="/go/app-veridu-win64"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải App VERIDU</span>
                </a>
                <Link
                  href="/go/ung-ho-veridu"
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] hover:border-amber-500/50 text-xs font-semibold text-[var(--text-main)] transition"
                >
                  <Heart className="w-3.5 h-3.5 text-amber-500" />
                  <span>Đồng Hành</span>
                </Link>
              </div>
            </div>

            {/* Sidebar AdSense Slot */}
            <AdBanner
              slotId="sacred-music-sidebar"
              format="rectangle"
              customTitle="Thư Viện Giáo Lý & Học Liệu VERIDU"
              customSubtitle="Tra cứu nhanh 2.865 số Giáo Lý Hội Thánh Công Giáo và các khóa học Kinh Thánh miễn phí."
              customLink="/giao-ly"
            />

            {/* Related Hymns */}
            {relatedHymns.length > 0 && (
              <div className="rounded-2xl p-5 bg-[var(--bg-card)] border border-[var(--border-card)] space-y-3">
                <h3 className="font-serif text-base font-bold text-[var(--text-main)]">
                  Thánh Ca Liên Quan
                </h3>
                <div className="space-y-3">
                  {relatedHymns.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/thanh-nhac/${rel.slug}`}
                      prefetch={false}
                      className="flex items-start gap-3 p-2.5 -mx-2 rounded-xl hover:bg-[var(--bg-main)] transition group"
                    >
                      <div className="w-16 h-11 rounded-lg overflow-hidden bg-stone-900 shrink-0 flex items-center justify-center">
                        {rel.thumbnail_url ? (
                          <img
                            src={rel.thumbnail_url}
                            alt={rel.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <VeriduPlaceholder variant="music" alt={rel.title} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-serif font-semibold text-xs sm:text-sm text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 line-clamp-2 leading-snug">
                          {rel.title}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {rel.composer} • {rel.mass_part}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* In-place Auth Modal (Portaled to document.body at z-[9999]) */}
      <AuthModal
        isOpen={isAuthOpen}
        notice={authNotice}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingAction(null);
        }}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
