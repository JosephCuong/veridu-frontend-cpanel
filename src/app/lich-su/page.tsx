import React from 'react';
import type { Metadata } from 'next';
import SalvationTimeline from '@/components/SalvationTimeline';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Dòng Thời Gian Lịch Sử Cứu Độ — Cựu Ước & Tân Ước',
  description:
    'Khám phá tiến trình Lịch sử Cứu Độ qua 6 đại thời kỳ: từ Khởi Nguyên Sáng Tạo, Các Tổ Phụ, Xuất Hành, Các Vua & Ngôn Sứ đến Đức Kitô và Hội Thánh Sơ Khai.',
  alternates: {
    canonical: `${SITE_URL}/lich-su`,
  },
  openGraph: {
    title: 'Dòng Thời Gian Lịch Sử Cứu Độ | VERIDU',
    description:
      'Khám phá tiến trình Lịch sử Cứu Độ qua 6 đại thời kỳ từ Sáng Thế đến Hội Thánh Sơ Khai trên VERIDU.',
    url: `${SITE_URL}/lich-su`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function SalvationTimelinePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-16 font-sans text-[var(--text-main)] transition-colors duration-300">
      <EditorialPageHero
        variant="compact"
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Lịch Sử Cứu Độ' },
        ]}
        eyebrow="TIẾN TRÌNH LỊCH SỬ CỨU ĐỘ"
        title="Dòng Thời Gian"
        accentWord="Cứu Độ"
        subtitle="Hành trình Lịch sử Cứu Độ qua 6 đại thời kỳ: từ Khởi Nguyên Sáng Tạo, Các Tổ Phụ, Xuất Hành, Các Vua & Ngôn Sứ đến Đức Kitô và Hội Thánh Sơ Khai."
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <SalvationTimeline />
      </main>
    </div>
  );
}
