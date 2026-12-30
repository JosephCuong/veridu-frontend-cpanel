'use client';

import React, { useEffect, useState } from 'react';
import { List, ChevronRight, ChevronDown } from 'lucide-react';

interface Heading {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  locale?: 'vi' | 'en' | 'la';
  contentKey?: string | number;
}

export default function TableOfContents({ locale = 'vi', contentKey }: TableOfContentsProps = {}) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const elements = Array.from(document.querySelectorAll('.article-content h2'));

      const parsed = elements.map((el, index) => {
        if (!el.id) {
          const text = el.textContent || '';
          const slug = text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'd')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
          el.id = slug || `heading-${index}`;
        }
        return {
          id: el.id,
          text: el.textContent || '',
          level: 2,
        };
      });

      setHeadings(parsed);

      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntries = entries.filter((entry) => entry.isIntersecting);
          if (visibleEntries.length > 0) {
            visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            setActiveId(visibleEntries[0].target.id);
          }
        },
        { rootMargin: '0px 0px -60% 0px', threshold: 0.1 }
      );

      elements.forEach((el) => observer.observe(el));

      return () => {
        elements.forEach((el) => observer.unobserve(el));
        observer.disconnect();
      };
    }, 60);

    return () => clearTimeout(timer);
  }, [locale, contentKey]);

  if (headings.length === 0) return null;

  return (
    <nav
      aria-label="Mục lục bài viết"
      style={{ contain: 'layout paint' }}
      className="z-30 hidden w-full lg:block"
    >
      <div className="rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)]/95 p-5 shadow-[0_10px_30px_-18px_rgba(44,42,38,0.14)] backdrop-blur-xl transition-colors duration-200">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-card)] pb-3">
          <h3 className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-gold-text)]">
            <List className="h-3.5 w-3.5 text-[var(--accent-gold)]" />{' '}
            {locale === 'en' ? 'Contents' : locale === 'la' ? 'Index Rerum' : 'Mục Lục'}
          </h3>
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="cursor-pointer rounded-full p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--nav-pill-active)] hover:text-[var(--accent-gold-text)]"
            title={
              isCollapsed
                ? locale === 'en'
                  ? 'Expand Table of Contents'
                  : 'Mở rộng mục lục'
                : locale === 'en'
                  ? 'Collapse Table of Contents'
                  : 'Thu gọn mục lục'
            }
            aria-label={isCollapsed ? 'Mở rộng mục lục' : 'Thu gọn mục lục'}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                isCollapsed ? '-rotate-90' : ''
              }`}
            />
          </button>
        </div>

        {!isCollapsed && (
          <div className="max-h-[70vh] overflow-y-auto pr-2 scrollbar-thin">
            <ul className="relative space-y-2.5 before:absolute before:inset-y-0 before:left-2 before:w-px before:bg-[var(--border-card)]">
              {headings.map((h) => {
                const isActive = activeId === h.id;
                return (
                  <li key={h.id} className="relative ml-2 font-serif text-[13px]">
                    {isActive && (
                      <span className="absolute -left-[9px] top-1/2 h-full w-0.5 -translate-y-1/2 rounded-full bg-[var(--accent-gold)]" />
                    )}
                    <a
                      href={`#${h.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const target = document.getElementById(h.id);
                        if (target) {
                          const y = target.getBoundingClientRect().top + window.scrollY - 100;
                          window.scrollTo({ top: y, behavior: 'smooth' });
                        }
                      }}
                      className={`group flex items-start gap-2 py-0.5 transition-colors duration-150 ${
                        isActive
                          ? 'font-semibold text-[var(--accent-gold-text)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <ChevronRight
                        className={`mt-[3px] h-3.5 w-3.5 shrink-0 transition-transform ${
                          isActive
                            ? 'scale-110 text-[var(--accent-gold)]'
                            : 'text-[var(--border-card)] group-hover:text-[var(--accent-gold)]'
                        }`}
                      />
                      <span className="leading-snug">{h.text}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
}
