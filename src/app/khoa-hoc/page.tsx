import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { fetchCourses } from '@/lib/api';
import AdBanner from '@/components/AdBanner';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialArchiveToolbar from '@/components/editorial/EditorialArchiveToolbar';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
import {
  VeriduCrossIcon,
  VeriduScriptureIcon,
  VeriduScrollIcon,
  VeriduKeysIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import {
  BookOpen,
  Search,
  ChevronRight,
  Clock,
  Layers,
  SlidersHorizontal,
  X,
  ArrowRight,
  Award,
} from 'lucide-react';

export const revalidate = 3600; // ISR 1h cache + on-demand revalidatePath on course save

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata = {
  title: 'Khóa Học Giáo Lý & Kinh Thánh Trực Tuyến',
  description:
    'Hành trình khám phá Lời Chúa qua các lộ trình học tập chuyên sâu từ Nhập môn Cựu Ước, Tân Ước cho đến Thần học Phụng vụ và Giáo luật Công giáo.',
  alternates: {
    canonical: `${SITE_URL}/khoa-hoc`,
  },
  openGraph: {
    title: 'Khóa Học Giáo Lý & Kinh Thánh Trực Tuyến | VERIDU',
    description:
      'Hành trình khám phá Lời Chúa qua các lộ trình học tập chuyên sâu từ Nhập môn Cựu Ước, Tân Ước cho đến Thần học Phụng vụ và Giáo luật Công giáo.',
    url: `${SITE_URL}/khoa-hoc`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; s?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const activeCategory = sp.category || 'all';
  const searchQuery = sp.s?.toLowerCase() || '';
  const sortOrder = sp.sort || 'newest';

  const allCourses = await fetchCourses();

  const CATEGORY_DEFS = [
    { id: 'all', name: 'Tất Cả Khóa Học', aliases: [] as string[] },
    { id: 'cuu-uoc', name: 'Kinh Thánh Cựu Ước', aliases: ['cuu-uoc', 'cựu ước', 'cuu uoc'] },
    { id: 'tan-uoc', name: 'Kinh Thánh Tân Ước', aliases: ['tan-uoc', 'tân ước', 'tan uoc'] },
    { id: 'phung-vu', name: 'Thần Học Phụng Vụ', aliases: ['phung-vu', 'phụng vụ', 'phung vu'] },
    { id: 'than-hoc', name: 'Thần Học Tín Lý', aliases: ['than-hoc', 'thần học', 'than hoc'] },
    {
      id: 'giao-ly',
      name: 'Giáo Lý Dự Tòng & Hôn Nhân',
      aliases: ['giao-ly', 'giáo lý', 'giao ly'],
    },
    { id: 'triet-hoc', name: 'Triết Học Kitô Giáo', aliases: ['triet-hoc', 'triết học', 'triet hoc'] },
  ];

  const matchCategory = (courseCategory: string | undefined, catId: string) => {
    if (!catId || catId === 'all') return true;
    const def = CATEGORY_DEFS.find((c) => c.id === catId);
    if (!def) return false;
    const raw = (courseCategory || '').trim().toLowerCase();
    return def.aliases.some((alias) => raw === alias || raw.includes(alias));
  };

  const getCategoryDisplayLabel = (courseCategory: string | undefined) => {
    if (!courseCategory) return '';
    const raw = courseCategory.trim().toLowerCase();
    const matched = CATEGORY_DEFS.find(
      (c) => c.id !== 'all' && c.aliases.some((alias) => raw === alias || raw.includes(alias))
    );
    return matched ? matched.name : courseCategory;
  };

  const categories = CATEGORY_DEFS.map((def) => ({
    id: def.id,
    name: def.name,
    count:
      def.id === 'all'
        ? allCourses.length
        : allCourses.filter((c) => matchCategory(c.category, def.id)).length,
  }));

  let filteredCourses = [...allCourses];

  if (activeCategory !== 'all') {
    filteredCourses = filteredCourses.filter((c) => matchCategory(c.category, activeCategory));
  }

  if (searchQuery) {
    filteredCourses = filteredCourses.filter(
      (c) =>
        c.title.toLowerCase().includes(searchQuery) ||
        c.description.toLowerCase().includes(searchQuery)
    );
  }

  if (sortOrder === 'oldest') {
    filteredCourses.reverse();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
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
        name: 'Khóa Học Giáo Lý & Kinh Thánh',
        item: `${siteUrl}/khoa-hoc`,
      },
    ],
  };

  return (
    <div className="min-h-screen w-full bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)] transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* ── 1. BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.courses}
        artworkAlt="Hành lang tu viện Romanesque và cây ô-liu dưới ánh nắng ban mai"
        align="left"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Khóa Học' },
        ]}
        eyebrow="VIA · VERITAS · VITA"
        title="Học Viện"
        accentWord="Đức Tin"
        subtitle="Hành trình khám phá Lời Chúa qua các lộ trình học tập chuyên sâu từ Nhập môn Cựu Ước, Tân Ước cho đến Thần học Phụng vụ và Giáo luật Công giáo."
        stats={[
          {
            icon: <VeriduScriptureIcon className="h-3.5 w-3.5" />,
            value: allCourses.length,
            label: 'Khóa học chuẩn mực',
          },
          {
            icon: <VeriduScrollIcon className="h-3.5 w-3.5" />,
            label: 'Tự học linh hoạt',
          },
          {
            icon: <Award className="h-3.5 w-3.5" />,
            label: 'Chứng nhận hoàn thành',
          },
        ]}
      />

      {/* ── 2. TWO-COLUMN WORKSPACE ── */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: COURSE CARDS & TOOLBAR (8/12) */}
          <div className="space-y-6 lg:col-span-8">
            <EditorialArchiveToolbar
              resultCount={filteredCourses.length}
              resultLabel="khóa học"
              hasActiveFilters={activeCategory !== 'all' || Boolean(searchQuery)}
              resetHref="/khoa-hoc"
              rightSlot={
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  <span>Sắp xếp:</span>
                  <div className="flex items-center gap-1 rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] p-1">
                    <Link
                      href={`/khoa-hoc?category=${activeCategory}&s=${searchQuery}&sort=newest`}
                      rel="nofollow"
                      prefetch={false}
                      className={`rounded-full px-3 py-1 font-sans text-[11px] font-medium transition-colors ${
                        sortOrder === 'newest'
                          ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      Mới nhất
                    </Link>
                    <Link
                      href={`/khoa-hoc?category=${activeCategory}&s=${searchQuery}&sort=oldest`}
                      rel="nofollow"
                      prefetch={false}
                      className={`rounded-full px-3 py-1 font-sans text-[11px] font-medium transition-colors ${
                        sortOrder === 'oldest'
                          ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      Cũ nhất
                    </Link>
                  </div>
                </div>
              }
            />

            {filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredCourses.map((course: any) => (
                  <article
                    key={course.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] transition-all duration-300 hover:border-[var(--accent-gold)]/55 hover:shadow-[0_18px_38px_-16px_rgba(44,42,38,0.18)]"
                  >
                    <div>
                      <Link
                        href={`/khoa-hoc/${course.slug}`}
                        prefetch={false}
                        className="relative block aspect-video w-full overflow-hidden bg-[var(--bg-surface)]"
                      >
                        {course.thumbnail ? (
                          <Image
                            src={course.thumbnail}
                            alt={course.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <VeriduPlaceholder
                            variant="course"
                            alt={course.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}

                        {course.category && (
                          <span className="absolute left-3 top-3 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--bg-card)]/90 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-gold-text)] backdrop-blur-md">
                            {getCategoryDisplayLabel(course.category)}
                          </span>
                        )}

                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-sans text-[10px] font-medium text-stone-100 backdrop-blur-md">
                          <Clock className="h-3 w-3 text-[#D6B26E]" />
                          <span>Tự Học</span>
                        </span>
                      </Link>

                      <div className="space-y-2.5 p-6">
                        <h3 className="font-display text-xl font-medium leading-snug text-[var(--text-main)] transition-colors line-clamp-2 group-hover:text-[var(--accent-gold-text)]">
                          <Link href={`/khoa-hoc/${course.slug}`} prefetch={false}>
                            {course.title}
                          </Link>
                        </h3>
                        <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-3 sm:text-[13px]">
                          {course.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-0">
                      <Link
                        href={`/khoa-hoc/${course.slug}`}
                        prefetch={false}
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] py-2.5 font-sans text-xs font-medium tracking-wide text-[var(--text-main)] transition-all duration-200 hover:border-[var(--cta-primary-bg)] hover:bg-[var(--cta-primary-bg)] hover:text-[var(--cta-primary-fg)]"
                      >
                        <span>Tham Gia Học Ngay</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-12 text-center">
                <BookOpen className="mx-auto h-10 w-10 text-[var(--accent-gold)] opacity-55" />
                <h3 className="font-display text-xl font-medium text-[var(--text-main)]">
                  Không tìm thấy khóa học phù hợp
                </h3>
                <p className="mx-auto max-w-md font-serif text-xs text-[var(--text-muted)] sm:text-sm">
                  Vui lòng thử chọn chuyên mục khác hoặc xóa từ khóa tìm kiếm để khám phá các khóa
                  học sẵn có.
                </p>
                <Link
                  href="/khoa-hoc"
                  prefetch={false}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-2.5 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
                >
                  Xem Tất Cả Khóa Học
                </Link>
              </div>
            )}

            <div className="pt-2">
              <AdBanner
                slotId="khoa-hoc-infeed"
                format="horizontal"
                customTitle="Ủng Hộ Dự Án Giáo Dục Đức Tin VERIDU"
                customSubtitle="Cùng chung tay số hóa tài liệu, giáo án và xây dựng nền tảng học tập trực tuyến phụng sự cộng đồng Dân Chúa."
                customLink="/thu-vien"
              />
            </div>
          </div>

          {/* RIGHT COLUMN: STICKY SIDEBAR (4/12) */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            {/* Search Widget */}
            <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)]">
              <h4 className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                <Search className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                <span>Tìm Kiếm Khóa Học</span>
              </h4>

              <form action="/khoa-hoc" method="GET" className="relative w-full">
                {activeCategory !== 'all' && (
                  <input type="hidden" name="category" value={activeCategory} />
                )}
                <input
                  type="text"
                  name="s"
                  defaultValue={searchQuery}
                  placeholder="Nhập tên khóa học, chủ đề..."
                  className="w-full rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] py-2.5 pl-10 pr-9 font-sans text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-gold)] focus:outline-none"
                />
                <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                {searchQuery && (
                  <Link
                    href={
                      activeCategory === 'all'
                        ? '/khoa-hoc'
                        : `/khoa-hoc?category=${activeCategory}`
                    }
                    rel={activeCategory === 'all' ? undefined : 'nofollow'}
                    prefetch={false}
                    className="absolute right-3 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    aria-label="Xóa từ khóa tìm kiếm"
                  >
                    <X className="h-4 w-4" />
                  </Link>
                )}
              </form>
            </div>

            {/* Category Filter List */}
            <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)]">
              <h4 className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold-text)]">
                <Layers className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                <span>Chuyên Mục Đào Tạo</span>
              </h4>

              <div className="space-y-1.5">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  const isCleanAll = cat.id === 'all' && !searchQuery;
                  return (
                    <Link
                      key={cat.id}
                      href={
                        isCleanAll
                          ? '/khoa-hoc'
                          : `/khoa-hoc?category=${cat.id}${searchQuery ? `&s=${searchQuery}` : ''}`
                      }
                      rel={isCleanAll ? undefined : 'nofollow'}
                      prefetch={false}
                      className={`flex w-full items-center justify-between rounded-full px-4 py-2 font-serif text-xs transition-all ${
                        isActive
                          ? 'bg-[var(--nav-pill-active)] font-semibold text-[var(--text-main)] border border-[var(--accent-gold)]/40'
                          : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                            : 'border border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)]'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <AdBanner
              slotId="khoa-hoc-sidebar"
              format="rectangle"
              customTitle="Tủ Sách Điện Tử & Học Liệu VERIDU"
              customSubtitle="Kho sách số hóa chất lượng cao định dạng PDF phục vụ nghiên cứu Thần học, Giáo luật và Linh đạo Công giáo."
              customLink="/thu-vien/sach"
            />

            {/* Quick Study Shortcuts */}
            <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)]">
              <h4 className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                <VeriduCrossIcon className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                <span>Học Tập &amp; Khảo Cứu Mở Rộng</span>
              </h4>

              <div className="space-y-2">
                <Link
                  href="/giao-ly"
                  prefetch={false}
                  className="group flex items-center gap-3 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-3 transition-colors hover:border-[var(--accent-gold)]/55"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                    <VeriduKeysIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h5 className="font-display text-sm font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                      Giáo Lý Toàn Thư CCC
                    </h5>
                    <p className="truncate font-serif text-[11px] text-[var(--text-muted)]">
                      2.865 số điều khoản chuẩn mực
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-gold)]" />
                </Link>

                <Link
                  href="/quiz"
                  prefetch={false}
                  className="group flex items-center gap-3 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-3 transition-colors hover:border-[var(--accent-gold)]/55"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                    <VeriduStarIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h5 className="font-display text-sm font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                      Đấu Trường Giáo Lý
                    </h5>
                    <p className="truncate font-serif text-[11px] text-[var(--text-muted)]">
                      Ôn tập trắc nghiệm cùng cộng đoàn
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-gold)]" />
                </Link>

                <Link
                  href="/thu-vien/tai-lieu"
                  prefetch={false}
                  className="group flex items-center gap-3 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-3 transition-colors hover:border-[var(--accent-gold)]/55"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                    <VeriduScrollIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h5 className="font-display text-sm font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                      Kho Slide &amp; Giáo Án PDF
                    </h5>
                    <p className="truncate font-serif text-[11px] text-[var(--text-muted)]">
                      Học liệu mục vụ miễn phí
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-gold)]" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
