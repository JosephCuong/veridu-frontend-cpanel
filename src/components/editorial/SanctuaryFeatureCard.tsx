import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export interface SanctuaryCardItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  imageUrl: string;
  imageAlt: string;
}

export default function SanctuaryFeatureCard({
  item,
}: {
  item: SanctuaryCardItem;
}) {
  return (
    <Link
      href={item.href}
      prefetch={false}
      className="veridu-card-container group relative block overflow-hidden rounded-[22px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_8px_28px_-14px_rgba(35,31,27,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-gold)]/55 hover:shadow-[0_18px_40px_-18px_rgba(35,31,27,0.22)] dark:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.6)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface)]">
        <Image
          src={item.imageUrl}
          alt={item.imageAlt}
          fill
          unoptimized
          loading="lazy"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px"
        />
        {/* Luminous alabaster / obsidian bottom veil matching the painterly fade */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[var(--bg-card)] via-[var(--bg-card)]/85 to-transparent"
          aria-hidden="true"
        />
      </div>

      <div className="relative -mt-14 flex items-end justify-between gap-4 px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
        <div className="min-w-0 space-y-1">
          <h3 className="font-display text-lg font-medium leading-snug text-[var(--text-main)] transition-colors duration-200 group-hover:text-[var(--accent-gold-text)] sm:text-[21px]">
            {item.title}
          </h3>
          <p className="line-clamp-2 font-serif text-xs leading-relaxed text-[var(--text-muted)] sm:text-[13px]">
            {item.subtitle}
          </p>
        </div>

        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-main)]/85 text-[var(--text-main)] transition-all duration-300 group-hover:border-[var(--accent-gold)] group-hover:bg-[var(--cta-primary-bg)] group-hover:text-[var(--cta-primary-fg)]"
          aria-hidden="true"
        >
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
