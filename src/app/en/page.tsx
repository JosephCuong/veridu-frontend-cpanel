import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { supabase } from '@/lib/supabaseClient';
import { slugify } from '@/lib/slugHelper';
import { getGoogleDriveImageUrl } from '@/lib/driveHelper';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialSectionHeader from '@/components/editorial/EditorialSectionHeader';
import { VeriduArchMedallion } from '@/components/icons/VeriduArchOrnaments';
import {
  VeriduScriptureIcon,
  VeriduKeysIcon,
  VeriduScrollIcon,
  VeriduCrossIcon,
} from '@/components/icons/VeriduIcons';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';
import VeriduPlaceholder from '@/components/VeriduPlaceholder';
import { ArrowRight, BookOpen, Calendar, ChevronRight, Globe } from 'lucide-react';

export const revalidate = 3600;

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

const CATEGORY_EN_MAP: Array<[RegExp, string]> = [
  [/kinh\s*thánh/i, 'Sacred Scripture'],
  [/suy\s*niệm/i, 'Spirituality'],
  [/phụng\s*vụ/i, 'Sacred Liturgy'],
  [/thần\s*học/i, 'Sacred Theology'],
  [/các\s*thánh|giáo\s*phụ/i, 'Saints & Patristics'],
  [/giáo\s*lý/i, 'Catholic Doctrine'],
  [/lịch\s*sử/i, 'Church History'],
  [/khảo\s*cổ/i, 'Biblical Archaeology'],
  [/giáo\s*luật/i, 'Canon Law'],
];

function mapCategoryToEnglish(raw?: string | null): string {
  if (!raw || !raw.trim()) return 'Biblical Exegesis';
  const trimmed = raw.trim();
  for (const [re, label] of CATEGORY_EN_MAP) {
    if (re.test(trimmed)) return label;
  }
  return trimmed;
}

const EN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatDateEn(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const vn = new Date(d.getTime() + 7 * 3600_000);
  return `${EN_MONTHS_SHORT[vn.getUTCMonth()]} ${vn.getUTCDate()}, ${vn.getUTCFullYear()}`;
}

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
      .select(
        'id, slug, title_en, excerpt_en, content_en, category, author_name, featured_image, published_at, created_at'
      )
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
        const cleanExcerpt =
          (p.excerpt_en || '').replace(/<[^>]+>/g, '').trim() ||
          'In-depth Catholic theological and exegetical study published on CRUX VERITATIS.';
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
          category: mapCategoryToEnglish(p.category),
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

const RESEARCH_PILLARS = [
  {
    title: '73-Book Catholic Bible',
    desc: 'Complete Old & New Testament canon with parallel study and chapter cross-references.',
    href: '/kinh-thanh',
    icon: VeriduScriptureIcon,
  },
  {
    title: 'Catechism (CCC 1–2865)',
    desc: 'Four Pillars of Catholic Doctrine structured for theological reference and study.',
    href: '/giao-ly',
    icon: VeriduKeysIcon,
  },
  {
    title: 'Biblical Geography Map',
    desc: 'Interactive archaeological atlas of Holy Land sites from Sinai to Jerusalem and Rome.',
    href: '/ban-do',
    icon: VeriduCrossIcon,
  },
  {
    title: 'Biblical Figures Wiki',
    desc: 'Biographical and typological profiles of patriarchs, prophets, apostles, and saints.',
    href: '/nhan-vat',
    icon: VeriduScrollIcon,
  },
];

