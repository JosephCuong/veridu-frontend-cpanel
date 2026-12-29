import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { fetchBibleMetadata } from '@/lib/api';
import { CANONICAL_BIBLE_BOOKS, getCanonicalBookSlug } from '@/lib/bibleData';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialSectionHeader from '@/components/editorial/EditorialSectionHeader';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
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
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Kinh Thánh 73 Sách',
            item: `${SITE_URL}/kinh-thanh`,
          },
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
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)] transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.scripture}
        artworkAlt="Sách Kinh Thánh cổ mở dưới ánh sáng ban mai"
        align="left"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Kinh Thánh' },
        ]}
        eyebrow="QUY ĐIỂN THÁNH KINH CÔNG GIÁO · 73 SÁCH"
        title="Kinh Thánh"
        accentWord="Cựu & Tân Ước"
        subtitle="“Lời Chúa là ngọn đèn soi cho con bước, là ánh sáng chỉ đường con đi.” (Tv 119,105) — Chọn một sách bên dưới để mở trình đọc đa bản dịch, chú giải phụng vụ và đối chiếu địa lý Thánh Địa."
        actions={
          <>
            <Link
              href="/kinh-thanh/sang-the/1"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-3 font-sans text-xs font-medium tracking-wide text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)] sm:text-sm"
            >
              <BookOpen className="h-4 w-4" />
              <span>Bắt Đầu: Sáng Thế 1</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/kinh-thanh/mat-theu/1"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-6 py-3 font-sans text-xs font-medium text-[var(--text-main)] backdrop-blur-sm transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)] sm:text-sm"
            >
              <span>Tân Ước: Mát-thêu 1</span>
              <ChevronRight className="h-4 w-4 text-[var(--accent-gold)]" />
            </Link>
          </>
        }
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* Featured Scripture Passages */}
        <section aria-labelledby="featured-passages-heading" className="space-y-6">
          <EditorialSectionHeader
            align="split"
            eyebrow="KHỞI ĐẦU ĐỌC LỜI CHÚA"
            title="Các Chương Kinh Thánh Nền Tảng"
          />
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {FEATURED_PASSAGES.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                prefetch={false}
                className="group rounded-[20px] border border-[var(--border-card)] bg-[var(--bg-card)] p-4 shadow-[0_6px_22px_-14px_rgba(44,42,38,0.12)] transition-all duration-300 hover:border-[var(--accent-gold)]/60 hover:bg-[var(--nav-pill-active)]/40"
              >
                <div className="font-display text-base font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)] sm:text-lg">
                  {p.label}
                </div>
                <div className="mt-1 font-serif text-xs italic text-[var(--text-muted)]">
                  {p.sub}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Old Testament (46 Books) */}
        <section aria-labelledby="old-testament-heading" className="space-y-6">
          <div className="space-y-1">
            <EditorialSectionHeader
              align="split"
              eyebrow="VETUS TESTAMENTUM"
              title={`Cựu Ước (${otBooks.length} Sách)`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {otBooks.map((book) => (
              <Link
                key={book.slug}
                href={`/kinh-thanh/${book.slug}/1`}
                prefetch={false}
                className="group flex flex-col justify-between rounded-[20px] border border-[var(--border-card)] bg-[var(--bg-card)] p-4 transition-all duration-200 hover:border-[var(--accent-gold)]/60 hover:bg-[var(--nav-pill-active)]/45"
              >
                <span className="font-display text-base font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                  {book.nameVi}
                </span>
                {book.totalChapters > 0 && (
                  <span className="mt-1.5 font-sans text-[11px] text-[var(--text-muted)]">
                    {book.totalChapters} chương
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* New Testament (27 Books) */}
        <section aria-labelledby="new-testament-heading" className="space-y-6">
          <div className="space-y-1">
            <EditorialSectionHeader
              align="split"
              eyebrow="NOVUM TESTAMENTUM"
              title={`Tân Ước (${ntBooks.length} Sách)`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {ntBooks.map((book) => (
              <Link
                key={book.slug}
                href={`/kinh-thanh/${book.slug}/1`}
                prefetch={false}
                className="group flex flex-col justify-between rounded-[20px] border border-[var(--border-card)] bg-[var(--bg-card)] p-4 transition-all duration-200 hover:border-[var(--accent-gold)]/60 hover:bg-[var(--nav-pill-active)]/45"
              >
                <span className="font-display text-base font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                  {book.nameVi}
                </span>
                {book.totalChapters > 0 && (
                  <span className="mt-1.5 font-sans text-[11px] text-[var(--text-muted)]">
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
