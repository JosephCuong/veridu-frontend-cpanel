import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';
import { resolveMediaUrl } from '@/lib/driveHelper';
import { DEFAULT_STORYBOOKS } from '@/lib/storybooksData';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialSectionHeader from '@/components/editorial/EditorialSectionHeader';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
import { VeriduStarIcon } from '@/components/icons/VeriduIcons';
import { Volume2, Award, Moon, ArrowRight, Tv } from 'lucide-react';

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata = {
  title: 'Sách Tranh Kinh Thánh Thiếu Nhi & Gia Đình',
  description:
    'Kho sách tranh Kinh Thánh nghệ thuật tương tác dành cho thiếu nhi, giáo lý viên và gia đình. Tích hợp giọng đọc truyền cảm, nhạc nền du dương, lật sách 3D và câu đố đức tin vui nhộn.',
  alternates: {
    canonical: `${SITE_URL}/sach-tranh`,
  },
  openGraph: {
    title: 'Sách Tranh Kinh Thánh Thiếu Nhi & Gia Đình | VERIDU',
    description:
      'Kho sách tranh Kinh Thánh nghệ thuật tương tác dành cho thiếu nhi, giáo lý viên và gia đình trên VERIDU.',
    url: `${SITE_URL}/sach-tranh`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default async function StorybooksLibraryPage() {
  let storybooks = DEFAULT_STORYBOOKS;

  try {
    const { data: dbBooks } = await supabase
      .from('storybooks')
      .select('*')
      .order('id', { ascending: true });

    if (dbBooks && dbBooks.length > 0) {
      storybooks = dbBooks;
    }
  } catch {}

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)] transition-colors duration-300">
      {/* ── 1. BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.storybooks}
        artworkAlt="Đồi Bê-lem, rặng ô-liu và đàn chiên trắng vẽ màu nước cổ điển"
        align="left"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Sách Tranh' },
        ]}
        eyebrow="SÁCH TRANH THIẾU NHI CÔNG GIÁO"
        title="Chuyện Kinh Thánh"
        accentWord="Qua Tranh Vẽ"
        subtitle="Mở ra thế giới Lời Chúa sống động và hiền hòa qua từng trang sách tranh 3D lật trang chân thực, tích hợp giọng đọc diễn cảm, nhạc nền thánh thiêng và câu đố đức tin."
        stats={[
          {
            icon: <Volume2 className="h-3.5 w-3.5" />,
            label: 'Giọng đọc diễn cảm',
          },
          {
            icon: <Moon className="h-3.5 w-3.5" />,
            label: 'Chế độ ru ngủ',
          },
          {
            icon: <Award className="h-3.5 w-3.5" />,
            label: 'Mini-Quiz đức tin',
          },
        ]}
      />

      {/* ── 2. STORYBOOKS GRID ── */}
      <section className="mx-auto w-full max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="split"
          eyebrow={`${storybooks.length} TÁC PHẨM TUYỂN CHỌN`}
          title="Danh Mục Sách Tranh Nổi Bật"
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {storybooks.map((book) => (
            <article
              key={book.id}
              className="group flex flex-col overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] transition-all duration-300 hover:border-[var(--accent-gold)]/55 hover:shadow-[0_18px_38px_-16px_rgba(44,42,38,0.18)]"
            >
              <Link
                href={`/sach-tranh/${book.slug}`}
                prefetch={false}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface)]"
              >
                <Image
                  src={resolveMediaUrl(
                    book.cover_image || '/storybooks/cong-trinh-sang-tao/page_1.webp',
                    'image'
                  )}
                  alt={book.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-0.5 font-sans text-[10px] font-medium text-[#E5C98B] backdrop-blur-md">
                    <Volume2 className="h-3 w-3" /> Audio
                  </span>
                  {(book.youtube_video_id || book.youtube_url) && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-0.5 font-sans text-[10px] font-medium text-rose-200 backdrop-blur-md">
                      <Tv className="h-3 w-3" /> Video
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-0.5 font-sans text-[10px] font-medium text-emerald-200 backdrop-blur-md">
                    <Award className="h-3 w-3" /> Quiz
                  </span>
                </div>

                <div className="absolute bottom-3 right-3">
                  <span className="rounded-full bg-[var(--cta-primary-bg)] px-3 py-1 font-sans text-[10px] font-semibold text-[var(--cta-primary-fg)] shadow-md">
                    {book.target_age || '4-10 tuổi'}
                  </span>
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between space-y-4 p-6">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 font-serif text-[11px] text-[var(--text-muted)]">
                    <span className="rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] px-2.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-gold-text)]">
                      {book.testament === 'old_testament' ? 'Cựu Ước' : 'Tân Ước'}
                    </span>
                    <span>· {book.total_pages || 10} trang tranh</span>
                    <span>· ~5 phút đọc</span>
                  </div>

                  <Link href={`/sach-tranh/${book.slug}`} prefetch={false}>
                    <h3 className="font-display text-xl font-medium leading-snug text-[var(--text-main)] transition-colors line-clamp-2 group-hover:text-[var(--accent-gold-text)]">
                      {book.title}
                    </h3>
                  </Link>

                  <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2 sm:text-sm">
                    {book.description || book.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-card)] pt-4">
                  <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium text-[var(--accent-gold-text)]">
                    <VeriduStarIcon className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> +50 Faith XP
                  </span>

                  <Link
                    href={`/sach-tranh/${book.slug}`}
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cta-primary-bg)] px-5 py-2 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
                  >
                    <span>Đọc Ngay</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