export default async function EnglishLandingPage() {
  const treatises = await fetchEnglishTreatises();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'VERIDU', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'CRUX VERITATIS (English)',
            item: `${SITE_URL}/en`,
          },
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
      className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)] transition-colors duration-300"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.english}
        artworkAlt="Sunlit Catholic monastic abbey library and illuminated theological manuscripts"
        align="left"
        showWave
        breadcrumb={[
          { label: 'VERIDU', href: '/' },
          { label: 'CRUX VERITATIS (English)' },
        ]}
        eyebrow="CRUX VERITATIS · INTERNATIONAL SCHOLARLY EDITION"
        title="Catholic Biblical Studies"
        accentWord="& Sacred Theology"
        subtitle="“Ignorance of Scripture is ignorance of Christ.” — St. Jerome. Explore multi-layered exegetical monographs grounded in the Magisterium, the Catechism of the Catholic Church, Patristic tradition, and Ancient Near Eastern archaeology."
        actions={
          <>
            <a
              href="#treatises"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-3 font-sans text-xs font-medium tracking-wide text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)] sm:text-sm"
            >
              <BookOpen className="h-4 w-4" />
              <span>Browse {treatises.length} English Treatises</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-6 py-3 font-sans text-xs font-medium text-[var(--text-main)] backdrop-blur-sm transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)] sm:text-sm"
            >
              <Globe className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>Vietnamese Edition (VERIDU)</span>
            </Link>
          </>
        }
      />

      {/* ── MAIN TREATISES CATALOG ── */}
      <div className="mx-auto w-full max-w-7xl flex-1 space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <section id="treatises" aria-labelledby="english-treatises-heading" className="space-y-8">
          <EditorialSectionHeader
            align="split"
            eyebrow={`${treatises.length} MONOGRAPHS AVAILABLE`}
            title="Published Theological Treatises"
            subtitle="Full-length English editions with historical-critical apparatus, typological Christology, and Magisterial references."
          />

          {treatises.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {treatises.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_8px_28px_-14px_rgba(44,42,38,0.12)] transition-all duration-300 hover:border-[var(--accent-gold)]/55 hover:shadow-[0_18px_38px_-16px_rgba(44,42,38,0.18)]"
                >
                  <Link
                    href={`/en/${item.enSlug}`}
                    prefetch={false}
                    className="relative block h-48 overflow-hidden bg-[var(--bg-surface)]"
                  >
                    {item.featuredImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.featuredImage}
                        alt={item.titleEn}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <VeriduPlaceholder
                        categoryHint={`${item.category} ${item.titleEn}`}
                        alt={item.titleEn}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between space-y-4 p-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                        <span className="rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] px-2.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-gold-text)]">
                          {item.category}
                        </span>
                        {item.publishedAt && (
                          <span className="inline-flex items-center gap-1 font-serif text-[11px]">
                            <Calendar className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                            {formatDateEn(item.publishedAt)}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-xl font-medium leading-snug text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                        <Link href={`/en/${item.enSlug}`} prefetch={false}>
                          {item.titleEn}
                        </Link>
                      </h3>

                      <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-3 sm:text-sm">
                        {item.excerptEn}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border-card)] pt-3 text-xs">
                      <span className="truncate font-serif text-[var(--text-muted)]">
                        {item.authorName}
                      </span>
                      <Link
                        href={`/en/${item.enSlug}`}
                        prefetch={false}
                        className="inline-flex shrink-0 items-center gap-1 font-sans text-xs font-medium text-[var(--accent-gold-text)] hover:underline"
                      >
                        <span>Read Treatise</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-10 text-center font-serif text-[var(--text-muted)]">
              English scholarly editions are currently being prepared.
            </div>
          )}
        </section>

        {/* ── CORE STUDY PILLARS (ARCH-FRAMED) ── */}
        <section aria-labelledby="research-pillars-heading" className="space-y-8">
          <EditorialSectionHeader
            align="center"
            crestVariant="cross"
            eyebrow="RESEARCH ECOSYSTEM"
            title="Explore Crux Veritatis"
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RESEARCH_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.href}
                  href={pillar.href}
                  prefetch={false}
                  className="group space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center shadow-[0_6px_22px_-14px_rgba(44,42,38,0.12)] transition-all hover:border-[var(--accent-gold)]/55"
                >
                  <VeriduArchMedallion>
                    <Icon className="h-7 w-7" />
                  </VeriduArchMedallion>
                  <h3 className="font-display text-lg font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                    {pillar.title}
                  </h3>
                  <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)]">
                    {pillar.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
