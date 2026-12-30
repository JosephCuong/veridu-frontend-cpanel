'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { getStoredUser, logout, UserProfile } from '@/lib/auth';
import { calculateLevelInfo } from '@/lib/gamification';
import {
  Flame,
  Moon,
  Sun,
  Menu,
  X,
  User,
  LogOut,
  LogIn,
  ChevronDown,
  Shield,
  GraduationCap,
  Settings,
  PenTool,
  ChevronRight,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useTranslation } from '@/context/LanguageContext';

interface NavItem {
  label: string;
  href: string;
}

interface NavGroup {
  id: string;
  title: string;
  matchPrefixes: string[];
  items: NavItem[];
}

export default function LiturgicalHeader() {
  const pathname = usePathname();
  const { t, locale, isEn } = useTranslation();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const isVisibleRef = useRef(true);

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileExpandedGroup, setMobileExpandedGroup] = useState<string | null>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isAdmin = user?.role === 'Quản Trị Viên' || user?.role === 'admin';

  // Toggle Theme (Dark / Light)
  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      localStorage.setItem('veridu-theme', 'dark');
      localStorage.setItem('veridu_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('veridu-theme', 'light');
      localStorage.setItem('veridu_theme', 'light');
    }
    window.dispatchEvent(new CustomEvent('veridu_theme_changed', { detail: { dark: newMode } }));
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('veridu-theme') || localStorage.getItem('veridu_theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, []);

  // Fetch Admin moderation badge count ONCE when admin session is ready
  const userId = user?.id;
  useEffect(() => {
    if (!isAdmin || !userId) return;
    let cancelled = false;
    fetch('/api/admin/moderation', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const count =
          (data.applications?.length || 0) +
          (data.posts?.length || 0) +
          (data.resources?.length || 0) +
          (data.courses?.length || 0);
        setPendingCount(count);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAdmin, userId]);

  // Sync user profile ONCE on mount & listen for explicit profile updates
  useEffect(() => {
    let cancelled = false;
    const currentUser = getStoredUser();
    setUser(currentUser);

    if (
      currentUser?.id &&
      ((typeof currentUser.id === 'string' && currentUser.id.includes('-')) || currentUser.email)
    ) {
      fetch('/api/me/profile', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const dbProfile = data?.success ? data.profile : null;
          if (!cancelled && dbProfile) {
            const liveUser: UserProfile = {
              ...currentUser,
              displayName: dbProfile.full_name || currentUser.displayName,
              fullName: dbProfile.full_name || currentUser.displayName,
              christianName: dbProfile.christian_name || currentUser.christianName,
              parish: dbProfile.parish || currentUser.parish,
              diocese: dbProfile.diocese || currentUser.diocese,
              role: dbProfile.role === 'admin' ? 'Quản Trị Viên' : dbProfile.role || currentUser.role,
              points:
                dbProfile.points !== undefined && dbProfile.points !== null
                  ? dbProfile.points
                  : currentUser.points,
              manna:
                dbProfile.manna !== undefined && dbProfile.manna !== null
                  ? dbProfile.manna
                  : currentUser.manna,
              streak:
                dbProfile.streak !== undefined && dbProfile.streak !== null
                  ? dbProfile.streak
                  : currentUser.streak,
              avatar: dbProfile.avatar_url || currentUser.avatar,
              selected_title:
                dbProfile.current_title || (currentUser as any).selected_title || 'NGƯỜI TÌM HIỂU',
            };
            setUser(liveUser);
          }
        })
        .catch((err) => {
          console.warn('Header live sync error:', err);
        });
    }

    const handleUserUpdate = (e: any) => {
      if (e.detail) {
        setUser(e.detail);
      } else {
        setUser(getStoredUser());
      }
    };

    window.addEventListener('veridu_user_updated', handleUserUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener('veridu_user_updated', handleUserUpdate);
    };
  }, []);

  // Scroll listener for Smart Reveal (isolated from auth/network effects)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 24);

      let nextVisible = isVisibleRef.current;
      if (currentScrollY > 140) {
        if (currentScrollY > lastScrollYRef.current && currentScrollY - lastScrollYRef.current > 8) {
          nextVisible = false;
          setIsUserMenuOpen(false);
          setOpenDropdown(null);
        } else if (lastScrollYRef.current - currentScrollY > 8) {
          nextVisible = true;
        }
      } else {
        nextVisible = true;
      }

      if (nextVisible !== isVisibleRef.current) {
        isVisibleRef.current = nextVisible;
        setIsVisible(nextVisible);
        if (typeof document !== 'undefined') {
          document.documentElement.dataset.headerVisible = nextVisible ? 'true' : 'false';
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('veridu_header_visibility', { detail: { isVisible: nextVisible } })
          );
        }
      }
      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Click outside / Escape handling
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUserMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleMouseEnter = (menuKey: string) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setOpenDropdown(menuKey);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  const levelInfo = calculateLevelInfo(
    user?.points || 100,
    (user as any)?.selected_title || (user as any)?.current_title
  );

  const logoSrc = isDarkMode ? '/images/veridu_logo_light.png' : '/images/veridu_logo_dark.png';

  // Focus Mode: Hide Header on dedicated editors and course players
  const isCoursePlayer = pathname !== '/khoa-hoc' && !!pathname?.startsWith('/khoa-hoc/');
  if (
    pathname === '/soan-bai' ||
    pathname?.startsWith('/soan-bai/') ||
    pathname?.startsWith('/thu-vien/doc/') ||
    (pathname !== '/sach-tranh' && pathname?.startsWith('/sach-tranh/')) ||
    pathname?.startsWith('/admin/khoa-hoc') ||
    pathname?.startsWith('/khoa-hoc/studio') ||
    isCoursePlayer
  ) {
    return null;
  }

  const allNavGroups: NavGroup[] = [
    {
      id: 'scripture',
      title: isEn ? 'Scripture' : 'Kinh Thánh',
      matchPrefixes: ['/kinh-thanh', '/ban-do', '/lich-su', '/nhan-vat'],
      items: [
        { label: isEn ? 'Text' : 'Bản Văn', href: '/kinh-thanh' },
        { label: isEn ? '3D Map' : 'Bản Đồ', href: '/ban-do' },
        { label: isEn ? 'Timeline' : 'Thời Gian', href: '/lich-su' },
        { label: isEn ? 'Figures' : 'Nhân Vật', href: '/nhan-vat' },
      ],
    },
    {
      id: 'courses',
      title: isEn ? 'Courses' : 'Khóa Học',
      matchPrefixes: ['/khoa-hoc'],
      items: [
        { label: isEn ? 'All' : 'Tất Cả', href: '/khoa-hoc' },
        { label: isEn ? 'Liturgy' : 'Phụng Vụ', href: '/khoa-hoc?category=phung-vu' },
        { label: isEn ? 'Scripture' : 'Kinh Thánh', href: '/khoa-hoc?category=cuu-uoc' },
        { label: isEn ? 'Catechesis' : 'Giáo Lý', href: '/khoa-hoc?category=giao-ly' },
        { label: isEn ? 'Theology' : 'Thần Học', href: '/khoa-hoc?category=than-hoc' },
        { label: isEn ? 'Philosophy' : 'Triết Học', href: '/khoa-hoc?category=triet-hoc' },
      ],
    },
    {
      id: 'catechism',
      title: isEn ? 'Catechism' : 'Giáo Lý',
      matchPrefixes: ['/giao-ly', '/quiz', '/game'],
      items: [
        { label: isEn ? 'Text' : 'Bản Văn', href: '/giao-ly' },
        { label: isEn ? 'Flashcards' : 'Thẻ Lật', href: '/giao-ly/the-lat' },
        { label: isEn ? 'Arena' : 'Đấu Trường', href: '/quiz' },
        { label: isEn ? 'Games' : 'Trò Chơi', href: '/game' },
      ],
    },
    {
      id: 'library',
      title: isEn ? 'Library' : 'Thư Viện',
      matchPrefixes: ['/thu-vien', '/sach-tranh', '/thanh-nhac'],
      items: [
        { label: isEn ? 'Articles' : 'Bài Viết', href: '/thu-vien' },
        { label: isEn ? 'Sacred Music' : 'Thánh Nhạc', href: '/thanh-nhac' },
        { label: isEn ? 'Bookshelf' : 'Tủ Sách', href: '/thu-vien/sach' },
        { label: isEn ? 'Storybooks' : 'Sách Tranh', href: '/sach-tranh' },
        { label: isEn ? 'Documents' : 'Tài Liệu', href: '/thu-vien/tai-lieu' },
      ],
    },
    {
      id: 'apps',
      title: isEn ? 'App' : 'Ứng Dụng',
      matchPrefixes: ['/ung-dung'],
      items: [
        { label: isEn ? 'Windows App' : 'VERIDU Windows', href: '/ung-dung' },
        { label: isEn ? 'My Devices' : 'Thiết Bị', href: '/ho-so?tab=desktop' },
        { label: isEn ? 'Install Guide' : 'Hướng Dẫn', href: '/ung-dung/huong-dan' },
      ],
    },
    {
      id: 'contact',
      title: isEn ? 'Connect' : 'Liên Hệ',
      matchPrefixes: [
        '/dong-gop',
        '/tac-gia',
        '/huong-dan-viet-bai',
        '/dieu-khoan-su-dung',
        '/chinh-sach-bao-mat',
      ],
      items: [
        { label: isEn ? 'Donate' : 'Đóng Góp', href: '/dong-gop' },
        { label: isEn ? 'Authors' : 'Tác Giả', href: '/tac-gia' },
        { label: isEn ? 'Write' : 'Soạn Bài', href: '/huong-dan-viet-bai' },
        { label: isEn ? 'Terms' : 'Điều Khoản', href: '/dieu-khoan-su-dung' },
        { label: isEn ? 'Privacy' : 'Chính Sách', href: '/chinh-sach-bao-mat' },
      ],
    },
  ];

  const isHomeActive = pathname === '/' || pathname === '/en';

  const renderUserMenuDropdown = () => {
    if (!isUserMenuOpen || !user) return null;

    const streakCount = user.streak || 1;
    const displayName = user.displayName || user.fullName || 'Tín Hữu';
    const christianName = user.christianName ? `${user.christianName} ` : '';
    const fullDisplayName = `${christianName}${displayName}`.trim();
    const title = (user as any).selected_title || (user as any).current_title || 'NGƯỜI TÌM HIỂU';

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute right-0 top-full z-50 mt-2.5 w-76 select-none space-y-3.5 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)]/98 p-4 shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150 sm:w-80"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-card)] pb-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--accent-gold)]/45 bg-[var(--nav-pill-active)] font-serif text-lg font-bold text-[var(--accent-gold-text)]">
            {user.avatar ? (
              <Image src={user.avatar} alt="Avatar" fill className="object-cover" sizes="44px" />
            ) : user.christianName ? (
              user.christianName[0]
            ) : (
              'V'
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="truncate font-display text-sm font-semibold text-[var(--text-main)]">
              {fullDisplayName}
            </h4>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="rounded-md border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--accent-gold-text)]">
                {locale === 'en'
                  ? `LVL ${levelInfo.level}`
                  : locale === 'la'
                    ? `GRADUS ${levelInfo.level}`
                    : `CẤP ${levelInfo.level}`}
              </span>
              <span className="truncate text-[11px] text-[var(--text-muted)]">{title}</span>
            </div>
            {(user.parish || user.diocese) && (
              <p className="mt-0.5 truncate font-serif text-[10px] italic text-[var(--text-muted)]">
                {user.parish ? `${user.parish}, ` : ''}
                {user.diocese || ''}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-surface)]/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-[var(--text-main)]">
              <Flame className="h-3.5 w-3.5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
              <span>Chuỗi chuyên cần</span>
            </span>
            <span className="font-mono font-bold text-[var(--accent-gold-text)]">
              {streakCount} {locale === 'en' ? 'Days' : locale === 'la' ? 'Dies' : 'Ngày liên tục'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
              <span>{levelInfo.currentExp} Manna</span>
              <span>
                {levelInfo.nextLevelExp} Manna (Cấp {levelInfo.level + 1})
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-card)]">
              <div
                className="h-full rounded-full bg-[var(--accent-gold)] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(5, levelInfo.progressPercent))}%` }}
              />
            </div>
          </div>
        </div>

        {isAdmin && (
          <div className="space-y-2 rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)]/75 p-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold-text)]">
                <Shield className="h-3.5 w-3.5" />
                <span>Trung Tâm Quản Trị</span>
              </span>
              {pendingCount > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  {pendingCount} chờ duyệt
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <Link
                href="/admin"
                prefetch={false}
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center justify-center gap-1 rounded-lg bg-[var(--cta-primary-bg)] px-2 py-1.5 text-xs font-medium text-[var(--cta-primary-fg)] transition-opacity hover:opacity-90"
              >
                <span>Bảng Quản Trị</span>
                <ChevronRight className="h-3 w-3" />
              </Link>
              <Link
                href="/soan-bai"
                prefetch={false}
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] px-2 py-1.5 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]"
              >
                <PenTool className="h-3 w-3 text-[var(--accent-gold)]" />
                <span>Soạn Bài</span>
              </Link>
            </div>
          </div>
        )}

        <div className="space-y-0.5 pt-1">
          <Link
            href="/ho-so"
            prefetch={false}
            onClick={() => setIsUserMenuOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--nav-pill-active)]"
          >
            <User className="h-4 w-4 text-[var(--accent-gold)]" />
            <span>{t('nav.profile')}</span>
          </Link>

          <Link
            href="/khoa-hoc"
            prefetch={false}
            onClick={() => setIsUserMenuOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--nav-pill-active)]"
          >
            <GraduationCap className="h-4 w-4 text-[var(--accent-gold)]" />
            <span>Khóa Học Của Tôi</span>
          </Link>

          <Link
            href="/cai-dat"
            prefetch={false}
            onClick={() => setIsUserMenuOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--nav-pill-active)]"
          >
            <Settings className="h-4 w-4 text-[var(--accent-gold)]" />
            <span>{t('nav.settings')}</span>
          </Link>
        </div>

        <div className="border-t border-[var(--border-card)] pt-2">
          <button
            type="button"
            onClick={() => {
              setIsUserMenuOpen(false);
              logout();
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <header
      className={`notranslate fixed left-0 right-0 top-0 z-40 transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* ── AIRY 1-TIER EDITORIAL HEADER (FANTASY KINGDOM STYLE) ── */}
      <div
        className={`w-full border-b pt-[env(safe-area-inset-top)] transition-all duration-300 ${
          isScrolled
            ? 'border-[var(--border-card)] bg-[var(--header-bg)] shadow-[0_6px_28px_-16px_rgba(35,31,27,0.18)] backdrop-blur-xl'
            : 'border-[var(--border-card)]/55 bg-[var(--bg-main)]/75 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:h-[72px] sm:px-6 lg:px-8 xl:px-10">
          {/* LEFT: Brand Logo + Subtle Hairline Divider */}
          <div className="flex shrink-0 items-center gap-4">
            <Link
              href="/"
              className="flex items-center transition-transform duration-200 hover:scale-[1.03]"
              aria-label="VERIDU — Trang chủ"
            >
              <div className="relative flex h-9 w-28 items-center sm:h-10 sm:w-32 xl:w-36">
                <Image
                  src={logoSrc}
                  alt="VERIDU Logo"
                  width={156}
                  height={40}
                  priority
                  unoptimized
                  className="max-h-9 w-auto object-contain sm:max-h-10"
                />
              </div>
            </Link>
            <span
              className="hidden h-5 w-px bg-[var(--border-card)] xl:block"
              aria-hidden="true"
            />
          </div>

          {/* CENTER: Single-Row Airy Editorial Navigation with Blush-Sand Active Pill */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center justify-center gap-0.5 xl:flex 2xl:gap-1"
          >
            <Link
              href="/"
              prefetch={false}
              className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1.5 font-display text-[14.5px] font-medium tracking-[0.01em] transition-colors 2xl:px-3.5 2xl:text-[15.5px] ${
                isHomeActive
                  ? 'bg-[var(--nav-pill-active)] text-[var(--text-main)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--nav-pill-active)]/55 hover:text-[var(--text-main)]'
              }`}
            >
              {isEn ? 'Home' : 'Trang Chủ'}
            </Link>

            {allNavGroups.map((group) => {
              const isGroupActive = group.matchPrefixes.some(
                (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)
              );
              const isOpen = openDropdown === group.id;

              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => handleMouseEnter(group.id)}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                    className={`flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 font-display text-[14.5px] font-medium tracking-[0.01em] transition-colors 2xl:px-3.5 2xl:text-[15.5px] ${
                      isOpen || isGroupActive
                        ? 'bg-[var(--nav-pill-active)] text-[var(--text-main)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--nav-pill-active)]/55 hover:text-[var(--text-main)]'
                    }`}
                  >
                    <span>{group.title}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-180 text-[var(--accent-gold)]'
                          : 'text-[var(--text-muted)]/70'
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      className={`absolute top-full z-50 mt-2.5 w-48 space-y-0.5 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)]/98 p-2 shadow-xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150 ${
                        group.id === 'contact' || group.id === 'apps' ? 'right-0' : 'left-0'
                      }`}
                    >
                      {group.items.map((item) => {
                        const isItemActive =
                          pathname === item.href ||
                          (item.href !== '/khoa-hoc' &&
                            !item.href.includes('?') &&
                            pathname?.startsWith(item.href));
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            rel={
                              item.href.includes('?') || item.href.startsWith('/ho-so')
                                ? 'nofollow'
                                : undefined
                            }
                            prefetch={false}
                            onClick={() => setOpenDropdown(null)}
                            className={`block w-full rounded-xl px-3.5 py-2 text-left font-display text-[14.5px] font-medium transition-colors ${
                              isItemActive
                                ? 'bg-[var(--nav-pill-active)] font-semibold text-[var(--text-main)]'
                                : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-main)]'
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* RIGHT: Search, Theme, Language, Account / Outlined Pill CTA */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/search"
              prefetch={false}
              aria-label="Tìm kiếm"
              title="Tìm kiếm"
              className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--nav-pill-active)]/70 hover:text-[var(--text-main)] lg:h-9 lg:w-9"
            >
              <Search className="h-[18px] w-[18px] lg:h-4 lg:w-4" />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Chuyển đổi giao diện Sáng / Tối"
              title={
                isDarkMode
                  ? 'Chế độ Tối (Nhấn để chuyển sang Sáng)'
                  : 'Chế độ Sáng (Nhấn để chuyển sang Tối)'
              }
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--nav-pill-active)]/70 hover:text-[var(--accent-gold)] lg:h-9 lg:w-9"
            >
              {isDarkMode ? (
                <Sun className="h-[18px] w-[18px] text-[var(--accent-gold)] lg:h-4 lg:w-4" />
              ) : (
                <Moon className="h-[18px] w-[18px] lg:h-4 lg:w-4" />
              )}
            </button>

            <div className="hidden sm:block">
              <LanguageSwitcher compact />
            </div>

            {user ? (
              <div className="relative hidden xl:block" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="group flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-surface)]/80 py-1 pl-1 pr-2.5 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/60"
                  title={`${user.christianName || ''} ${user.displayName || ''}`}
                >
                  <div className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-[var(--accent-gold)]/45 bg-[var(--nav-pill-active)] font-serif text-[10px] font-bold text-[var(--accent-gold-text)]">
                    {user.avatar ? (
                      <Image src={user.avatar} alt="Avatar" fill className="object-cover" sizes="24px" />
                    ) : user.christianName ? (
                      user.christianName[0]
                    ) : (
                      'V'
                    )}
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase text-[var(--accent-gold-text)]">
                    C.{levelInfo.level}
                  </span>
                  <ChevronDown
                    className={`h-3 w-3 text-[var(--text-muted)] transition-transform duration-200 ${
                      isUserMenuOpen ? 'rotate-180 text-[var(--accent-gold)]' : ''
                    }`}
                  />
                </button>
                {renderUserMenuDropdown()}
              </div>
            ) : (
              <Link
                href="/dang-nhap"
                prefetch={false}
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--text-main)]/35 px-4 py-1.5 font-display text-[14px] font-medium text-[var(--text-main)] transition-all duration-200 hover:border-[var(--accent-gold)] hover:bg-[var(--nav-pill-active)]/65 xl:inline-flex"
              >
                <span>{isEn ? 'Sign In' : 'Đăng Nhập'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              </Link>
            )}

            {/* Mobile & Tablet Menu Trigger (44x44 touch target, < 1280px) */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Mở menu danh mục"
              aria-expanded={isMobileMenuOpen}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-surface)]/80 text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)] xl:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5 text-[var(--accent-gold)]" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── ADAPTIVE MOBILE & TABLET DRAWER (< 1280px) ── */}
      {isMobileMenuOpen && (
        <div className="max-h-[85dvh] space-y-4 overflow-y-auto border-t border-[var(--border-card)] bg-[var(--bg-main)]/98 p-4 text-[var(--text-main)] shadow-2xl backdrop-blur-2xl animate-in slide-in-from-top-3 duration-200 sm:p-5 xl:hidden">
          {user && (
            <div className="flex items-center justify-between rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)]/65 p-3">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[var(--accent-gold)]/45 bg-[var(--bg-card)] font-serif text-sm font-bold text-[var(--accent-gold-text)]">
                  {user.avatar ? (
                    <Image src={user.avatar} alt="Avatar" fill className="object-cover" sizes="40px" />
                  ) : user.christianName ? (
                    user.christianName[0]
                  ) : (
                    'V'
                  )}
                </div>
                <div>
                  <div className="font-display text-sm font-semibold text-[var(--text-main)]">
                    {user.christianName ? `${user.christianName} ` : ''}
                    {user.displayName}
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[11px] text-[var(--accent-gold-text)]">
                    <span>
                      CẤP {levelInfo.level} · {levelInfo.currentExp} Manna ·
                    </span>
                    <Flame className="inline h-3 w-3 shrink-0 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
                    <span>{user.streak || 1} ngày</span>
                  </div>
                </div>
              </div>

              {isAdmin && (
                <Link
                  href="/admin"
                  prefetch={false}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-full bg-[var(--cta-primary-bg)] px-3 py-1.5 text-xs font-medium text-[var(--cta-primary-fg)]"
                >
                  Admin
                </Link>
              )}
            </div>
          )}

          {/* Language Bar */}
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-card)] bg-[var(--bg-surface)] px-3.5 py-2.5 sm:hidden">
            <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {isEn ? 'Language' : 'Ngôn ngữ'}
            </span>
            <LanguageSwitcher compact />
          </div>

          {/* Direct Home Link */}
          <Link
            href="/"
            prefetch={false}
            onClick={() => setIsMobileMenuOpen(false)}
            className={`flex min-h-[44px] items-center rounded-xl px-3.5 font-display text-[15px] font-medium transition-colors ${
              isHomeActive
                ? 'bg-[var(--nav-pill-active)] text-[var(--text-main)]'
                : 'text-[var(--text-main)] hover:bg-[var(--bg-surface)]'
            }`}
          >
            {isEn ? 'Home' : 'Trang Chủ'}
          </Link>

          {/* Accordions with >= 44px touch target */}
          {allNavGroups.map((group) => {
            const isExpanded = mobileExpandedGroup === group.id;

            return (
              <div
                key={group.id}
                className="space-y-1.5 border-b border-[var(--border-card)]/70 pb-2"
              >
                <button
                  type="button"
                  onClick={() => setMobileExpandedGroup(isExpanded ? null : group.id)}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-left font-display text-[15px] font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--bg-surface)]"
                >
                  <span>{group.title}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--accent-gold)] transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="grid grid-cols-2 gap-1.5 px-1 pb-1">
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        rel={
                          item.href.includes('?') || item.href.startsWith('/ho-so')
                            ? 'nofollow'
                            : undefined
                        }
                        prefetch={false}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-card)]/70 bg-[var(--bg-surface)] px-3 text-center font-display text-[14px] font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/60 hover:bg-[var(--nav-pill-active)]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-1">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  logout();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-rose-500/30 font-display text-[14px] font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('nav.logout')}</span>
              </button>
            ) : (
              <Link
                href="/dang-nhap"
                prefetch={false}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-3 font-display text-[14.5px] font-medium text-[var(--cta-primary-fg)] shadow-md transition-opacity hover:opacity-90"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{isEn ? 'Sign In' : 'Đăng Nhập'}</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
