import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { fetchBibleMetadata } from '@/lib/api';
import { CANONICAL_BIBLE_BOOKS, getCanonicalBookSlug } from '@/lib/bibleData';
import {
  VeriduCrossIcon,
  VeriduScriptureIcon,
  VeriduScrollIcon,
} from '@/components/icons/VeriduIcons';
import { ArrowRight, BookOpen, ChevronRight } from 'lucide-react';

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Kinh Thánh Công Giáo Trọn Bộ 73 Sách — Cựu Ước & Tân Ước',
  description:
    'Đọc và tra cứu trọn bộ 73 sách Kinh Thánh Công giáo (46 sách Cựu Ước & 27 sách Tân Ước) bản dịch chuẩn xác kèm đối chiếu song song, chú giải thần học và bối cảnh Thánh Địa trên VERIDU.',
  alternates: {
    canonical: `${SITE_URL}/kinh-thanh`,
  },
  openGraph: {
    title: 'Kinh Thánh Công Giáo Trọn Bộ 73 Sách | VERIDU',
    description:
      'Tra cứu trọn bộ 46 sách Cựu Ước và 27 sách Tân Ước với bản dịch chuẩn xác, đối chiếu đa bản dịch và chú giải phụng vụ.',
    url: `${SITE_URL}/kinh-thanh`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/api/og?title=${encodeURIComponent('Kinh Thánh Công Giáo 73 Sách')}&category=${encodeURIComponent('Cựu Ước & Tân Ước')}&author=${encodeURIComponent('VERIDU')}`,
        width: 1200,
        height: 630,
        alt: 'Kinh Thánh Công Giáo Trọn Bộ 73 Sách — VERIDU',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kinh Thánh Công Giáo Trọn Bộ 73 Sách | VERIDU',
    description:
      'Đọc và tra cứu trọn bộ 73 sách Kinh Thánh Công giáo Cựu Ước & Tân Ước trên VERIDU.',
  },
};

const FEATURED_PASSAGES = [
  { label: 'Sáng Thế 1', sub: 'Khởi nguyên Sáng Tạo', href: '/kinh-thanh/sang-the/1' },
  { label: 'Xuất Hành 20', sub: 'Thập Giới Sinai', href: '/kinh-thanh/xuat-hanh/20' },
  { label: 'Thánh Vịnh 23', sub: 'Chúa là Mục Tử', href: '/kinh-thanh/thanh-vinh/23' },
  { label: 'Mát-thêu 5', sub: 'Tám Mối Phúc Thật', href: '/kinh-thanh/mat-theu/5' },
  { label: 'Lu-ca 1', sub: 'Truyền Tin & Magnificat', href: '/kinh-thanh/lu-ca/1' },
  { label: 'Gio-an 1', sub: 'Ngôi Lời Nhập Thể', href: '/kinh-thanh/gio-an/1' },
  { label: '1 Cô-rin-tô 13', sub: 'Bài Ca Đức Mến', href: '/kinh-thanh/1-co-rin-to/13' },
  { label: 'Khải Huyền 21', sub: 'Trời Mới Đất Mới', href: '/kinh-thanh/khai-huyen/21' },
];

export default async function KinhThanhIndexPage() {
  const metadataRes = await fetchBibleMetadata();
  const dbBooks = metadataRes.books || [];

  const books =
    dbBooks.length > 0
      ? dbBooks.map((b) => ({
          slug: getCanonicalBookSlug(b.slug) || b.slug,
          nameVi: b.nameVi,
          testament: b.testament,
          totalChapters: b.totalChapters || 1,
        }))
      : CANONICAL_BIBLE_BOOKS.map((b) => ({
          slug: b.code,
          nameVi: b.name,
          testament: b.testament,
          totalChapters: 0,
        }));

  const otBooks = books.filter((b) => b.testament === 'Cựu Ước');
  const ntBooks = books.filter((b) => b.testament === 'Tân Ước');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang Chủ', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Kinh Thánh 73 Sách', item: `${SITE_URL}/kinh-thanh` },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: 'Kinh Thánh Công Giáo Trọn Bộ 73 Sách',
        url: `${SITE_URL}/kinh-thanh`,
        description:
          'Danh mục toàn bộ 46 sách Cựu Ước và 27 sách Tân Ước của Quy điển Kinh Thánh Công giáo trên VERIDU.',
        inLanguage: 'vi',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-amber-500 selection:text-slate-950 flex flex-col font-sans transition-colors duration-300 pt-24 sm:pt-28 md:pt-32 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Sacred Hero Header */}
      <section className="relative overflow-hidden py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-card)]/60 bg-gradient-to-b from-amber-500/8 via-transparent to-transparent">
        <div className="max-w-5xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-serif font-bold uppercase tracking-widest">
            <VeriduScriptureIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Quy Điển Thánh Kinh Công Giáo · 73 Sách</span>
          </div>

          <h1 className="font-serif font-black text-3xl sm:text-5xl text-[var(--text-main)] tracking-tight leading-tight">
            Kinh Thánh Cựu Ước &amp; Tân Ước
          </h1>

          <p className="font-serif italic text-sm sm:text-base text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed">
            &ldquo;Lời Chúa là ngọn đèn soi cho con bước, là ánh sáng chỉ đường con đi.&rdquo; (Tv 119,105) — Chọn một sách bên dưới để mở trình đọc đa bản dịch, chú giải phụng vụ và đối chiếu địa lý Thánh Địa.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/kinh-thanh/sang-the/1"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-serif font-bold text-sm shadow-md transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>Bắt Đầu Đọc: Sáng Thế 1</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/kinh-thanh/mat-theu/1"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--bg-card)] hover:border-amber-500/60 border border-[var(--border-card)] text-[var(--text-main)] font-serif font-bold text-sm shadow-sm transition-all"
            >
              <span>Đọc Tân Ước: Mát-thêu 1</span>
              <ChevronRight className="w-4 h-4 text-amber-500" />
            </Link>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 w-full flex-1">
        {/* Featured Scripture Passages */}
        <section aria-labelledby="featured-passages-heading" className="space-y-4">
          <h2
            id="featured-passages-heading"
            className="font-serif font-bold text-lg sm:text-xl text-[var(--text-main)] flex items-center gap-2"
          >
            <VeriduCrossIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span>Các Chương Kinh Thánh Nền Tảng</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {FEATURED_PASSAGES.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                prefetch={false}
                className="group p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 transition-all shadow-sm"
              >
                <div className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {p.label}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-1">{p.sub}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* Old Testament (46 Books) */}
        <section aria-labelledby="old-testament-heading" className="space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--border-card)] pb-3">
            <h2
              id="old-testament-heading"
              className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)] flex items-center gap-2.5"
            >
              <VeriduScrollIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span>Cựu Ước ({otBooks.length} Sách)</span>
            </h2>
            <span className="text-xs font-serif text-[var(--text-muted)] uppercase tracking-wider">
              Vetus Testamentum
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {otBooks.map((book) => (
              <Link
                key={book.slug}
                href={`/kinh-thanh/${book.slug}/1`}
                prefetch={false}
                className="group flex flex-col justify-between p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 hover:bg-amber-500/5 transition-all shadow-xs"
              >
                <span className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {book.nameVi}
                </span>
                {book.totalChapters > 0 && (
                  <span className="text-[11px] text-[var(--text-muted)] mt-1.5">
                    {book.totalChapters} chương
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* New Testament (27 Books) */}
        <section aria-labelledby="new-testament-heading" className="space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--border-card)] pb-3">
            <h2
              id="new-testament-heading"
              className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)] flex items-center gap-2.5"
            >
              <VeriduCrossIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span>Tân Ước ({ntBooks.length} Sách)</span>
            </h2>
            <span className="text-xs font-serif text-[var(--text-muted)] uppercase tracking-wider">
              Novum Testamentum
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {ntBooks.map((book) => (
              <Link
                key={book.slug}
                href={`/kinh-thanh/${book.slug}/1`}
                prefetch={false}
                className="group flex flex-col justify-between p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 hover:bg-amber-500/5 transition-all shadow-xs"
              >
                <span className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {book.nameVi}
                </span>
                {book.totalChapters > 0 && (
                  <span className="text-[11px] text-[var(--text-muted)] mt-1.5">
                    {book.totalChapters} chương
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
