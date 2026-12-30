'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, X } from 'lucide-react';
import Cookies from 'js-cookie';

export default function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const localConsent =
      typeof window !== 'undefined' ? localStorage.getItem('veridu_cookie_consent') : null;
    const cookieConsent = Cookies.get('veridu_cookie_consent');

    if (!localConsent && !cookieConsent) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    setIsVisible(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('veridu_cookie_consent', 'accepted');
    }
    Cookies.set('veridu_cookie_consent', 'accepted', {
      expires: 365,
      path: '/',
      sameSite: 'lax',
      secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
    });
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Thông báo Cookie & Bảo mật"
      className="pointer-events-auto fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] right-[max(1rem,env(safe-area-inset-right))] z-50 w-auto max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-300 sm:bottom-6 sm:left-6 sm:right-auto"
    >
      <div className="relative rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)]/96 p-3.5 text-[var(--text-main)] shadow-[0_18px_42px_-16px_rgba(35,31,27,0.28)] backdrop-blur-xl sm:p-4">
        <button
          type="button"
          onClick={handleAccept}
          className="absolute right-2.5 top-2.5 cursor-pointer rounded-full p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-main)]"
          title="Đóng thông báo"
          aria-label="Đóng thông báo"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold-text)]">
            <ShieldCheck className="h-4 w-4" />
          </div>

          <div className="space-y-1">
            <h4 className="font-display text-[15px] font-semibold leading-snug text-[var(--text-main)]">
              Bảo Mật &amp; Trải Nghiệm Học Tập
            </h4>
            <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
              VERIDU dùng cookie thiết yếu để duy trì phiên đăng nhập an toàn và ghi nhận tiến
              trình học tập của bạn.
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--border-card)]/80 pt-3">
          <Link
            href="/chinh-sach-bao-mat"
            prefetch={false}
            className="text-[11px] font-medium text-[var(--accent-gold-text)] underline underline-offset-2 transition-opacity hover:opacity-80"
          >
            Chính Sách Bảo Mật
          </Link>

          <button
            type="button"
            onClick={handleAccept}
            className="cursor-pointer whitespace-nowrap rounded-full bg-[var(--cta-primary-bg)] px-4 py-1.5 text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </aside>
  );
}
