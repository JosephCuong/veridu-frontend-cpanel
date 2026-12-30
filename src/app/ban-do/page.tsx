import React from 'react';
import { Metadata } from 'next';
import BibleMap from '@/components/BibleMap';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
import { MapPin, Globe, Scroll } from 'lucide-react';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Bản Đồ Kinh Thánh & Địa Danh Thánh Địa',
  description:
    'Khám phá bản đồ số tương tác về các địa danh lịch sử Cựu Ước, Tân Ước và hành trình truyền giáo của các Tông đồ trên Thánh Địa.',
  alternates: {
    canonical: `${SITE_URL}/ban-do`,
  },
  openGraph: {
    title: 'Bản Đồ Kinh Thánh Tương Tác | VERIDU',
    description:
      'Trực quan hóa địa lý Thánh Địa với tọa độ GPS thực tế, bối cảnh khảo cổ học và trích đoạn Kinh Thánh.',
    url: `${SITE_URL}/ban-do`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
    images: [{ url: ARCHIVE_HERO_BANNERS.holyLand }],
  },
};

export default function BibleMapPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-16 font-sans text-[var(--text-main)] transition-colors duration-300">
      <EditorialPageHero
        variant="compact"
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Bản Đồ Kinh Thánh' },
        ]}
        eyebrow="ĐỊA LÝ THÁNH & KHẢO CỔ KINH THÁNH"
        title="Bản Đồ"
        accentWord="Kinh Thánh"
        subtitle="Từ Sa mạc Sinai, Đất Hứa Canaan, Thánh Đô Giê-ru-sa-lem đến hành trình truyền giáo của các Tông Đồ."
        actions={
          <div className="flex flex-wrap items-center gap-2 font-sans text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Tọa độ GPS thực tế
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1">
              <Globe className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Địa hình · Vệ tinh
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1">
              <Scroll className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Liên kết Kinh Thánh
            </span>
          </div>
        }
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <BibleMap />
      </main>
    </div>
  );
}
