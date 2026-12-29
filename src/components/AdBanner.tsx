'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { VeriduCrossIcon } from '@/components/icons/VeriduIcons';

interface AdBannerProps {
  slotId?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  responsive?: boolean;
  className?: string;
  customTitle?: string;
  customSubtitle?: string;
  customLink?: string;
  hideHeader?: boolean;
}

const NUMERIC_SLOT_RE = /^\d{8,15}$/;

function resolveRealAdSlotId(rawSlotId?: string): string | null {
  if (!rawSlotId) return null;
  const trimmed = rawSlotId.trim();
  if (trimmed === '1234567890') return null;
  if (NUMERIC_SLOT_RE.test(trimmed)) return trimmed;

  const lower = trimmed.toLowerCase();
  let mapped: string | undefined;
  if (lower.includes('infeed')) {
    mapped = process.env.NEXT_PUBLIC_ADSENSE_SLOT_INFEED;
  } else if (lower.includes('sidebar')) {
    mapped = process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR;
  } else if (lower.includes('download')) {
    mapped = process.env.NEXT_PUBLIC_ADSENSE_SLOT_DOWNLOAD;
  }

  const candidate = mapped?.trim() || '';
  if (candidate && candidate !== '1234567890' && NUMERIC_SLOT_RE.test(candidate)) {
    return candidate;
  }
  return null;
}

export default function AdBanner({
  slotId = '',
  format = 'auto',
  responsive = true,
  className = '',
  customTitle,
  customSubtitle,
  customLink = '/thu-vien',
  hideHeader = false,
}: AdBannerProps) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-5209827375568934';
  const resolvedSlotId = resolveRealAdSlotId(slotId);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !resolvedSlotId) return;
    try {
      if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      }
    } catch {
      // Ignore adsbygoogle load error in local dev or ad-blocked browsers
    }
  }, [mounted, resolvedSlotId]);

  return (
    <div
      className={`w-full overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-4 sm:p-5 text-center shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] transition-colors ${className}`}
    >
      {!hideHeader && (
        <div className="mb-3 flex items-center justify-between border-b border-[var(--border-card)]/70 pb-2 text-[10px] font-sans tracking-[0.14em] uppercase text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5 font-semibold text-[var(--accent-gold-text)]">
            <VeriduCrossIcon className="h-3 w-3 text-[var(--accent-gold)]" />
            <span>Không Gian Mục Vụ &amp; Đồng Hành</span>
          </span>
          <span className="font-cinzel text-[9px] tracking-[0.2em] opacity-60">
            VERIDU
          </span>
        </div>
      )}

      {/* Only mount manual AdSense unit when a real numeric slot ID is configured (avoids HTTP 400).
          Google AdSense Auto Ads still operate globally via the <head> script & meta tag. */}
      <div className="relative flex min-h-[90px] flex-col items-center justify-center gap-3">
        {mounted && resolvedSlotId && (
          <ins
            className="adsbygoogle"
            style={{
              display: 'block',
              minWidth: '250px',
              minHeight: '90px',
              width: '100%',
            }}
            data-ad-client={clientId}
            data-ad-slot={resolvedSlotId}
            data-ad-format={format}
            data-full-width-responsive={responsive ? 'true' : 'false'}
          />
        )}

        <Link
          href={customLink}
          prefetch={false}
          className="group block w-full rounded-[18px] border border-[var(--accent-gold)]/25 bg-[var(--bg-surface)]/80 px-4 py-4 text-left transition-all duration-300 hover:border-[var(--accent-gold)]/60 hover:bg-[var(--nav-pill-active)]/55"
        >
          <div className="space-y-1.5">
            <h4 className="flex items-center justify-between gap-2 font-display text-base font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
              <span>{customTitle || 'Tủ Sách Điện Tử & Học Liệu VERIDU'}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent-gold)] opacity-75 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
            </h4>
            <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2">
              {customSubtitle ||
                'Khám phá hàng trăm đầu sách Thần học, Giáo luật và Slide giáo án PDF miễn phí phục vụ sứ vụ tông đồ.'}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
