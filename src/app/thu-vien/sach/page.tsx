import React from 'react';
import { fetchLibraryItems } from '@/lib/api';
import BookshelfClient from './BookshelfClient';

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export default async function BookLibraryPage() {
  const initialBooks = await fetchLibraryItems('book', 'all');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang Chủ', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Thư Viện', item: `${SITE_URL}/thu-vien` },
          { '@type': 'ListItem', position: 3, name: 'Tủ Sách Công Giáo', item: `${SITE_URL}/thu-vien/sach` },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: 'Tủ Sách Công Giáo — Kinh Thánh, Thần Học & Linh Đạo',
        url: `${SITE_URL}/thu-vien/sach`,
        inLanguage: 'vi',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: initialBooks.length,
          itemListElement: initialBooks.map((book, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: book.title,
            url: `${SITE_URL}/thu-vien/sach/${book.slug}`,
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
      <BookshelfClient initialBooks={initialBooks} />
    </>
  );
}
