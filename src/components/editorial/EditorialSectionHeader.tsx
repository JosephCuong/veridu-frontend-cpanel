import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { VeriduHairlineCrest } from '@/components/icons/VeriduArchOrnaments';

interface EditorialSectionHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  align?: 'center' | 'split';
  actionLabel?: string;
  actionHref?: string;
  crestVariant?: 'cross' | 'crown' | 'none';
  className?: string;
}

export default function EditorialSectionHeader({
  title,
  subtitle,
  eyebrow,
  align = 'center',
  actionLabel,
  actionHref,
  crestVariant = 'none',
  className = '',
}: EditorialSectionHeaderProps) {
  if (align === 'split') {
    return (
      <div className={`space-y-2 ${className}`}>
        {eyebrow && (
          <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-gold-text)]">
            {eyebrow}
          </span>
        )}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <h2
            className="font-cormorant font-semibold uppercase tracking-[0.18em] text-[var(--text-main)]"
            style={{ fontSize: 'clamp(1.35rem, 1.05rem + 1.1vw, 2rem)' }}
          >
            {title}
          </h2>
          <span
            className="hidden h-px flex-1 bg-gradient-to-r from-[var(--border-card)] via-[var(--accent-gold)]/35 to-[var(--border-card)] sm:block"
            aria-hidden="true"
          />
          {actionLabel && actionHref && (
            <Link
              href={actionHref}
              prefetch={false}
              className="group inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium tracking-wider text-[var(--text-main)] transition-colors hover:text-[var(--accent-gold-text)] sm:text-[13px]"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-gold)] transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          )}
        </div>
        {subtitle && (
          <p className="max-w-2xl font-serif text-sm italic text-[var(--text-muted)] sm:text-[15px]">
            {subtitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`mx-auto max-w-2xl space-y-3 text-center ${className}`}>
      {crestVariant !== 'none' && (
        <VeriduHairlineCrest variant={crestVariant} className="mb-2" />
      )}
      {eyebrow && (
        <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-gold-text)]">
          {eyebrow}
        </span>
      )}
      <h2
        className="font-cormorant font-semibold uppercase tracking-[0.22em] text-[var(--text-main)]"
        style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.4vw, 2.5rem)' }}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="font-serif text-sm italic leading-relaxed text-[var(--text-muted)] sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
