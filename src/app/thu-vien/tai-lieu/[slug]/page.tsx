import React, { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { fetchLibraryItems, LibraryItem } from '@/lib/api';
import DocumentDetailClient from './DocumentDetailClient';

export const revalidate = 3600;
export const dynamicParams = true;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

const getDocumentBySlug = cache(async (slug: string): Promise<LibraryItem | null> => {
  const { data, error } = await supabase
    .from('library_items')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    author: data.author,
    category: data.category,
    item_type: data.item_type || 'document',
    format: data.format || 'PDF',
    pages_count: data.pages_count || 0,
    file_size_label: data.file_size_label || '',
    file_url: data.file_url || '',
    drive_file_id: data.drive_file_id || '',
    google_slide_id: data.google_slide_id || '',
    cover_image_url: data.cover_image_url || '',
    cover_bg_gradient: data.cover_bg_gradient || 'from-amber-600 to-amber-950',
    description: data.description || '',
    full_summary_html: data.full_summary_html || '',
    attachments: data.attachments || [],
    table_of_contents: data.table_of_contents || [],
    allow_read_online: data.allow_read_online !== false,
    download_permission_level: data.download_permission_level || 'member',
    view_count: data.view_count || 0,
    download_count: data.download_count || 0,
    created_at: data.created_at,
  };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getDocumentBySlug(slug);

  if (!item) {
    return { title: 'Không tìm thấy tài liệu' };
  }

  const pageUrl = `${SITE_URL}/thu-vien/tai-lieu/${item.slug}`;
  const description = (
    item.description ||
    `Tra cứu và tải tài liệu Công giáo "${item.title}" (${item.author || 'VERIDU'}) tại Kho Tài Liệu Giáo Lý & Phụng Vụ VERIDU.`
  )
    .replace(/<[^>]+>/g, '')
    .slice(0, 160);
  const ogImage =
    item.cover_image_url ||
    `${SITE_URL}/api/og?title=${encodeURIComponent(item.title)}&category=${encodeURIComponent('Tài Liệu Công Giáo')}&author=${encodeURIComponent(item.author || 'VERIDU')}`;

  return {
    title: `${item.title} — Kho Tài Liệu`,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${item.title} | Kho Tài Liệu VERIDU`,
      description,
      url: pageUrl,
      siteName: 'VERIDU',
      locale: 'vi_VN',
      type: 'article',
      images: [{ url: ogImage, width: 1200, height: 630, alt: item.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${item.title} | Kho Tài Liệu VERIDU`,
      description,
      images: [ogImage],
    },
  };
}

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getDocumentBySlug(slug);

  if (!item) {
    notFound();
  }

  const normalizedType = String(item.item_type || '').toLowerCase();
  if (normalizedType === 'book' || normalizedType === 'sach') {
    permanentRedirect(`/thu-vien/sach/${item.slug}`);
  }

  const related = await fetchLibraryItems('document', item.category);
  const relatedItems = related.filter((r) => r.slug !== item.slug).slice(0, 4);
  const pageUrl = `${SITE_URL}/thu-vien/tai-lieu/${item.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang Chủ', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Kho Tài Liệu', item: `${SITE_URL}/thu-vien/tai-lieu` },
          { '@type': 'ListItem', position: 3, name: item.title, item: pageUrl },
        ],
      },
      {
        '@type': 'DigitalDocument',
        name: item.title,
        author: { '@type': 'Person', name: item.author || 'Ban Học Vụ VERIDU' },
        description: (item.description || '').replace(/<[^>]+>/g, ''),
        url: pageUrl,
        inLanguage: 'vi',
        encodingFormat: item.format || 'PDF',
        ...(item.cover_image_url ? { image: item.cover_image_url } : {}),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DocumentDetailClient initialItem={item} initialRelatedItems={relatedItems} />
    </>
  );
}
