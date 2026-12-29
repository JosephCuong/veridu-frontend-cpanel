import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { fetchCourses, getLibraryArticles } from '@/lib/api';
import type { Metadata } from 'next';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialSectionHeader from '@/components/editorial/EditorialSectionHeader';
import { VeriduArchMedallion } from '@/components/icons/VeriduArchOrnaments';
import {
  VeriduCrossIcon,
  VeriduChaliceIcon,
  VeriduKeysIcon,
  VeriduCandleIcon,
  VeriduScrollIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
import { BookOpen, CheckCircle2, ArrowRight, Award } from 'lucide-react';

export const revalidate = 3600;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Giáo Lý Hội Thánh Công Giáo — Khảo Cứu & Học Hỏi Toàn Thư (CCC 1 – 2865)',
  description:
    'Trung tâm khảo cứu toàn văn Sách Giáo Lý Hội Thánh Công Giáo với 4 Trụ Cột Đức Tin, 2.865 số điều khoản chuẩn mực, trình đọc toàn văn, thẻ lật ghi nhớ và đấu trường Quiz tương tác.',
  keywords: [
    'Giáo lý Hội Thánh Công Giáo',
    'Sách Giáo Lý Công Giáo',
    'CCC 2865',
    'Bốn Trụ Cột Đức Tin',
    'Tuyên xưng đức tin',
    'Kinh Tin Kính',
    'Bảy Bí Tích',
    'Mười Điều Răn',
    'Kinh Lạy Cha',
    'Khảo cứu Giáo lý',
    'Tra cứu điều khoản Giáo lý',
  ],
  alternates: {
    canonical: `${siteUrl}/giao-ly`,
  },
  openGraph: {
    title: 'Giáo Lý Hội Thánh Công Giáo — Khảo Cứu & Học Hỏi Toàn Thư | VERIDU',
    description:
      'Trung tâm khảo cứu toàn văn Sách Giáo Lý Hội Thánh Công Giáo (2.865 số điều khoản) với 4 Trụ Cột Đức Tin, trình đọc toàn văn và thẻ lật ghi nhớ.',
    url: `${siteUrl}/giao-ly`,
    siteName: 'VERIDU',
    images: [
      {
        url: `${siteUrl}/images/sacred_cathedral.jpg`,
        width: 1200,
        height: 630,
        alt: 'Giáo Lý Hội Thánh Công Giáo — VERIDU',
      },
    ],
    locale: 'vi_VN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Giáo Lý Hội Thánh Công Giáo — Khảo Cứu & Học Hỏi Toàn Thư | VERIDU',
    description:
      'Trung tâm khảo cứu toàn văn Sách Giáo Lý Hội Thánh Công Giáo (2.865 số điều khoản) với 4 Trụ Cột Đức Tin.',
    images: [`${siteUrl}/images/sacred_cathedral.jpg`],
  },
};

