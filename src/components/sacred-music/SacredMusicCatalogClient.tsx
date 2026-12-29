'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Music,
  Search,
  Play,
  FileText,
  Lock,
  PlayCircle,
  BookOpen,
  Download,
  Eye,
  Mic2,
  SlidersHorizontal,
  ExternalLink,
  Settings,
  X,
} from 'lucide-react';
import {
  LITURGICAL_SEASONS,
  MASS_PARTS,
  SEASON_ACCENT_MAP,
  SacredMusicItem,
} from '@/lib/sacredMusic';
import { getStoredUser, UserProfile } from '@/lib/auth';
import { VeriduLyreIcon } from '@/components/icons/VeriduIcons';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';

interface SacredMusicCatalogClientProps {
  initialItems: SacredMusicItem[];
}

export default function SacredMusicCatalogClient({
  initialItems,
}: SacredMusicCatalogClientProps) {
  const [items, setItems] = useState<SacredMusicItem[]>(initialItems);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeason, setSelectedSeason] = useState<string>('ALL');
  const [selectedPart, setSelectedPart] = useState<string>('ALL');

  useEffect(() => {
    setUser(getStoredUser());
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qSeason = params.get('season');
      const qPart = params.get('part');
      if (qSeason && (LITURGICAL_SEASONS as readonly string[]).includes(qSeason)) {
        setSelectedSeason(qSeason);
      }
      if (qPart && (MASS_PARTS as readonly string[]).includes(qPart)) {
        setSelectedPart(qPart);
      }
    }
    const onUserUpdate = (e: Event) => {
      const custom = e as CustomEvent<UserProfile | null>;
      setUser(custom.detail ?? getStoredUser());
    };
    window.addEventListener('veridu_user_updated', onUserUpdate);
    return () => window.removeEventListener('veridu_user_updated', onUserUpdate);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/sacred-music/list', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const isAdmin =
    user?.role === 'Quản Trị Viên' ||
    user?.role === 'admin' ||
    user?.email?.toLowerCase() === 'veridu.net@gmail.com';

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedSeason !== 'ALL' && item.liturgical_season !== selectedSeason) {
        return false;
      }
      if (selectedPart !== 'ALL' && item.mass_part !== selectedPart) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.title,
        item.title_en,
        item.composer,
        item.liturgical_season,
        item.mass_part,
        item.scripture_ref,
        item.psalm_number ? `tv ${item.psalm_number} thanh vinh ${item.psalm_number}` : '',
        item.musical_key,
        item.lyrics,
        item.description,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, searchQuery, selectedSeason, selectedPart]);

  const featuredCount = useMemo(() => items.filter((i) => i.has_pdf).length, [items]);
  const videoCount = useMemo(() => items.filter((i) => Boolean(i.youtube_url)).length, [items]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedSeason !== 'ALL' || selectedPart !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSeason('ALL');
    setSelectedPart('ALL');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-24 text-[var(--text-main)]">
      {/* ── BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.sacredMusic}
        artworkAlt="Đại phong cầm gỗ sồi dát vàng trong vòm đá thánh đường ngập nắng"
        align="left"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Thánh Nhạc' },
        ]}
        eyebrow="KHÔNG GIAN THÁNH NHẠC & PHỤNG VỤ"
        title="Thư Viện"
        accentWord="Thánh Nhạc"
        subtitle="Nghe Đáp Ca, Thánh Ca theo từng mùa phụng vụ, kết nối trực tiếp bản văn Thánh Vịnh trong Kinh Thánh và tải sheet nhạc PDF chuẩn dành cho ca đoàn & cộng đoàn."
        stats={[
          {
            icon: <VeriduLyreIcon className="h-3.5 w-3.5" />,
            value: items.length,
            label: 'tác phẩm',
          },
          {
            icon: <PlayCircle className="h-3.5 w-3.5" />,
            value: videoCount,
            label: 'video hát mẫu / karaoke',
          },
          {
            icon: <FileText className="h-3.5 w-3.5" />,
            value: featuredCount,
            label: 'sheet nhạc PDF',
          },
        ]}
        actions={
          <>
            <a
              href="https://www.youtube.com/@veridu.net-gmail"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-5 py-2.5 font-sans text-xs font-medium tracking-wide text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Kênh YouTube VERIDU</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>

            {isAdmin && (
              <Link
                href="/admin/thanh-nhac"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-4 py-2.5 font-sans text-xs font-medium text-[var(--text-main)] backdrop-blur-sm transition-colors hover:border-[var(--accent-gold)]/60"
              >
                <Settings className="h-4 w-4 text-[var(--accent-gold)]" />
                <span>Quản Trị Thánh Nhạc</span>
              </Link>
            )}
          </>
        }
      />

      {/* ── SEARCH & LITURGICAL FILTERS ── */}
      <section className="mx-auto mt-10 max-w-7xl space-y-6 px-4 sm:mt-12 sm:px-6 lg:px-8">
        <div className="space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] sm:p-6">
          {/* Search Bar */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên bài hát, Thánh Vịnh (vd: Tv 79), tác giả (Lm. Kim Long), lời ca..."
                className="w-full rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] py-2.5 pl-10 pr-10 font-sans text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-gold)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)] px-4 py-2.5 font-sans text-xs font-medium text-[var(--accent-gold-text)] transition-colors hover:border-[var(--accent-gold)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Xóa Bộ Lọc</span>
              </button>
            )}
          </div>

          {/* Season Filter Pills */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span>Mùa Phụng Vụ</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSeason('ALL')}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                  selectedSeason === 'ALL'
                    ? 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                    : 'border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/55 hover:text-[var(--text-main)]'
                }`}
              >
                Tất cả mùa
              </button>
              {LITURGICAL_SEASONS.map((season) => {
                const accent = SEASON_ACCENT_MAP[season];
                const isActive = selectedSeason === season;
                return (
                  <button
                    key={season}
                    type="button"
                    onClick={() => setSelectedSeason(isActive ? 'ALL' : season)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                        : 'border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/55 hover:text-[var(--text-main)]'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isActive ? 'bg-white' : accent?.dot || 'bg-[var(--accent-gold)]'
                      }`}
                    />
                    <span>{season}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mass Part Filter Pills */}
          <div className="space-y-2 border-t border-[var(--border-card)] pt-3">
            <div className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Phần Lễ &amp; Thể Loại
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedPart('ALL')}
                className={`cursor-pointer rounded-full border px-3 py-1 font-sans text-xs font-medium transition-colors ${
                  selectedPart === 'ALL'
                    ? 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                    : 'border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/55'
                }`}
              >
                Tất cả
              </button>
              {MASS_PARTS.map((part) => {
                const isActive = selectedPart === part;
                return (
                  <button
                    key={part}
                    type="button"
                    onClick={() => setSelectedPart(isActive ? 'ALL' : part)}
                    className={`cursor-pointer rounded-full border px-3 py-1 font-sans text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                        : 'border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/55 hover:text-[var(--text-main)]'
                    }`}
                  >
                    {part}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Info Banner about Member PDF Access */}
        {!user && (
          <div className="flex items-start gap-3 rounded-[20px] border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)]/60 px-4 py-3.5 text-xs text-[var(--text-main)] sm:items-center sm:text-sm">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)] sm:mt-0" />
            <span className="font-serif">
              <strong>Quyền tải Sheet Nhạc PDF:</strong> Bạn có thể nghe &amp; xem video hoàn toàn
              tự do; để tải về hoặc xem trực tiếp bản nhạc PDF chất lượng cao, hãy{' '}
              <strong>đăng nhập tài khoản VERIDU miễn phí</strong> trong trang chi tiết từng bài.
            </span>
          </div>
        )}

        {/* ── CATALOG GRID ── */}
        {filteredItems.length === 0 ? (
          <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] px-6 py-16 text-center">
            <Music className="mx-auto h-10 w-10 text-[var(--accent-gold)] opacity-55" />
            <h2 className="font-display text-xl font-medium text-[var(--text-main)]">
              Chưa tìm thấy bài Thánh Ca phù hợp
            </h2>
            <p className="mx-auto max-w-md font-serif text-sm text-[var(--text-muted)]">
              Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc mùa phụng vụ để xem toàn bộ thư viện Thánh
              Nhạc.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--cta-primary-bg)] px-5 py-2 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
              >
                Xem Tất Cả Tác Phẩm
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const seasonStyle =
                SEASON_ACCENT_MAP[item.liturgical_season] || SEASON_ACCENT_MAP['Thường Niên'];

              return (
                <Link
                  key={item.id}
                  href={`/thanh-nhac/${item.slug}`}
                  prefetch={false}
                  className="group flex flex-col overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] transition-all duration-300 hover:border-[var(--accent-gold)]/55 hover:shadow-[0_18px_38px_-16px_rgba(44,42,38,0.18)]"
                >
                  {/* Visual Cover / YouTube Thumbnail */}
                  <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-surface)]">
                    {item.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbnail_url}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <VeriduPlaceholder
                        variant="music"
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}

                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                      aria-hidden="true"
                    />

                    {/* Top season badge */}
                    <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-sans text-[11px] font-medium text-white backdrop-blur-md">
                        <span className={`h-2 w-2 rounded-full ${seasonStyle.dot}`} />
                        <span>{item.liturgical_season}</span>
                      </span>
                    </div>

                    {/* Center Play Icon for YouTube */}
                    {item.youtube_url && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white shadow-lg backdrop-blur-sm transition-all group-hover:scale-110 group-hover:border-[#D6B26E] group-hover:bg-[var(--cta-primary-bg)]">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </div>
                      </div>
                    )}

                    {/* Bottom media badges */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 font-sans text-[11px] font-medium text-white">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 backdrop-blur-sm">
                          {item.mass_part}
                        </span>
                        {item.liturgical_year && item.liturgical_year !== 'Chung' && (
                          <span className="rounded-full bg-[#D6B26E] px-2.5 py-0.5 font-semibold text-stone-950">
                            {item.liturgical_year}
                          </span>
                        )}
                      </div>

                      {item.karaoke_youtube_url && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 text-[#E5C98B] backdrop-blur-sm">
                          <Mic2 className="h-3 w-3" />
                          Karaoke
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                    <div className="space-y-2">
                      <h2 className="font-display text-xl font-medium leading-snug text-[var(--text-main)] transition-colors line-clamp-2 group-hover:text-[var(--accent-gold-text)]">
                        {item.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                        <span className="font-serif font-medium text-[var(--text-main)]/85">
                          {item.composer}
                        </span>
                        {item.musical_key && (
                          <span className="rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-2 py-0.5 font-mono text-[10px]">
                            Tone {item.musical_key}
                          </span>
                        )}
                        {item.scripture_ref && (
                          <span className="inline-flex items-center gap-1 font-serif font-medium text-[var(--accent-gold-text)]">
                            <BookOpen className="h-3 w-3" />
                            {item.scripture_ref}
                          </span>
                        )}
                      </div>

                      {item.description && (
                        <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2">
                          {item.description
                            .split(/\n\s*\n/)[0]
                            .replace(/^[-•]\s+/gm, '')
                            .replace(/\s+/g, ' ')
                            .trim()}
                        </p>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border-card)] pt-3 text-xs">
                      {item.has_pdf ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] px-2.5 py-1 font-sans text-[11px] font-medium text-[var(--accent-gold-text)]">
                          {user ? (
                            <FileText className="h-3 w-3" />
                          ) : (
                            <Lock className="h-3 w-3" />
                          )}
                          <span>{user ? 'Sheet PDF sẵn sàng' : 'PDF · Đăng nhập để tải'}</span>
                        </span>
                      ) : (
                        <span className="font-serif text-[11px] text-[var(--text-muted)]">
                          Video &amp; Lời ca
                        </span>
                      )}

                      <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {item.views}
                        </span>
                        {item.has_pdf && (
                          <span className="inline-flex items-center gap-1">
                            <Download className="h-3.5 w-3.5" />
                            {item.downloads}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
