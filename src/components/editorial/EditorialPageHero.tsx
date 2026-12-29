import React from 'react';
import { VeriduCloudWaveDivider } from '@/components/icons/VeriduArchOrnaments';

interface EditorialPageHeroProps {
  eyebrow?: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  align?: 'center' | 'left';
  showWave?: boolean;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Shared airy alabaster / obsidian hero template prepared for Phase 2 landing pages.
 */
export default function EditorialPageHero({
  eyebrow,
  title,
  accentWord,
  subtitle,
  align = 'center',
  showWave = false,
  children,
  className = '',
}: EditorialPageHeroProps) {
  const isCenter = align === 'center';

  return (
    <section
      className={`relative w-full overflow-hidden border-b border-[var(--border-card)]/70 bg-gradient-to-b from-[var(--bg-surface)] via-[var(--bg-main)] to-[var(--bg-main)] pt-28 sm:pt-32 ${
        showWave ? 'pb-4' : 'pb-14 sm:pb-18'
      } ${className}`}
    >
      {/* Subtle architectural warm halo */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[680px] -translate-x-1/2 rounded-full opacity-55 dark:opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at center, rgba(181, 142, 78, 0.16), transparent 68%)',
        }}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 mx-auto max-w-6xl px-5 sm:px-8 ${
          isCenter ? 'text-center' : 'text-left'
        }`}
      >
        {eyebrow && (
          <div
            className={`mb-4 flex items-center gap-3 ${
              isCenter ? 'justify-center' : 'justify-start'
            }`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-gold-text)]">
              {eyebrow}
            </span>
            <span className="h-px w-10 bg-[var(--accent-gold)]/55" aria-hidden="true" />
          </div>
        )}

        <h1
          className="font-display font-medium leading-[1.1] tracking-tight text-[var(--text-main)]"
          style={{ fontSize: 'clamp(2.1rem, 1.4rem + 2.4vw, 3.85rem)' }}
        >
          {title}{' '}
          {accentWord && (
            <em className="font-normal italic text-[var(--accent-gold)]">{accentWord}</em>
          )}
        </h1>

        {subtitle && (
          <p
            className={`mt-4 font-serif text-sm italic leading-relaxed text-[var(--text-muted)] sm:text-base lg:text-lg ${
              isCenter ? 'mx-auto max-w-2xl' : 'max-w-2xl'
            }`}
          >
            {subtitle}
          </p>
        )}

        {children && <div className="mt-7">{children}</div>}
      </div>

      {showWave && <VeriduCloudWaveDivider className="mt-10" showCrest={false} />}
    </section>
  );
}
