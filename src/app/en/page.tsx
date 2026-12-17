import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { supabase } from '@/lib/supabaseClient';
import { slugify } from '@/lib/slugHelper';
import { getGoogleDriveImageUrl } from '@/lib/driveHelper';
import {
  VeriduCrossIcon,
  VeriduScriptureIcon,
  VeriduScrollIcon,
} from '@/components/icons/VeriduIcons';
import { ArrowRight, BookOpen, Calendar, ChevronRight, Globe } from 'lucide-react';

export const revalidate = 3600; // ISR 1h cache + on-demand revalidatePath on publish/edit

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: {
    absolute: 'CRUX VERITATIS — Catholic Biblical Studies & Sacred Theology',
  },
  description:
    'An international Catholic academic portal dedicated to Sacred Scripture exegesis, Patristics, Dogmatic Theology, Biblical Archaeology, and Liturgical History.',
  alternates: {
    canonical: `${SITE_URL}/en`,
    languages: {
      'vi-VN': SITE_URL,
      'en-US': `${SITE_URL}/en`,
    },
  },
  openGraph: {
    title: 'CRUX VERITATIS — Catholic Biblical Studies & Sacred Theology',
    description:
      'Peer-informed Catholic Scripture studies, Ancient Near Eastern background, Patristics, and Sacred Theology.',
    url: `${SITE_URL}/en`,
    siteName: 'CRUX VERITATIS',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/images/og-default.jpg`,
        width: 1200,
        height: 630,
        alt: 'CRUX VERITATIS — Catholic Biblical Studies & Sacred Theology',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CRUX VERITATIS — Catholic Biblical Studies & Sacred Theology',
    description:
      'Catholic Biblical exegesis, Patristics, Dogmatic Theology, and Liturgical Studies.',
    images: [`${SITE_URL}/images/og-default.jpg`],
  },
};

interface EnglishTreatise {
  id: number;
  slug: string;
  enSlug: string;
  titleEn: string;
  excerptEn: string;
  category: string;
  authorName: string;
  featuredImage: string | null;
  publishedAt: string | null;
}

async function fetchEnglishTreatises(): Promise<EnglishTreatise[]> {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('id, slug, title_en, excerpt_en, content_en, category, author_name, featured_image, published_at, created_at')
      .eq('status', 'published')
      .not('title_en', 'is', null)
      .not('content_en', 'is', null)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data
      .filter(
        (p: any) =>
          typeof p.title_en === 'string' &&
          p.title_en.trim().length > 0 &&
          typeof p.content_en === 'string' &&
          p.content_en.trim().length > 0
      )
      .map((p: any) => {
        const cleanTitle = p.title_en.replace(/<[^>]+>/g, '').trim();
        const enSlug = slugify(cleanTitle) || p.slug;
        const cleanExcerpt = (p.excerpt_en || '')
          .replace(/<[^>]+>/g, '')
          .trim() || 'In-depth Catholic theological and exegetical study published on CRUX VERITATIS.';
        const rawThumb = p.featured_image || null;
        const featuredImage = rawThumb
          ? rawThumb.includes('drive.google.com')
            ? getGoogleDriveImageUrl(rawThumb, 900)
            : rawThumb
          : null;

        return {
          id: p.id,
          slug: p.slug,
          enSlug,
          titleEn: cleanTitle,
          excerptEn: cleanExcerpt,
          category: p.category || 'Biblical Exegesis',
          authorName: p.author_name || 'VERIDU Academic Desk',
          featuredImage,
          publishedAt: p.published_at || p.created_at || null,
        };
      });
  } catch (err) {
    console.error('[EnglishLandingPage] Failed to load English treatises:', err);
    return [];
  }
}

export default async function EnglishLandingPage() {
  const treatises = await fetchEnglishTreatises();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'VERIDU', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'CRUX VERITATIS (English)', item: `${SITE_URL}/en` },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: 'CRUX VERITATIS — Catholic Biblical Studies & Sacred Theology',
        url: `${SITE_URL}/en`,
        inLanguage: 'en',
        description:
          'Scholarly Catholic essays and exegetical treatises on Sacred Scripture, Ancient Near Eastern archaeology, Patristics, and Liturgy.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: treatises.length,
          itemListElement: treatises.map((t, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: t.titleEn,
            url: `${SITE_URL}/en/${t.enSlug}`,
          })),
        },
      },
    ],
  };

  return (
    <main
      lang="en"
      className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-amber-500 selection:text-slate-950 flex flex-col font-sans transition-colors duration-300 pt-24 sm:pt-28 md:pt-32 pb-20"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Header */}
      <section className="relative overflow-hidden py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-card)]/60 bg-gradient-to-b from-amber-500/8 via-transparent to-transparent">
        <div className="max-w-5xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-serif font-bold uppercase tracking-widest">
            <VeriduCrossIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>CRUX VERITATIS · INTERNATIONAL SCHOLARLY EDITION</span>
          </div>

          <h1 className="font-serif font-black text-3xl sm:text-5xl lg:text-6xl text-[var(--text-main)] tracking-tight leading-tight">
            Catholic Biblical Studies &amp; Sacred Theology
          </h1>

          <p className="font-serif italic text-base sm:text-lg text-[var(--text-muted)] max-w-3xl mx-auto leading-relaxed">
            &ldquo;Ignorance of Scripture is ignorance of Christ.&rdquo; — St. Jerome. Explore multi-layered exegetical monographs grounded in the Magisterium, the Catechism of the Catholic Church, Patristic tradition, and Ancient Near Eastern archaeology.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#treatises"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-serif font-bold text-sm shadow-md transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse {treatises.length} English Treatises</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--bg-card)] hover:border-amber-500/60 border border-[var(--border-card)] text-[var(--text-main)] font-serif font-bold text-sm shadow-sm transition-all"
            >
              <Globe className="w-4 h-4 text-amber-500" />
              <span>Vietnamese Edition (VERIDU)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Treatises Catalog */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 w-full flex-1">
        <section id="treatises" aria-labelledby="english-treatises-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-card)] pb-4">
            <div className="space-y-1">
              <h2
                id="english-treatises-heading"
                className="font-serif font-black text-2xl sm:text-3xl text-[var(--text-main)] flex items-center gap-2.5"
              >
                <VeriduScriptureIcon className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                <span>Published Theological &amp; Exegetical Treatises</span>
              </h2>
              <p className="text-sm text-[var(--text-muted)] font-serif">
                Full-length English editions with historical-critical apparatus, typological Christology, and Magisterial references.
              </p>
            </div>
            <span className="text-xs font-serif font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {treatises.length} Monographs Available
            </span>
          </div>

          {treatises.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {treatises.map((item) => (
                <article
                  key={item.id}
                  className="group rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
                >
                  {item.featuredImage && (
                    <Link href={`/en/${item.enSlug}`} prefetch={false} className="block relative h-48 overflow-hidden bg-stone-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.featuredImage}
                        alt={item.titleEn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </Link>
                  )}

                  <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 font-serif font-bold">
                          {item.category}
                        </span>
                        {item.publishedAt && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(item.publishedAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif font-bold text-lg text-[var(--text-main)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug">
                        <Link href={`/en/${item.enSlug}`} prefetch={false}>
                          {item.titleEn}
                        </Link>
                      </h3>

                      <p className="text-sm text-[var(--text-muted)] leading-relaxed line-clamp-3">
                        {item.excerptEn}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-card)] flex items-center justify-between text-xs">
                      <span className="font-serif text-[var(--text-muted)] truncate">{item.authorName}</span>
                      <Link
                        href={`/en/${item.enSlug}`}
                        prefetch={false}
                        className="inline-flex items-center gap-1 font-serif font-bold text-amber-600 dark:text-amber-400 hover:underline shrink-0"
                      >
                        <span>Read Treatise</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-10 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] text-center text-[var(--text-muted)]">
              English scholarly editions are currently being prepared.
            </div>
          )}
        </section>

        {/* Core Study Pillars */}
        <section aria-labelledby="research-pillars-heading" className="space-y-5">
          <h2
            id="research-pillars-heading"
            className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)] flex items-center gap-2.5"
          >
            <VeriduScrollIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span>Explore the CRUX VERITATIS Research Ecosystem</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/kinh-thanh"
              prefetch={false}
              className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 transition-all space-y-2"
            >
              <h3 className="font-serif font-bold text-base text-[var(--text-main)]">73-Book Catholic Bible</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Complete Old &amp; New Testament canon with parallel study and chapter cross-references.
              </p>
            </Link>
            <Link
              href="/giao-ly"
              prefetch={false}
              className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 transition-all space-y-2"
            >
              <h3 className="font-serif font-bold text-base text-[var(--text-main)]">Catechism (CCC 1–2865)</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Four Pillars of Catholic Doctrine structured for theological reference and study.
              </p>
            </Link>
            <Link
              href="/ban-do"
              prefetch={false}
              className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 transition-all space-y-2"
            >
              <h3 className="font-serif font-bold text-base text-[var(--text-main)]">Biblical Geography Map</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Interactive archaeological atlas of Holy Land sites from Sinai to Jerusalem and Rome.
              </p>
            </Link>
            <Link
              href="/nhan-vat"
              prefetch={false}
              className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 transition-all space-y-2"
            >
              <h3 className="font-serif font-bold text-base text-[var(--text-main)]">Biblical Figures Wiki</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Biographical and typological profiles of patriarchs, prophets, apostles, and saints.
              </p>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