const CATHEDRAL_PILLARS = [
  {
    number: 1,
    roman: 'I',
    slug: 'phan-1',
    title: 'Tuyên Xưng Đức Tin',
    subtitle: 'Kinh Tin Kính Các Tông Đồ',
    range: 'CCC 1 – 1065',
    desc: 'Mầu nhiệm Thiên Chúa Ba Ngôi, Công trình Sáng Tạo, Ngôi Lời Nhập Thể, Ơn Cứu Chuộc & Mầu nhiệm Hội Thánh.',
    icon: VeriduCrossIcon,
    keyTopics: [
      'Thiên Chúa Ba Ngôi',
      'Sáng Tạo & Sa Ngã',
      'Đức Kitô Cứu Độ',
      'Hội Thánh Công Giáo',
      'Sự Sống Đời Đời',
    ],
  },
  {
    number: 2,
    roman: 'II',
    slug: 'phan-2',
    title: 'Cử Hành Mầu Nhiệm Kitô Giáo',
    subtitle: 'Phụng Vụ Thánh & Bảy Bí Tích',
    range: 'CCC 1066 – 1690',
    desc: 'Nhiệm cục Bí tích, Năm Phụng vụ, Bảy Bí Tích (Khai tâm, Chữa lành, Phục vụ sự hiệp thông) & Các Á Bí Tích.',
    icon: VeriduChaliceIcon,
    keyTopics: [
      'Nhiệm Cục Bí Tích',
      'Bí Tích Rửa Tội',
      'Bí Tích Thánh Thể',
      'Bí Tích Hòa Giải',
      'Truyền Chức & Hôn Phối',
    ],
  },
  {
    number: 3,
    roman: 'III',
    slug: 'phan-3',
    title: 'Đời Sống Trong Đức Kitô',
    subtitle: 'Luân Lý & Mười Điều Răn',
    range: 'CCC 1691 – 2557',
    desc: 'Phẩm giá con người, ơn gọi nên thánh, Tám Mối Phúc, Lương tâm, Các Nhân đức và Mười Điều Răn của Thiên Chúa.',
    icon: VeriduKeysIcon,
    keyTopics: [
      'Phẩm Giá Con Người',
      'Tám Mối Phúc Thật',
      'Các Nhân Đức Trụ & Đối Thần',
      'Mười Điều Răn',
      'Công Bằng Xã Hội',
    ],
  },
  {
    number: 4,
    roman: 'IV',
    slug: 'phan-4',
    title: 'Kinh Nguyện Kitô Giáo',
    subtitle: 'Kinh Lạy Cha & Đời Sống Cầu Nguyện',
    range: 'CCC 2558 – 2865',
    desc: 'Bản chất kinh nguyện trong Cựu & Tân Ước, truyền thống cầu nguyện của Hội Thánh và 7 lời nguyện Kinh Lạy Cha.',
    icon: VeriduCandleIcon,
    keyTopics: [
      'Bản Chất Cầu Nguyện',
      '5 Hình Thức Kinh Nguyện',
      'Mẫu Gương Cầu Nguyện',
      'Kinh Lạy Cha (Pater Noster)',
      '7 Lời Cầu Xin Thánh Thiêng',
    ],
  },
];

