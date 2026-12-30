import React from 'react';
import { Metadata } from 'next';
import { fetchCharacters } from '@/lib/api';
import CharacterExplorer from '@/components/CharacterExplorer';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
import {
  VeriduScrollIcon,
  VeriduScriptureIcon,
  VeriduCrownIcon,
} from '@/components/icons/VeriduIcons';

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Nhân Vật Kinh Thánh — Thư Viện Bách Khoa Cựu & Tân Ước',
  description:
    'Khám phá tiểu sử, niên biểu lịch sử, ý nghĩa thần học và các trích đoạn Kinh Thánh của các nhân vật then chốt trong Lịch sử Cứu Độ.',
  alternates: {
    canonical: `${SITE_URL}/nhan-vat`,
  },
  openGraph: {
    title: 'Nhân Vật Kinh Thánh | VERIDU',
    description:
      'Bản đồ nhân vật và bách khoa toàn thư đức tin Công giáo về các nhân vật Cựu Ước và Tân Ước.',
    url: `${SITE_URL}/nhan-vat`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default async function CharactersPage() {
  const characters = await fetchCharacters();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Trang Chủ',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Nhân Vật Kinh Thánh',
        item: `${SITE_URL}/nhan-vat`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)] transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.salvationHistory}
        artworkAlt="Con đường đá vôi xuyên qua vườn ô-liu cổ thụ Giu-đê"
        align="left"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Nhân Vật Kinh Thánh' },
        ]}
        eyebrow="LỊCH SỬ CỨU ĐỘ · HEILSGESCHICHTE"
        title="Nhân Vật"
        accentWord="Kinh Thánh"
        subtitle="“Khám phá hành trình đức tin, tiểu sử lịch sử và ý nghĩa thần học sâu sắc của các Tổ phụ, Ngôn sứ, Vua và các Thánh Tông đồ.”"
        stats={[
          {
            icon: <VeriduScrollIcon className="h-3.5 w-3.5" />,
            label: 'Cựu Ước & Tân Ước',
          },
          {
            icon: <VeriduScriptureIcon className="h-3.5 w-3.5" />,
            label: 'Trích dẫn Kinh Thánh phụng vụ',
          },
          {
            icon: <VeriduCrownIcon className="h-3.5 w-3.5" />,
            value: characters.length,
            label: 'hồ sơ tiểu sử',
          },
        ]}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <CharacterExplorer initialCharacters={characters} />
      </main>
    </div>
  );
}
