'use client';

import React, { useState, useEffect } from 'react';
import { Link as LinkIcon, Share2, Check, BookOpen, Send } from 'lucide-react';
import QuoteCardModal from './QuoteCardModal';

export interface ShareButtonsProps {
  url: string;
  title: string;
  quote?: string;
  quoteSource?: string;
  category?: string;
  author?: string;
  imageUrl?: string;
  availableImages?: string[];
}

export default function ShareButtons({
  url,
  title,
  quote = '',
  quoteSource = '',
  category,
  author,
  imageUrl,
  availableImages = [],
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsSticky(window.scrollY > 180);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link', err);
    }
  };

  const buttonClass =
    'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-all duration-200 active:scale-95';

  return (
    <>
      {/* ── WIDE-DESKTOP FLOATING SHARE DOCK (>= 1560px only — guarantees 0px overlap with max-w-[1400px] reader) ── */}
      <aside
        aria-label="Chia sẻ bài viết phụng vụ"
        style={{ contain: 'layout paint' }}
        className={
          'fixed left-4 top-[max(140px,calc(50vh-180px))] z-40 hidden transition-opacity duration-200 ease-out min-[1560px]:flex ' +
          (isSticky
            ? 'visible pointer-events-auto opacity-100'
            : 'invisible pointer-events-none opacity-0')
        }
      >
        <div className="flex flex-col items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/95 p-2 shadow-[0_14px_38px_-18px_rgba(44,42,38,0.22)] backdrop-blur-xl">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--accent-gold)]"
            title="Cổng chia sẻ phụng vụ"
            aria-hidden="true"
          >
            <Share2 className="h-4 w-4" />
          </div>

          <button
            type="button"
            onClick={() => setIsQuoteModalOpen(true)}
            className={
              buttonClass +
              ' border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)] text-[var(--accent-gold-text)] hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)]'
            }
            title="Trích xuất Thẻ Lời Chúa & Châm Ngôn"
            aria-label="Tạo thẻ ảnh Lời Chúa"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <a
            href={'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={
              buttonClass +
              ' border-[var(--border-card)] bg-[var(--bg-main)] font-sans text-xs font-semibold text-blue-700 hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:text-blue-400'
            }
            aria-label="FB - Chia sẻ lên Facebook"
            title="Chia sẻ lên Facebook"
          >
            FB
          </a>

          <a
            href={'https://sp.zalo.me/plugins/share?url=' + encodedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={
              buttonClass +
              ' border-[var(--border-card)] bg-[var(--bg-main)] font-sans text-[11px] font-semibold text-sky-700 hover:border-sky-600 hover:bg-sky-600 hover:text-white dark:text-sky-400'
            }
            aria-label="Chia sẻ lên Zalo"
            title="Chia sẻ lên Zalo"
          >
            Zalo
          </a>

          <a
            href={'https://t.me/share/url?url=' + encodedUrl + '&text=' + encodedTitle}
            target="_blank"
            rel="noopener noreferrer"
            className={
              buttonClass +
              ' border-[var(--border-card)] bg-[var(--bg-main)] text-cyan-700 hover:border-cyan-600 hover:bg-cyan-600 hover:text-white dark:text-cyan-400'
            }
            aria-label="Chia sẻ lên Telegram"
            title="Chia sẻ lên Telegram"
          >
            <Send className="h-3.5 w-3.5" />
          </a>

          <a
            href={'https://twitter.com/intent/tweet?url=' + encodedUrl + '&text=' + encodedTitle}
            target="_blank"
            rel="noopener noreferrer"
            className={
              buttonClass +
              ' border-[var(--border-card)] bg-[var(--bg-main)] font-sans text-xs font-semibold text-[var(--text-main)] hover:border-[var(--text-main)] hover:bg-[var(--text-main)] hover:text-[var(--bg-main)]'
            }
            aria-label="Chia sẻ lên X (Twitter)"
            title="Chia sẻ lên X"
          >
            X
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className={
              buttonClass +
              ' ' +
              (copied
                ? 'border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : 'border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-main)] hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)]')
            }
            aria-label="Sao chép liên kết"
            title="Sao chép liên kết"
          >
            {copied ? <Check className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      <QuoteCardModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        initialQuote={quote}
        initialTitle={quoteSource}
        initialAuthor={author || 'Học Viện Thần Học VERIDU'}
        category={category || 'Thần Học & Thánh Kinh'}
        imageUrl={imageUrl}
        availableImages={availableImages}
      />
    </>
  );
}

