import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { VeriduCrossIcon } from '@/components/icons/VeriduIcons';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface EditorialBreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function EditorialBreadcrumb({
  items,
  className = '',
}: EditorialBreadcrumbProps) {
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-[11px] font-sans tracking-[0.06em] text-[var(--text-muted)] ${className}`}
    >
      <VeriduCrossIcon className="mr-0.5 h-3 w-3 shrink-0 text-[var(--accent-gold)]" />
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight
                className="h-3 w-3 shrink-0 opacity-50"
                aria-hidden="true"
              />
            )}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                prefetch={false}
                className="transition-colors hover:text-[var(--accent-gold-text)]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={
                  isLast
                    ? 'font-medium text-[var(--text-main)]'
                    : 'text-[var(--text-muted)]'
                }
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
