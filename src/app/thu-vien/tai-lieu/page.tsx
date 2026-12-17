import React from 'react';
import { fetchLibraryItems } from '@/lib/api';
import DocumentsClient from './DocumentsClient';

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export default async function DocumentsLibraryPage() {
  const initialDocs = await fetchLibraryItems('document', 'all');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang Chủ', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Thư Viện', item: `${SITE_URL}/thu-vien` },
          { '@type': 'ListItem', position: 3, name: 'Kho Tài Liệu Công Giáo', item: `${SITE_URL}/thu-vien/tai-lieu` },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: 'Kho Tài Liệu Giáo Lý, Văn Kiện & Phụng Vụ Công Giáo',
        url: `${SITE_URL}/thu-vien/tai-lieu`,
        inLanguage: 'vi',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: initialDocs.length,
          itemListElement: initialDocs.map((doc, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: doc.title,
            url: `${SITE_URL}/thu-vien/tai-lieu/${doc.slug}`,
          })),
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DocumentsClient initialDocs={initialDocs} />
    </>
  );
}
