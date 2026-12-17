import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { DEFAULT_STORYBOOKS } from '@/lib/storybooksData';
import StorybookReaderClient from '@/components/StorybookReaderClient';

export const revalidate = 3600; // ISR 1h cache + on-demand revalidatePath on storybook save/delete

export async function generateStaticParams() {
  return DEFAULT_STORYBOOKS.map(book => ({
    slug: book.slug
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const fallback = DEFAULT_STORYBOOKS.find(b => b.slug === slug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';
  const pageUrl = `${siteUrl}/sach-tranh/${slug}`;

  try {
    const { data: dbBook } = await supabase
      .from('storybooks')
      .select('title, subtitle, description, cover_image')
      .eq('slug', slug)
      .single();

    const book = dbBook || fallback;
    if (!book) return { title: 'Sách Tranh Kinh Thánh' };

    const title = `${book.title} — Sách Tranh Kinh Thánh Thiếu Nhi`;
    const description = book.description || book.subtitle;

    return {
      title,
      description,
      alternates: {
        canonical: pageUrl,
      },
      openGraph: {
        title: `${title} | VERIDU`,
        description,
        url: pageUrl,
        siteName: 'VERIDU',
        locale: 'vi_VN',
        type: 'book',
        ...(book.cover_image ? { images: [{ url: book.cover_image }] } : {}),
      },
    };
  } catch (e) {
    if (!fallback) return { title: 'Sách Tranh Kinh Thánh' };
    const title = `${fallback.title} — Sách Tranh Kinh Thánh Thiếu Nhi`;
    const description = fallback.description || fallback.subtitle;
    return {
      title,
      description,
      alternates: {
        canonical: pageUrl,
      },
      openGraph: {
        title: `${title} | VERIDU`,
        description,
        url: pageUrl,
        siteName: 'VERIDU',
        locale: 'vi_VN',
        type: 'book',
      },
    };
  }
}

export default async function StorybookReaderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const fallback = DEFAULT_STORYBOOKS.find(b => b.slug === slug);

  let book = fallback;

  try {
    const { data: dbBook } = await supabase
      .from('storybooks')
      .select('*')
      .eq('slug', slug)
      .single();

    if (dbBook) {
      book = dbBook;
    }
  } catch (e) {}

  if (!book) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';
  const pageUrl = `${siteUrl}/sach-tranh/${slug}`;
  const pagesList = Array.isArray(book.pages_data) ? book.pages_data : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang Chủ', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Sách Tranh Kinh Thánh', item: `${siteUrl}/sach-tranh` },
          { '@type': 'ListItem', position: 3, name: book.title, item: pageUrl },
        ],
      },
      {
        '@type': 'Book',
        name: book.title,
        description: book.description || book.subtitle || '',
        url: pageUrl,
        inLanguage: 'vi',
        audience: { '@type': 'Audience', audienceType: 'Thiếu nhi & Gia đình Công giáo' },
        publisher: { '@type': 'Organization', name: 'VERIDU', url: siteUrl },
        ...(book.cover_image ? { image: book.cover_image } : {}),
        ...(pagesList.length > 0 ? { numberOfPages: pagesList.length } : {}),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans select-none">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StorybookReaderClient book={book} />
      {/* Accessible full-text transcript for screen readers & search indexing */}
      <article className="sr-only" aria-label={`Nội dung sách tranh ${book.title}`}>
        <h2>{book.title}</h2>
        {book.subtitle && <p>{book.subtitle}</p>}
        {book.description && <p>{book.description}</p>}
        {book.moral_lesson && <p>Bài học đức tin: {book.moral_lesson}</p>}
        {pagesList.map((p) => (
          <section key={p.page_number}>
            <h3>Trang {p.page_number}{p.caption ? ` — ${p.caption}` : ''}</h3>
            {p.text_script && <p>{p.text_script}</p>}
          </section>
        ))}
        {book.parent_guide?.family_prayer && (
          <p>Lời nguyện gia đình: {book.parent_guide.family_prayer}</p>
        )}
      </article>
    </div>
  );
}