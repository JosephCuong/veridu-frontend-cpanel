import React from 'react';
import { VeriduCrownIcon, VeriduCrossIcon } from '@/components/icons/VeriduIcons';

/**
 * Fine-line semicircular arch frame wrapping a canonical VERIDU Catholic icon
 * (inspired by classical cathedral arches & the 4 Realms showcase).
 */
export function VeriduArchMedallion({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative mx-auto flex h-[84px] w-[76px] items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 76 84"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full text-[var(--accent-gold)]"
        aria-hidden="true"
      >
        {/* Outer architectural arch */}
        <path
          d="M6 78V38C6 20.327 20.327 6 38 6C55.673 6 70 20.327 70 38V78"
          stroke="currentColor"
          strokeWidth={1.1}
          strokeOpacity={0.55}
        />
        {/* Inner delicate hairline arch */}
        <path
          d="M12 78V39C12 24.64 23.64 13 38 13C52.36 13 64 24.64 64 39V78"
          stroke="currentColor"
          strokeWidth={0.85}
          strokeOpacity={0.3}
        />
        {/* Ground baseline */}
        <path
          d="M3 78H73"
          stroke="currentColor"
          strokeWidth={1}
          strokeOpacity={0.45}
        />
        {/* Keystone dot */}
        <circle cx="38" cy="6" r="1.6" fill="currentColor" fillOpacity={0.75} />
      </svg>
      <div className="relative z-10 flex items-center justify-center pt-3 text-[var(--accent-gold)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
        {children}
      </div>
    </div>
  );
}

/**
 * Organic cloud-wave transition separating the Hero painting from the content canvas,
 * crowned at the apex with a subtle VERIDU emblem/crown flanked by tapering hairlines.
 */
export function VeriduCloudWaveDivider({
  className = '',
  showCrest = true,
}: {
  className?: string;
  showCrest?: boolean;
}) {
  return (
    <div className={`relative w-full overflow-hidden leading-none ${className}`}>
      <svg
        viewBox="0 0 1440 88"
        preserveAspectRatio="none"
        className="block h-12 w-full sm:h-16 lg:h-[84px]"
        aria-hidden="true"
      >
        <path
          d="M0,56 C180,86 340,74 520,38 C640,14 700,8 720,8 C740,8 800,14 920,38 C1100,74 1260,86 1440,56 L1440,88 L0,88 Z"
          fill="var(--bg-main)"
        />
        <path
          d="M0,56 C180,86 340,74 520,38 C640,14 700,8 720,8 C740,8 800,14 920,38 C1100,74 1260,86 1440,56"
          fill="none"
          stroke="var(--accent-gold)"
          strokeWidth="1"
          strokeOpacity="0.28"
        />
      </svg>

      {showCrest && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 px-6 pb-1 sm:gap-5 sm:pb-2"
          aria-hidden="true"
        >
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-[var(--accent-gold)]/55 sm:w-28" />
          <VeriduCrownIcon className="h-5 w-5 text-[var(--accent-gold)] sm:h-6 sm:w-6" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-[var(--accent-gold)]/55 sm:w-28" />
        </div>
      )}
    </div>
  );
}

/**
 * Delicate calligraphic arc flourish terminating in a minimalist 4-point Bethlehem Star
 * accentuating the italic antique-gold display word in the Hero headline.
 */
export function VeriduEditorialFlourish({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 80"
      fill="none"
      className={`pointer-events-none text-[var(--accent-gold)] ${className}`}
      aria-hidden="true"
    >
      <path
        d="M14 66 C-6 36, 48 6, 148 12 C188 14, 212 20, 224 26"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.62"
      />
      {/* Minimalist 4-point Bethlehem Star */}
      <path
        d="M226 16 L228.1 23.9 L236 26 L228.1 28.1 L226 36 L223.9 28.1 L216 26 L223.9 23.9 Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
  );
}

/**
 * Centered delicate liturgical crest with tapering gold hairlines.
 */
export function VeriduHairlineCrest({
  variant = 'cross',
  className = '',
}: {
  variant?: 'cross' | 'crown';
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 sm:gap-4 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[var(--accent-gold)]/60 sm:w-20" />
      {variant === 'crown' ? (
        <VeriduCrownIcon className="h-5 w-5 text-[var(--accent-gold)]" />
      ) : (
        <VeriduCrossIcon className="h-4 w-4 text-[var(--accent-gold)]" />
      )}
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[var(--accent-gold)]/60 sm:w-20" />
    </div>
  );
}
