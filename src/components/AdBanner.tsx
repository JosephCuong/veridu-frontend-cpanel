'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star, ExternalLink } from 'lucide-react';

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
  hideHeader = false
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
    <div className={`w-full overflow-hidden rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] p-4 shadow-md text-center transition-all ${className}`}>
      {/* Subtle Header Label without harsh "QUẢNG CÁO" text */}
      {!hideHeader && (
        <div className="flex items-center justify-between text-[10px] font-serif text-[var(--text-muted)] tracking-wide mb-2 border-b border-[var(--border-card)]/60 pb-1.5">
          <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-bold">
            <Star className="w-3 h-3 text-amber-500" />
            <span>Không Gian Mục Vụ &amp; Đồng Hành</span>
          </span>
          <span className="text-[9px] opacity-40 font-mono">VERIDU</span>
        </div>
      )}

      {/* Only mount manual AdSense unit when a real numeric slot ID is configured (avoids HTTP 400).
          Google AdSense Auto Ads still operate globally via the <head> script & meta tag. */}
      <div className="relative min-h-[90px] flex flex-col items-center justify-center gap-3">
        {mounted && resolvedSlotId && (
          <ins
            className="adsbygoogle"
            style={{ display: 'block', minWidth: '250px', minHeight: '90px', width: '100%' }}
            data-ad-client={clientId}
            data-ad-slot={resolvedSlotId}
            data-ad-format={format}
            data-full-width-responsive={responsive ? 'true' : 'false'}
          />
        )}

        {/* Elegant Pastoral VERIDU Banner */}
        <Link
          href={customLink}
          className="group block w-full py-4 px-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 hover:border-amber-500/50 transition-all text-left"
        >
          <div className="space-y-1">
            <h4 className="font-serif font-bold text-xs sm:text-sm text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors flex items-center justify-between">
              <span>{customTitle || 'Tủ Sách Điện Tử & Học Liệu VERIDU'}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </h4>
            <p className="text-[11px] text-[var(--text-muted)] font-serif leading-relaxed line-clamp-2">
              {customSubtitle || 'Khám phá hàng trăm đầu sách Thần học, Giáo luật và Slide giáo án PDF miễn phí phục vụ sứ vụ tông đồ.'}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