export default async function GiaoLyLandingPage() {
  const allCourses = await fetchCourses();
  const allArticles = await getLibraryArticles();

  const giaoLyCourses = allCourses.filter(
    (c) =>
      c.category?.toLowerCase().includes('giáo lý') ||
      c.title?.toLowerCase().includes('giáo lý') ||
      c.description?.toLowerCase().includes('giáo lý')
  );

  const giaoLyArticles = allArticles.filter(
    (a) =>
      a.category?.toLowerCase().includes('giáo lý') ||
      a.title?.toLowerCase().includes('giáo lý') ||
      a.excerpt?.toLowerCase().includes('giáo lý') ||
      a.category?.toLowerCase().includes('thần học')
  );

  const catechismJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Trang Chủ',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Giáo Lý Hội Thánh Công Giáo',
            item: `${siteUrl}/giao-ly`,
          },
        ],
      },
      {
        '@type': 'Book',
        name: 'Sách Giáo Lý Hội Thánh Công Giáo (CCC)',
        description:
          'Tổng hợp toàn văn 2.865 số điều khoản chuẩn mực phân theo 4 Trụ Cột Đức Tin Kitô Giáo.',
        url: `${siteUrl}/giao-ly`,
        inLanguage: 'vi',
        author: {
          '@type': 'Organization',
          name: 'Hội Thánh Công Giáo — Tòa Thánh Vatican',
        },
        publisher: {
          '@type': 'Organization',
          name: 'VERIDU',
          url: siteUrl,
        },
      },
      {
        '@type': 'ItemList',
        name: 'Bốn Trụ Cột Giáo Lý Hội Thánh Công Giáo',
        itemListElement: CATHEDRAL_PILLARS.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `Phần ${p.roman}: ${p.title}`,
          description: p.desc,
          url: `${siteUrl}/giao-ly/doc/${p.slug}`,
        })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)] transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catechismJsonLd) }}
      />

      {/* ── 1. BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.catechism}
        artworkAlt="Sách Giáo Lý Hội Thánh Công Giáo trong không gian thanh tĩnh"
        align="left"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Giáo Lý' },
        ]}
        eyebrow="TOÀN THƯ GIÁO LÝ · CCC 1 – 2865"
        title="Giáo Lý"
        accentWord="Hội Thánh Công Giáo"
        subtitle="Tổng hợp toàn văn 2.865 số điều khoản chuẩn mực, phân cấp theo 4 Trụ Cột Đức Tin, cùng hệ thống Thẻ Lật Ghi Nhớ Tín Lý và Đấu Trường Quiz tương tác."
        actions={
          <>
            <Link
              href="/giao-ly/doc/phan-1"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-3 font-sans text-xs font-medium tracking-wide text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
            >
              <BookOpen className="h-4 w-4" />
              <span>Khảo Cứu Toàn Văn</span>
            </Link>

            <Link
              href="/giao-ly/the-lat"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-5 py-3 font-sans text-xs font-medium text-[var(--text-main)] backdrop-blur-sm transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
            >
              <VeriduScrollIcon className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>Trung Tâm Thẻ Lật</span>
            </Link>

            <Link
              href="/quiz"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-5 py-3 font-sans text-xs font-medium text-[var(--text-main)] backdrop-blur-sm transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
            >
              <Award className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>Đấu Trường Giáo Lý</span>
            </Link>
          </>
        }
      />

      {/* ── 2. LỜI MỞ ĐẦU (PROLOGUE) ── */}
      <section className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          href="/giao-ly/doc/loi-mo-dau"
          prefetch={false}
          className="group block rounded-[24px] border border-[var(--accent-gold)]/35 bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.14)] transition-all duration-300 hover:border-[var(--accent-gold)] sm:p-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)] transition-transform duration-300 group-hover:scale-105">
                <VeriduScrollIcon className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                    Lời Tựa Khởi Đầu
                  </span>
                  <span className="font-serif text-xs text-[var(--text-muted)]">· CCC 1 – 25</span>
                </div>
                <h2 className="font-display text-lg font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)] sm:text-xl">
                  Lời Mở Đầu: Sự Sống Của Con Người Là Nhận Biết &amp; Yêu Mến Thiên Chúa
                </h2>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 self-end font-sans text-xs font-medium text-[var(--accent-gold-text)] sm:self-center">
              <span>Đọc Lời Mở Đầu</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </section>

      {/* ── 3. FOUR ARCH-FRAMED CATHEDRAL PILLARS ── */}
      <section className="mx-auto w-full max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="center"
          crestVariant="cross"
          eyebrow="KIẾN TRÚC NỀN MÓNG TÔNG TRUYỀN"
          title="Bốn Trụ Cột Giáo Lý"
          subtitle="Được Thánh Giáo Hoàng Gioan Phaolô II ban hành, phân định trọn vẹn đức tin người tín hữu qua 4 chiều kích thiêng liêng."
        />

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
          {CATHEDRAL_PILLARS.map((pillar) => {
            const IconComponent = pillar.icon;

            return (
              <div
                key={pillar.number}
                className="group relative flex flex-col justify-between space-y-6 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_10px_30px_-16px_rgba(44,42,38,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-gold)]/60 sm:p-7"
              >
                <div className="space-y-4 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <span className="rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] px-3 py-0.5 font-cinzel text-[11px] font-semibold tracking-[0.2em] text-[var(--accent-gold-text)]">
                      CỘT TRỤ {pillar.roman}
                    </span>
                    <VeriduArchMedallion>
                      <IconComponent className="h-7 w-7" />
                    </VeriduArchMedallion>
                  </div>

                  <div className="space-y-1">
                    <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                      {pillar.range}
                    </span>
                    <h3 className="font-display text-xl font-medium leading-snug text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                      {pillar.title}
                    </h3>
                    <p className="font-serif text-xs italic text-[var(--text-muted)]">
                      {pillar.subtitle}
                    </p>
                  </div>

                  <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)]">
                    {pillar.desc}
                  </p>

                  <div className="space-y-2 border-t border-[var(--border-card)] pt-4 text-left">
                    <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Chủ đề cốt lõi
                    </span>
                    <ul className="space-y-1.5 font-serif text-xs text-[var(--text-main)]">
                      {pillar.keyTopics.map((topic, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                          <span className="truncate">{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  href={`/giao-ly/doc/${pillar.slug}`}
                  prefetch={false}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--cta-primary-bg)] py-2.5 font-sans text-xs font-medium tracking-wide text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
                >
                  <span>Khảo Cứu Phần {pillar.roman}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 4. FLASHCARDS & QUIZ HUB ── */}
      <section className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between space-y-5 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-7 shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] sm:p-8">
            <div className="space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                <VeriduScrollIcon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-medium text-[var(--text-main)]">
                Trung Tâm Thẻ Lật Ghi Nhớ Tín Lý
              </h3>
              <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                Hệ thống Flashcards 3D tương tác giúp ôn tập nhanh các chân lý đức tin, định nghĩa
                bí tích, 10 điều răn và kinh nguyện, tích lũy điểm thưởng Faith XP.
              </p>
            </div>

            <Link
              href="/giao-ly/the-lat"
              prefetch={false}
              className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--cta-primary-bg)] px-6 py-2.5 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
            >
              <span>Vào Học Thẻ Lật Ngay</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col justify-between space-y-5 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-7 shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] sm:p-8">
            <div className="space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                <VeriduStarIcon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-medium text-[var(--text-main)]">
                Đấu Trường Trắc Nghiệm Giáo Lý
              </h3>
              <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                Thi đấu đối kháng thời gian thực, thi thử theo chủ đề và xem dẫn giải chi tiết trực
                tiếp từ các số điều khoản của Sách Giáo Lý Hội Thánh Công Giáo.
              </p>
            </div>

            <Link
              href="/quiz"
              prefetch={false}
              className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-6 py-2.5 font-sans text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)]"
            >
              <span>Tham Gia Đấu Trường Quiz</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 5. CÁC KHÓA HỌC GIÁO LÝ NỔI BẬT ── */}
      <section className="mx-auto w-full max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="split"
          eyebrow="HỌC TẬP CÓ LỘ TRÌNH"
          title="Khóa Học Giáo Lý Trực Tuyến"
          actionLabel="Xem tất cả khóa học"
          actionHref="/khoa-hoc"
        />

        {giaoLyCourses.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {giaoLyCourses.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] transition-all hover:border-[var(--accent-gold)]/55"
              >
                <div>
                  <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-surface)]">
                    {course.thumbnail ? (
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[var(--nav-pill-active)] font-cinzel text-lg tracking-[0.25em] text-[var(--accent-gold-text)]">
                        VERIDU
                      </div>
                    )}
                    <div className="absolute left-3 top-3 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--bg-card)]/90 px-3 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-gold-text)] backdrop-blur-md">
                      {course.category || 'Giáo Lý'}
                    </div>
                  </div>

                  <div className="space-y-2.5 p-6">
                    <h3 className="font-display text-xl font-medium leading-snug text-[var(--text-main)] transition-colors line-clamp-2 group-hover:text-[var(--accent-gold-text)]">
                      {course.title}
                    </h3>
                    <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2">
                      {course.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-card)]/70 px-6 py-4 text-xs">
                  <span className="font-sans text-[11px] font-medium text-[var(--accent-gold-text)]">
                    {course.level || 'Khóa Học Giáo Lý'}
                  </span>
                  <Link
                    href={`/khoa-hoc/${course.slug}`}
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] px-4 py-1.5 font-sans text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)]"
                  >
                    <span>Vào Lớp</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-12 text-center">
            <BookOpen className="mx-auto h-9 w-9 text-[var(--accent-gold)] opacity-50" />
            <p className="font-serif text-sm text-[var(--text-muted)]">
              Các khóa học Giáo Lý chuyên sâu đang được chuẩn bị và cập nhật liên tục.
            </p>
          </div>
        )}
      </section>

      {/* ── 6. BÀI VIẾT KHẢO CỨU TÍN LÝ & GIÁO LÝ ── */}
      <section className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="split"
          eyebrow="KHẢO CỨU & SUY NIỆM"
          title="Bài Viết Giáo Lý & Tín Lý"
          actionLabel="Khám phá Thư Viện"
          actionHref="/thu-vien"
        />

        {giaoLyArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {giaoLyArticles.slice(0, 3).map((article) => (
              <Link
                key={article.id}
                href={`/${article.slug}`}
                prefetch={false}
                className="group flex flex-col justify-between space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_6px_22px_-14px_rgba(44,42,38,0.12)] transition-all hover:border-[var(--accent-gold)]/55"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] px-2.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-gold-text)]">
                      {article.category || 'Tín Lý'}
                    </span>
                    <span className="font-serif">{article.reading_time || '5 phút đọc'}</span>
                  </div>
                  <h3 className="font-display text-lg font-medium leading-snug text-[var(--text-main)] transition-colors line-clamp-2 group-hover:text-[var(--accent-gold-text)]">
                    {article.title}
                  </h3>
                  <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-3">
                    {article.excerpt || 'Đọc bài viết suy niệm giáo lý chuyên sâu...'}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-card)]/60 pt-3 font-sans text-xs font-medium text-[var(--accent-gold-text)]">
                  <span>Đọc chuyên khảo</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-8 text-center font-serif text-xs text-[var(--text-muted)]">
            Chưa có bài viết nào trong chuyên mục này.
          </div>
        )}
      </section>
    </div>
  );
}
