import React from 'react';
import { VeriduCloudWaveDivider } from '@/components/icons/VeriduArchOrnaments';
import EditorialBreadcrumb, {
  type BreadcrumbItem,
} from '@/components/editorial/EditorialBreadcrumb';

export interface HeroStatItem {
  icon?: React.ReactNode;
  value?: string | number;
  label: string;
}

interface EditorialPageHeroProps {
  variant?: 'editorial' | 'sanctuary' | 'compact';
  eyebrow?: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  align?: 'center' | 'left';
  artworkUrl?: string;
  artworkAlt?: string;
  breadcrumb?: BreadcrumbItem[];
  stats?: HeroStatItem[];
  actions?: React.ReactNode;
  showWave?: boolean;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Shared Brand 2.0 (Civitas Veritatis) hero template for all archive & landing pages.
 * Variants:
 * - 'sanctuary': Full atmospheric painterly banner + soft wave divider (default for core archives).
 * - 'editorial': Airy centered alabaster / obsidian typographic hero with warm radial halo.
 * - 'compact': Minimal single-band header for dense utility/map/timeline views.
 */
export default function EditorialPageHero({
  variant = 'editorial',
  eyebrow,
  title,
  accentWord,
  subtitle,
  align,
  artworkUrl,
  artworkAlt = '',
  breadcrumb,
  stats,
  actions,
  showWave,
  children,
  className = '',
}: EditorialPageHeroProps) {
  const isCompact = variant === 'compact';
  const resolvedAlign = align ?? (artworkUrl ? 'left' : 'center');
  const isCenter = resolvedAlign === 'center';
  const resolvedShowWave = showWave ?? variant === 'sanctuary';

  if (isCompact) {
    return (
      <section
        className={`relative w-full overflow-hidden border-b border-[var(--border-card)] bg-gradient-to-b from-[var(--bg-surface)] to-[var(--bg-main)] pt-24 pb-6 sm:pt-28 ${className}`}
      >
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          {breadcrumb && breadcrumb.length > 0 && (
            <EditorialBreadcrumb items={breadcrumb} />
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              {eyebrow && (
                <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-gold-text)]">
                  {eyebrow}
                </span>
              )}
              <h1
                className="font-display font-medium leading-[1.15] tracking-tight text-[var(--text-main)]"
                style={{ fontSize: 'clamp(1.75rem, 1.3rem + 1.5vw, 2.6rem)' }}
              >
                {title}{' '}
                {accentWord && (
                  <em className="font-normal italic text-[var(--accent-gold)]">
                    {accentWord}
                  </em>
                )}
              </h1>
              {subtitle && (
                <p className="max-w-2xl font-serif text-sm italic text-[var(--text-muted)]">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {actions}
              </div>
            )}
          </div>
          {children}
        </div>
      </section>
    );
  }

  return (
    <section
      className={`relative w-full overflow-hidden bg-gradient-to-b from-[var(--bg-surface)] via-[var(--bg-main)] to-[var(--bg-main)] pt-24 sm:pt-28 lg:pt-32 ${
        resolvedShowWave
          ? 'pb-2'
          : 'border-b border-[var(--border-card)]/70 pb-12 sm:pb-16'
      } ${className}`}
    >
      {/* Painterly background artwork (right-weighted for left typography) */}
      {artworkUrl ? (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden={artworkAlt ? undefined : true}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artworkUrl}
            alt={artworkAlt}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full select-none object-cover object-right opacity-35 transition-opacity duration-300 sm:opacity-75 dark:opacity-25 sm:dark:opacity-35"
          />
          {/* Horizontal gradient melt for crisp WCAG AA legibility */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[var(--bg-main)] via-[var(--bg-main)]/85 to-[var(--bg-main)]/15 dark:from-[var(--bg-main)] dark:via-[var(--bg-main)]/90 dark:to-[var(--bg-main)]/45"
            aria-hidden="true"
          />
          {/* Soft top & bottom melt into header and wave divider */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-[var(--bg-main)]/65 via-transparent to-[var(--bg-main)]"
            aria-hidden="true"
          />
        </div>
      ) : (
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[720px] -translate-x-1/2 rounded-full opacity-55 dark:opacity-35"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at center, rgba(181, 142, 78, 0.16), transparent 68%)',
          }}
          aria-hidden="true"
        />
      )}

      <div
        className={`relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          isCenter ? 'text-center' : 'text-left'
        }`}
      >
        {breadcrumb && breadcrumb.length > 0 && (
          <EditorialBreadcrumb
            items={breadcrumb}
            className={`mb-5 ${isCenter ? 'justify-center' : 'justify-start'}`}
          />
        )}

        <div className={isCenter ? 'mx-auto max-w-3xl' : 'max-w-2xl'}>
          {eyebrow && (
            <div
              className={`mb-3.5 flex items-center gap-3 ${
                isCenter ? 'justify-center' : 'justify-start'
              }`}
            >
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-gold-text)]">
                {eyebrow}
              </span>
              <span
                className="h-px w-10 bg-[var(--accent-gold)]/55"
                aria-hidden="true"
              />
            </div>
          )}

          <h1
            className="font-display font-medium leading-[1.1] tracking-tight text-[var(--text-main)]"
            style={{ fontSize: 'clamp(2rem, 1.35rem + 2.2vw, 3.6rem)' }}
          >
            {title}{' '}
            {accentWord && (
              <em className="font-normal italic text-[var(--accent-gold)]">
                {accentWord}
              </em>
            )}
          </h1>

          {subtitle && (
            <p
              className={`mt-4 font-serif text-sm italic leading-relaxed text-[var(--text-muted)] sm:text-base lg:text-lg ${
                isCenter ? 'mx-auto max-w-2xl' : 'max-w-xl'
              }`}
            >
              {subtitle}
            </p>
          )}

          {stats && stats.length > 0 && (
            <div
              className={`mt-6 flex flex-wrap items-center gap-2.5 ${
                isCenter ? 'justify-center' : 'justify-start'
              }`}
            >
              {stats.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-3.5 py-1.5 text-xs font-serif text-[var(--text-muted)] backdrop-blur-sm shadow-xs"
                >
                  {stat.icon && (
                    <span className="flex shrink-0 items-center text-[var(--accent-gold)]">
                      {stat.icon}
                    </span>
                  )}
                  <span>
                    {stat.value !== undefined && (
                      <strong className="mr-1 font-mono font-semibold text-[var(--text-main)]">
                        {stat.value}
                      </strong>
                    )}
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {actions && (
            <div
              className={`mt-7 flex flex-wrap items-center gap-3 ${
                isCenter ? 'justify-center' : 'justify-start'
              }`}
            >
              {actions}
            </div>
          )}
        </div>

        {children && <div className="mt-8">{children}</div>}
      </div>

      {resolvedShowWave && (
        <VeriduCloudWaveDivider className="mt-10 sm:mt-14" showCrest={false} />
      )}
    </section>
  );
}