/* ── INLINE ARTICLE SHARE CARD (All screens: Mobile iOS/Android, Tablet, Laptop, Desktop) ── */
export function ArticleInlineShare({
  url,
  title,
  quote = '',
  quoteSource = '',
  category,
  author,
  imageUrl,
  availableImages = [],
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link', err);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: quote || title,
          url,
        });
      } catch {
        // User cancelled native share
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <section
      aria-label="Chia sẻ bài viết"
      className="relative overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_10px_32px_-18px_rgba(44,42,38,0.14)] sm:p-6"
    >
      <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
            <Share2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-main)] sm:text-lg">
              Lan Tỏa Bài Khảo Luận
            </h3>
            <p className="font-serif text-xs italic text-[var(--text-muted)]">
              Đồng hành cùng VERIDU chia sẻ tri thức đức tin đến cộng đoàn
            </p>
          </div>
        </div>

        {/* Share Action Buttons (minimum 44px touch targets for iOS & Android) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 sm:pt-0">
          <button
            type="button"
            onClick={() => setIsQuoteModalOpen(true)}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)] px-4 font-sans text-xs font-medium text-[var(--accent-gold-text)] transition-colors hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)] active:scale-95"
            title="Trích xuất thẻ ảnh Lời Chúa & Châm Ngôn"
            aria-label="Tạo thẻ ảnh Lời Chúa"
          >
            <BookOpen className="h-4 w-4" />
            <span>Tạo Thẻ Ảnh</span>
          </button>

          <a
            href={'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] font-sans text-xs font-semibold text-blue-700 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white active:scale-95 dark:text-blue-400"
            title="Chia sẻ lên Facebook"
            aria-label="Chia sẻ lên Facebook"
          >
            FB
          </a>

          <a
            href={'https://sp.zalo.me/plugins/share?url=' + encodedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] font-sans text-[11px] font-semibold text-sky-700 transition-colors hover:border-sky-600 hover:bg-sky-600 hover:text-white active:scale-95 dark:text-sky-400"
            title="Chia sẻ lên Zalo"
            aria-label="Chia sẻ lên Zalo"
          >
            Zalo
          </a>

          <a
            href={'https://t.me/share/url?url=' + encodedUrl + '&text=' + encodedTitle}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] text-cyan-700 transition-colors hover:border-cyan-600 hover:bg-cyan-600 hover:text-white active:scale-95 dark:text-cyan-400"
            title="Chia sẻ lên Telegram"
            aria-label="Chia sẻ lên Telegram"
          >
            <Send className="h-4 w-4" />
          </a>

          <a
            href={'https://twitter.com/intent/tweet?url=' + encodedUrl + '&text=' + encodedTitle}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] font-sans text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--text-main)] hover:bg-[var(--text-main)] hover:text-[var(--bg-main)] active:scale-95"
            title="Chia sẻ lên X"
            aria-label="Chia sẻ lên X"
          >
            X
          </a>

          <button
            type="button"
            onClick={handleNativeShare}
            className={
              'flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 font-sans text-xs font-medium transition-colors active:scale-95 ' +
              (copied
                ? 'border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] hover:bg-[var(--cta-primary-hover)]')
            }
            title="Sao chép đường dẫn bài viết"
            aria-label="Sao chép liên kết"
          >
            {copied ? <Check className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
            <span>{copied ? 'Đã Sao Chép' : 'Sao Chép Link'}</span>
          </button>
        </div>
      </div>

      <QuoteCardModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        initialQuote={quote}
        initialTitle={quoteSource}
        initialAuthor={author || 'Học Viện Thần Học VERIDU'}
        category={category || 'Thần Học & Thánh Kinh'}
        imageUrl={imageUrl}
        availableImages={availableImages}
      />
    </section>
  );
}
