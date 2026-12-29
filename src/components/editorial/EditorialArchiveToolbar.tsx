import React from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

interface EditorialArchiveToolbarProps {
  resultCount: number;
  resultLabel: string;
  hasActiveFilters?: boolean;
  resetHref?: string;
  onReset?: () => void;
  resetLabel?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

export default function EditorialArchiveToolbar({
  resultCount,
  resultLabel,
  hasActiveFilters = false,
  resetHref,
  onReset,
  resetLabel = 'Xóa bộ lọc',
  rightSlot,
  className = '',
}: EditorialArchiveToolbarProps) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-[20px] border border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-3 shadow-[0_6px_24px_-16px_rgba(44,42,38,0.14)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-serif text-xs text-[var(--text-muted)] sm:text-sm">
          Tìm thấy{' '}
          <strong className="font-mono font-semibold text-[var(--text-main)]">
            {resultCount}
          </strong>{' '}
          {resultLabel}
        </span>

        {hasActiveFilters && resetHref && (
          <Link
            href={resetHref}
            prefetch={false}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-3 py-1 font-sans text-[11px] font-medium text-[var(--accent-gold-text)] transition-colors hover:border-[var(--accent-gold)]"
          >
            <span>{resetLabel}</span>
            <X className="h-3 w-3" />
          </Link>
        )}

        {hasActiveFilters && !resetHref && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-3 py-1 font-sans text-[11px] font-medium text-[var(--accent-gold-text)] transition-colors hover:border-[var(--accent-gold)]"
          >
            <span>{resetLabel}</span>
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {rightSlot && (
        <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-[var(--text-muted)]">
          {rightSlot}
        </div>
      )}
    </div>
  );
}
