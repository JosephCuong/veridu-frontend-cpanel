'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { RelatedItem } from '@/lib/api';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';
import {
  FileText,
  MapPin,
  Clock,
  User,
  ArrowRight,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface ArticleRelatedContentProps {
  items: RelatedItem[];
}

const TYPE_CONFIG = {
  article: {
    label: 'Bài Viết',
    icon: FileText,
    badgeBg: 'border-[var(--accent-gold)]/35 bg-[var(--bg-card)]/92 text-[var(--accent-gold-text)]',
  },
  location: {
    label: 'Địa Danh & Bản Đồ',
    icon: MapPin,
    badgeBg: 'border-emerald-500/35 bg-[var(--bg-card)]/92 text-emerald-700 dark:text-emerald-300',
  },
  timeline: {
    label: 'Dòng Thời Gian',
    icon: Clock,
    badgeBg: 'border-[var(--accent-gold)]/35 bg-[var(--bg-card)]/92 text-[var(--accent-gold-text)]',
  },
  character: {
    label: 'Nhân Vật Kinh Thánh',
    icon: User,
    badgeBg: 'border-[var(--accent-gold)]/35 bg-[var(--bg-card)]/92 text-[var(--accent-gold-text)]',
  },
};

const ITEMS_PER_PAGE = 6;

export default function ArticleRelatedContent({ items }: ArticleRelatedContentProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    items.forEach((item) => {
      map[item.type] = (map[item.type] || 0) + 1;
    });
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return items;
    return items.filter((item) => item.type === activeTab);
  }, [items, activeTab]);

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, currentPage]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  if (!items || items.length === 0) {
    return null;
  }

  const tabs = [
    { id: 'all', label: 'Tất Cả', icon: Layers },
    ...(counts['article'] ? [{ id: 'article', label: 'Bài Viết', icon: FileText }] : []),
    ...(counts['location'] ? [{ id: 'location', label: 'Bản Đồ', icon: MapPin }] : []),
    ...(counts['timeline'] ? [{ id: 'timeline', label: 'Thời Gian', icon: Clock }] : []),
    ...(counts['character'] ? [{ id: 'character', label: 'Nhân Vật', icon: User }] : []),
  ];

  return (
    <section
      aria-label="Nội dung liên quan"
      className="relative space-y-6 overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_10px_32px_-18px_rgba(44,42,38,0.14)] sm:p-8"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--border-card)] pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
            <Layers className="h-4 w-4" />
          </div>
          <h3 className="font-display text-lg font-medium text-[var(--text-main)] sm:text-xl">
            Nội Dung Khảo Cứu Liên Quan
          </h3>
        </div>

        <span className="font-serif text-xs text-[var(--text-muted)]">
          Tìm thấy <strong className="font-mono font-semibold text-[var(--text-main)]">{filteredItems.length}</strong> tư liệu kết nối
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          const count = counts[tab.id] || 0;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                isSelected
                  ? 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                  : 'border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/55 hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 font-mono text-[10px] ${
                  isSelected
                    ? 'bg-white/20 text-[var(--cta-primary-fg)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2 md:grid-cols-3">
        {paginatedItems.map((item) => {
          const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.article;
          const TypeIcon = config.icon;

          return (
            <article
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-[20px] border border-[var(--border-card)] bg-[var(--bg-main)]/60 transition-all duration-300 hover:border-[var(--accent-gold)]/55 hover:shadow-md"
            >
              <div>
                <Link
                  href={item.url}
                  prefetch={false}
                  className="relative block aspect-[16/9] overflow-hidden bg-[var(--bg-surface)]"
                >
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <VeriduPlaceholder
                      categoryHint={`${item.typeLabel || ''} ${item.title}`}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  )}

                  <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-sans text-[10px] font-semibold backdrop-blur-md ${config.badgeBg}`}
                    >
                      <TypeIcon className="h-3 w-3" />
                      <span>{item.typeLabel}</span>
                    </span>

                    {item.subtitle && (
                      <span className="max-w-[110px] truncate rounded-full border border-white/15 bg-black/65 px-2 py-0.5 font-sans text-[10px] font-medium text-stone-100 backdrop-blur-md">
                        {item.subtitle}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="space-y-2 p-4">
                  <Link href={item.url} prefetch={false} className="block">
                    <h4
                      className="font-display text-base font-medium leading-snug text-[var(--text-main)] transition-colors line-clamp-2 group-hover:text-[var(--accent-gold-text)]"
                      title={item.title}
                    >
                      {item.title}
                    </h4>
                  </Link>

                  {item.description && (
                    <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-4 pb-4 pt-0">
                <Link
                  href={item.url}
                  prefetch={false}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] py-1.5 font-sans text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)]"
                >
                  <span>Khám Phá</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 border-t border-[var(--border-card)] pt-4">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="cursor-pointer rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] p-2 text-xs text-[var(--text-main)] hover:border-[var(--accent-gold)] disabled:cursor-not-allowed disabled:opacity-40"
            title="Trang trước"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1 font-mono text-xs">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`h-8 w-8 cursor-pointer rounded-full font-semibold transition-colors ${
                  currentPage === page
                    ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                    : 'border border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent-gold)] hover:text-[var(--text-main)]'
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="cursor-pointer rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] p-2 text-xs text-[var(--text-main)] hover:border-[var(--accent-gold)] disabled:cursor-not-allowed disabled:opacity-40"
            title="Trang tiếp"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
