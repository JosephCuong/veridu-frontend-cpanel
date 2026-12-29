import React from 'react';

interface EditorialCardProps {
  orientation?: 'vertical' | 'horizontal';
  media?: React.ReactNode;
  badge?: React.ReactNode;
  meta?: React.ReactNode;
  title?: React.ReactNode;
  excerpt?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export default function EditorialCard({
  orientation = 'vertical',
  media,
  badge,
  meta,
  title,
  excerpt,
  footer,
  children,
  className = '',
}: EditorialCardProps) {
  const baseClass =
    'group relative overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] transition-all duration-300 hover:border-[var(--accent-gold)]/55 hover:shadow-[0_18px_38px_-16px_rgba(44,42,38,0.18)]';

  if (orientation === 'horizontal') {
    return (
      <article className={`${baseClass} grid grid-cols-1 md:grid-cols-12 ${className}`}>
        {media && <div className="relative md:col-span-6 lg:col-span-7">{media}</div>}
        <div
          className={`flex flex-col justify-between p-6 sm:p-8 ${
            media ? 'md:col-span-6 lg:col-span-5' : 'md:col-span-12'
          }`}
        >
          <div className="space-y-3">
            {(badge || meta) && (
              <div className="flex flex-wrap items-center gap-2.5">
                {badge}
                {meta}
              </div>
            )}
            {title}
            {excerpt}
            {children}
          </div>
          {footer && <div className="mt-6 pt-4 border-t border-[var(--border-card)]/70">{footer}</div>}
        </div>
      </article>
    );
  }

  return (
    <article className={`${baseClass} flex flex-col justify-between ${className}`}>
      <div className="flex flex-col flex-1">
        {media}
        {(badge || meta || title || excerpt || children) && (
          <div className="flex flex-1 flex-col p-5 sm:p-6 space-y-2.5">
            {(badge || meta) && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                {badge}
                {meta}
              </div>
            )}
            {title}
            {excerpt}
            {children}
          </div>
        )}
      </div>
      {footer && <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0">{footer}</div>}
    </article>
  );
}
