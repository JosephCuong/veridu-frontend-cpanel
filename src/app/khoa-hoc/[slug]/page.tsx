import React, { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchCourseBySlug } from '@/lib/api';
import CoursePlayerClient from './CoursePlayerClient';

export const revalidate = 3600;
export const dynamicParams = true;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

const getCachedCourse = cache(async (slug: string) => {
  return fetchCourseBySlug(slug);
});

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCachedCourse(slug);

  if (!course) {
    return {
      title: 'Không tìm thấy khóa học | VERIDU',
    };
  }

  const cleanTitle = (course.title || 'Khóa học Giáo Lý & Thánh Kinh').replace(/<[^>]+>/g, '');
  const cleanDescription = (
    course.description ||
    `Khóa học Công giáo trực tuyến ${cleanTitle} trên hệ sinh thái VERIDU — học tập theo hành trình VIA · VERITAS · VITA.`
  )
    .replace(/<[^>]+>/g, '')
    .slice(0, 160);

  const ogDynamicUrl = `${SITE_URL}/api/og?title=${encodeURIComponent(cleanTitle)}&category=${encodeURIComponent(course.category || 'Khóa Học VERIDU')}&author=${encodeURIComponent(course.instructor_name || course.instructor || 'Ban Học Vụ VERIDU')}`;
  const ogImage = course.featured_image || course.thumbnail || ogDynamicUrl;
  const canonicalUrl = `${SITE_URL}/khoa-hoc/${course.slug}`;

  return {
    title: `${cleanTitle} | Khóa Học VERIDU`,
    description: cleanDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${cleanTitle} | Khóa Học VERIDU`,
      description: cleanDescription,
      url: canonicalUrl,
      siteName: 'VERIDU',
      locale: 'vi_VN',
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: cleanTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${cleanTitle} | Khóa Học VERIDU`,
      description: cleanDescription,
      images: [ogImage],
    },
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const course = await getCachedCourse(slug);

  if (!course) {
    notFound();
  }

  const cleanTitle = (course.title || '').replace(/<[^>]+>/g, '');
  const cleanDescription = (course.description || '').replace(/<[^>]+>/g, '');
  const canonicalUrl = `${SITE_URL}/khoa-hoc/${course.slug}`;

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: cleanTitle,
    description: cleanDescription,
    url: canonicalUrl,
    inLanguage: 'vi',
    isAccessibleForFree: true,
    educationalLevel: course.level || 'Phổ thông',
    provider: {
      '@type': 'Organization',
      name: 'VERIDU',
      sameAs: SITE_URL,
    },
    ...(course.instructor_name || course.instructor
      ? {
          author: {
            '@type': 'Person',
            name: course.instructor_name || course.instructor,
          },
        }
      : {}),
    ...(course.lessons && course.lessons.length > 0
      ? {
          syllabusSections: course.lessons.map((lesson, idx) => ({
            '@type': 'Syllabus',
            position: idx + 1,
            name: lesson.title,
            ...(lesson.description ? { description: lesson.description } : {}),
          })),
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <CoursePlayerClient initialCourse={course} initialSlug={course.slug} />
    </>
  );
}
