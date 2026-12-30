'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MapPin, Send, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  VeriduCrossIcon,
  VeriduScriptureIcon,
  VeriduScrollIcon,
} from '@/components/icons/VeriduIcons';
import { useTranslation } from '@/context/LanguageContext';

export default function Footer() {
  const pathname = usePathname();
  const { t, locale } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setIsDarkMode(isDark);
    };

    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setStatus('error');
      setMessage('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const savedListRaw = localStorage.getItem('veridu_newsletter_emails');
      const savedList: string[] = savedListRaw ? JSON.parse(savedListRaw) : [];
      if (savedList.includes(cleanedEmail)) {
        setStatus('error');
        setMessage('Email này đã được đăng ký nhận bản tin trước đó.');
        return;
      }

      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanedEmail }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        if (res.status === 409 || data?.code === '23505') {
          setStatus('error');
          setMessage('Email này đã được đăng ký nhận bản tin trước đó.');
        } else {
          setStatus('error');
          setMessage(data?.error || 'Có lỗi xảy ra. Vui lòng thử lại sau.');
        }
      } else {
        try {
          localStorage.setItem(
            'veridu_newsletter_emails',
            JSON.stringify([...savedList, cleanedEmail])
          );
        } catch (_) {}
        setStatus('success');
        setMessage('Đăng ký nhận bản tin Lời Chúa thành công!');
        setEmail('');
      }
    } catch {
      setStatus('error');
      setMessage('Không thể kết nối đến máy chủ.');
    }
  };

  const logoSrc = isDarkMode ? '/images/veridu_logo_light.png' : '/images/veridu_logo_dark.png';

  if (
    pathname?.startsWith('/thu-vien/doc/') ||
    pathname === '/soan-bai' ||
    pathname?.startsWith('/soan-bai/')
  ) {
    return null;
  }

  return (
    <footer className="notranslate relative mt-auto w-full overflow-hidden border-t border-[var(--border-card)] bg-[var(--bg-surface)] transition-colors duration-300">
      {/* Delicate Antique Gold Top Hairline */}
      <div
        className="absolute left-1/2 top-0 h-px w-4/5 -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--accent-gold)] to-transparent opacity-65"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 lg:px-12">
        {/* 4-COLUMN EDITORIAL FOOTER GRID */}
        <div className="mb-14 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* CỘT 1: NHẬN DIỆN & SỨ MẠNG (4 cols) */}
          <div className="space-y-5 lg:col-span-4">
            <Link href="/" prefetch={false} className="inline-block transition-transform hover:scale-[1.02]">
              <div className="relative flex h-10 w-40 items-center">
                <Image
                  src={logoSrc}
                  alt="VERIDU Logo"
                  width={168}
                  height={44}
                  unoptimized
                  className="max-h-10 w-auto object-contain"
                />
              </div>
            </Link>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-3.5 py-1 font-cinzel text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                <VeriduCrossIcon className="h-3 w-3 text-[var(--accent-gold)]" />
                <span>VIA · VERITAS · VITA</span>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[var(--text-muted)] sm:text-[13px]">
                {t('footer.about_desc')}
              </p>
            </div>

            <div className="space-y-2 pt-1 text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>{t('footer.communion_note')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>lienhe@cruxveritatis.org</span>
              </div>
            </div>
          </div>

          {/* CỘT 2: THÁNH KINH & KHÔNG GIAN (3 cols) */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="flex items-center gap-2 border-b border-[var(--border-card)] pb-3 font-cormorant text-base font-semibold uppercase tracking-[0.16em] text-[var(--text-main)]">
              <VeriduScriptureIcon className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>{t('footer.col_bible_title')}</span>
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li>
                <Link
                  href="/kinh-thanh"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Online Holy Bible'
                      : locale === 'la'
                        ? 'Biblia Sacra Online'
                        : 'Đọc Kinh Thánh Trực Tuyến'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/ban-do"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Holy Land 3D Map'
                      : locale === 'la'
                        ? 'Terra Sancta 3D'
                        : 'Bản Đồ 3D Thánh Địa'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/lich-su"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Salvation History Timeline'
                      : locale === 'la'
                        ? 'Historia Salutis'
                        : 'Dòng Thời Gian Lịch Sử Thánh'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/nhan-vat"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Biblical Figures Lexicon'
                      : locale === 'la'
                        ? 'Personae Biblicae'
                        : 'Tra Cứu Nhân Vật Thánh Kinh'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/khoa-hoc"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Catholic Learning Courses'
                      : locale === 'la'
                        ? 'Cursus Catholici'
                        : 'Khóa Học Công Giáo'}
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* CỘT 3: THƯ VIỆN & GIÁO LÝ (2 cols) */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="flex items-center gap-2 border-b border-[var(--border-card)] pb-3 font-cormorant text-base font-semibold uppercase tracking-[0.16em] text-[var(--text-main)]">
              <VeriduScrollIcon className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>{t('footer.col_theology_title')}</span>
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li>
                <Link
                  href="/thu-vien"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Article Library'
                      : locale === 'la'
                        ? 'Bibliotheca'
                        : 'Thư Viện Bài Viết'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/giao-ly"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Catechism of the Church'
                      : locale === 'la'
                        ? 'Catechismus Ecclesiae'
                        : 'Giáo Lý Hội Thánh'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/thanh-nhac"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Sacred Music'
                      : locale === 'la'
                        ? 'Musica Sacra'
                        : 'Thánh Nhạc & Đáp Ca'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/thu-vien/sach"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Theological E-Books'
                      : locale === 'la'
                        ? 'Libri Theologici'
                        : 'Tủ Sách Thần Học'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/quiz"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Catechism Arena'
                      : locale === 'la'
                        ? 'Certamen Catecheticum'
                        : 'Đấu Trường Giáo Lý'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/dong-gop"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>
                    {locale === 'en'
                      ? 'Contribute Treatise'
                      : locale === 'la'
                        ? 'Collatio'
                        : 'Đóng Góp Bài Viết'}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/ung-dung"
                  prefetch={false}
                  className="group flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-text)]"
                >
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-gold)]/70 transition-transform group-hover:scale-150" />
                  <span>VERIDU Windows</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* CỘT 4: BẢN TIN PHỤNG VỤ & KẾT NỐI (3 cols) */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="flex items-center gap-2 border-b border-[var(--border-card)] pb-3 font-cormorant text-base font-semibold uppercase tracking-[0.16em] text-[var(--text-main)]">
              <Mail className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>
                {locale === 'en'
                  ? 'Liturgical Newsletter'
                  : locale === 'la'
                    ? 'Epistula Liturgica'
                    : 'Bản Tin Phụng Vụ'}
              </span>
            </h3>

            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              {locale === 'en'
                ? 'Subscribe to receive Scripture meditations, theological exegesis, and academic treatises.'
                : locale === 'la'
                  ? 'Subscribere ad accipiendas meditationes Verbi Dei et tractatus theologicos.'
                  : 'Đăng ký để nhận suy niệm Lời Chúa, phân tích tín lý và các bài nghiên cứu mới qua email.'}
            </p>

            <form onSubmit={handleSubscribe} className="relative">
              <input
                type="email"
                placeholder={
                  locale === 'en'
                    ? 'Enter your email...'
                    : locale === 'la'
                      ? 'Scribe electronicum tuum...'
                      : 'Nhập email của bạn...'
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === 'loading'}
                className="w-full rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] py-3 pl-5 pr-12 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] transition-all focus:border-[var(--accent-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-[var(--cta-primary-bg)] p-2 text-[var(--cta-primary-fg)] transition-opacity hover:opacity-90 disabled:opacity-50"
                title={
                  locale === 'en' ? 'Subscribe' : locale === 'la' ? 'Subscribere' : 'Đăng Ký'
                }
                aria-label="Subscribe to newsletter"
              >
                {status === 'loading' ? (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
              </button>
            </form>

            {message && (
              <div
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium ${
                  status === 'success'
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                }`}
              >
                {status === 'success' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{message}</span>
              </div>
            )}

            <div className="pt-2">
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {locale === 'en'
                  ? 'Catholic Media & Channels'
                  : locale === 'la'
                    ? 'Media Catholica'
                    : 'Kênh Truyền Thông'}
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://facebook.com/veridu.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Trang Facebook Fanpage VERIDU"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold-text)]"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
                  </svg>
                </a>
                <a
                  href="https://www.youtube.com/@veridu.net-gmail"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kênh YouTube VERIDU (@veridu.net-gmail)"
                  title="Kênh YouTube VERIDU (@veridu.net-gmail)"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold-text)]"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55a3.015 3.015 0 0 0-2.122 2.136C0 8.07 0 12 0 12s0 3.93.501 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.55 9.377.55 9.377.55s7.505 0 9.377-.55a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
                <a
                  href="/feed.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kênh RSS Feed Bài Viết VERIDU"
                  title="Đăng ký RSS Feed"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold-text)]"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6.503 20.752c0 1.794-1.456 3.248-3.251 3.248-1.796 0-3.252-1.454-3.252-3.248 0-1.794 1.456-3.248 3.252-3.248 1.795.001 3.251 1.454 3.251 3.248zm-6.503-12.572v4.811c6.05.062 10.96 4.966 11.022 11.009h4.817c-.062-8.71-7.118-15.758-15.839-15.82zm0-8.18v4.814c10.563.061 19.139 8.631 19.2 19.186h4.797c-.061-13.213-10.786-23.939-23.997-24z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* LITURGICAL SCRIPTURE CENTERPIECE */}
        <div className="space-y-1.5 border-t border-[var(--border-card)] py-7 text-center">
          {locale === 'en' ? (
            <>
              <p className="font-serif text-sm italic text-[var(--accent-gold-text)] sm:text-[15px]">
                &ldquo;Your word is a lamp to my feet and a light to my path.&rdquo;
              </p>
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                — Psalm 119:105 —
              </span>
            </>
          ) : locale === 'la' ? (
            <>
              <p className="font-serif text-sm italic text-[var(--accent-gold-text)] sm:text-[15px]">
                &ldquo;Lucerna pedibus meis verbum tuum, et lumen semitis meis.&rdquo;
              </p>
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                — Psalmus 119:105 —
              </span>
            </>
          ) : (
            <>
              <p className="font-serif text-sm italic text-[var(--accent-gold-text)] sm:text-[15px]">
                &ldquo;Lời Chúa là ngọn đèn soi cho con bước, là ánh sáng chỉ đường con đi.&rdquo;
              </p>
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                — Thánh Vịnh 119, 105 —
              </span>
            </>
          )}
        </div>

        {/* BOTTOM BAR */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--border-card)] pt-6 text-xs text-[var(--text-muted)] md:flex-row">
          <p className="text-center md:text-left">
            &copy;{' '}
            <span suppressHydrationWarning>
              {new Date(Date.now() + 7 * 3600_000).getUTCFullYear()}
            </span>{' '}
            <strong className="font-semibold text-[var(--text-main)]">CRUX VERITATIS</strong> ·{' '}
            {locale === 'en'
              ? 'In Communion & Service of the Universal Church.'
              : locale === 'la'
                ? 'In Communione cum Ecclesia Universali.'
                : 'Hiệp Thông & Phụng Sự Giáo Hội.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-medium">
            <Link
              href="/dong-gop"
              prefetch={false}
              className="transition-colors hover:text-[var(--accent-gold-text)]"
            >
              {locale === 'en' ? 'Contributors' : locale === 'la' ? 'Auctores' : 'Cộng Tác Tác Giả'}
            </Link>
            <Link
              href="/dieu-khoan-tac-gia"
              prefetch={false}
              className="transition-colors hover:text-[var(--accent-gold-text)]"
            >
              {t('footer.author_terms')}
            </Link>
            <Link
              href="/dieu-khoan-su-dung"
              prefetch={false}
              className="transition-colors hover:text-[var(--accent-gold-text)]"
            >
              {t('footer.terms')}
            </Link>
            <Link
              href="/chinh-sach-bao-mat"
              prefetch={false}
              className="transition-colors hover:text-[var(--accent-gold-text)]"
            >
              {t('footer.privacy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
