'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CheckCircle2, Clock, Gift, Play } from 'lucide-react';
import {
  VeriduChaliceIcon,
  VeriduChiRhoIcon,
  VeriduCrossIcon,
  VeriduEmblemIcon,
  VeriduScriptureIcon,
  VeriduStarIcon,
} from '@/components/icons/VeriduIcons';
import {
  VeriduCloudWaveDivider,
  VeriduEditorialFlourish,
} from '@/components/icons/VeriduArchOrnaments';
import EditorialSectionHeader from '@/components/editorial/EditorialSectionHeader';
import ArchRealmStrip from '@/components/editorial/ArchRealmStrip';
import SanctuaryFeatureCard from '@/components/editorial/SanctuaryFeatureCard';
import ArticleCarousel from '@/components/ArticleCarousel';
import AdventSeasonSection from '@/components/AdventSeasonSection';
import ChristmasSeasonSection from '@/components/ChristmasSeasonSection';
import { LANDING_MEDIA_CONFIG } from '@/config/landingMediaConfig';
import {
  ACTIVE_LITURGICAL_SEASON,
  ActiveLiturgicalSeason,
  CHRISTMAS_HERO_CONFIG,
  MARIAN_NEW_YEAR_CONFIG,
  AdventShowcaseItem,
} from '@/config/liturgicalSeasonConfig';

interface EditorialLandingHomeProps {
  courses: any[];
  homepageData: any;
  embedUrl: string | null;
  adventItems?: AdventShowcaseItem[];
  activeSeason?: ActiveLiturgicalSeason;
  currentAdventWeekIndex?: number;
  currentChristmasFeastIndex?: number;
}

const OCULUS_BADGE_POSITIONS = [
  'left-[32.6%] top-[31.8%]',
  'left-[68.5%] top-[31.8%]',
  'left-[32.6%] top-[67.7%]',
  'left-[68.5%] top-[67.7%]',
];

export default function EditorialLandingHome({
  homepageData,
  adventItems = [],
  activeSeason = ACTIVE_LITURGICAL_SEASON,
  currentAdventWeekIndex,
  currentChristmasFeastIndex,
}: EditorialLandingHomeProps) {
  const config = LANDING_MEDIA_CONFIG;
  const isChristmas = activeSeason === 'christmas';

  const [heroCountdown, setHeroCountdown] = useState<{
    ready: boolean;
    isArrived: boolean;
    text: string;
  }>({ ready: false, isArrived: false, text: '--:--:--' });

  useEffect(() => {
    if (!isChristmas) return;
    const xmasMs = new Date(CHRISTMAS_HERO_CONFIG.targetIsoUtc).getTime();
    const marianMs = new Date(MARIAN_NEW_YEAR_CONFIG.targetIsoUtc).getTime();
    const update = () => {
      const now = Date.now();
      const activeTarget = now < xmasMs ? xmasMs : marianMs;
      const diff = activeTarget - now;
      if (diff <= 0) {
        setHeroCountdown({ ready: true, isArrived: true, text: '' });
        return;
      }
      const total = Math.floor(diff / 1000);
      const d = Math.floor(total / 86400);
      const h = String(Math.floor((total % 86400) / 3600)).padStart(2, '0');
      const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
      const s = String(total % 60).padStart(2, '0');
      const text = d > 0 ? `${d} ngày ${h}:${m}:${s}` : `${h}:${m}:${s}`;
      setHeroCountdown({ ready: true, isArrived: false, text });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [isChristmas]);

  const renderBadgeIcon = (name: string, className: string) => {
    switch (name) {
      case 'cross':
        return <VeriduCrossIcon className={className} />;
      case 'book':
        return <VeriduScriptureIcon className={className} />;
      case 'award':
        return <VeriduChiRhoIcon className={className} />;
      case 'church':
        return <VeriduChaliceIcon className={className} />;
      case 'user':
        return <VeriduEmblemIcon className={className} />;
      default:
        return <VeriduCrossIcon className={className} />;
    }
  };

  return (
    <div className="flex w-full flex-col overflow-x-clip bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-[var(--accent-gold)] selection:text-[#12100C]">
      {/* ══════════════════════════════════════════════════════════════════════════
          1. HERO — "THÀNH ĐÔ CHÂN LÝ" (CIVITAS VERITATIS · FANTASY KINGDOM DNA)
         ══════════════════════════════════════════════════════════════════════════ */}
      <section className="relative flex w-full flex-col justify-between overflow-hidden bg-[var(--bg-main)] pt-16 sm:pt-[72px] md:min-h-[82vh] supports-[height:100dvh]:md:min-h-[82dvh] md:max-h-[920px] lg:min-h-[88vh] supports-[height:100dvh]:lg:min-h-[88dvh]">
        {/* Desktop Painterly Background Artwork (zero wasted download on mobile) */}
        <div className="pointer-events-none absolute inset-0 hidden md:block">
          <picture className="absolute inset-0 block h-full w-full dark:hidden">
            <source media="(min-width: 768px)" srcSet={config.hero.lightArtworkUrl} />
            <img
              src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              alt="Thành Đô Chân Lý — Vương Cung Thánh Đường trắng trên đồi mây bình minh"
              width={1344}
              height={756}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-[70%_center]"
            />
          </picture>
          <picture className="absolute inset-0 hidden h-full w-full dark:block">
            <source media="(min-width: 768px)" srcSet={config.hero.darkArtworkUrl} />
            <img
              src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              alt="Thánh Đường Đêm — Vương Cung Thánh Đường tỏa sáng vàng ấm giữa trời đêm"
              width={1344}
              height={756}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-[70%_center]"
            />
          </picture>
          <div
            className="absolute inset-y-0 left-0 w-[56%] bg-gradient-to-r from-[var(--bg-main)]/85 via-[var(--bg-main)]/35 to-transparent"
            aria-hidden="true"
          />
          <div
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[var(--bg-main)]/65 to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Left Editorial Typography Column */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-5 pb-4 pt-10 sm:px-8 md:pb-24 md:pt-14 lg:px-14 lg:pb-28 xl:px-16">
          <div className="max-w-lg space-y-5 sm:space-y-6 lg:max-w-xl">
            <div className="flex items-center gap-3.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-main)]/85">
                {isChristmas ? 'MÙA GIÁNG SINH · 2026' : config.hero.eyebrow}
              </span>
              <span className="h-px w-12 bg-[var(--accent-gold)]/70" aria-hidden="true" />
            </div>

            <h1
              className="font-display font-medium leading-[1.06] tracking-tight text-[var(--text-main)]"
              style={{ fontSize: 'clamp(2.45rem, 1.5rem + 3.4vw, 4.7rem)' }}
            >
              <span className="sr-only">
                VERIDU — Nền Tảng Học Tập, Giáo Lý &amp; Kinh Thánh Công Giáo:{' '}
              </span>
              <span className="block">{config.hero.titleLead}</span>
              <span className="relative inline-block pr-8 italic font-normal text-[var(--accent-gold)] sm:pr-12">
                {config.hero.titleAccent}
                <VeriduEditorialFlourish className="absolute -right-2 -top-3 h-14 w-44 sm:-right-4 sm:-top-5 sm:h-20 sm:w-64" />
              </span>
            </h1>

            <p className="max-w-md font-serif text-[15px] italic leading-relaxed text-[var(--text-muted)] sm:text-[17px]">
              {config.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={isChristmas ? '/kinh-thanh/lu-ca/2' : config.hero.primaryCta.href}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[var(--cta-primary-bg)] px-7 py-3 text-sm font-medium text-[var(--cta-primary-fg)] shadow-[0_10px_24px_-12px_rgba(35,31,27,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--cta-primary-hover)]"
              >
                {isChristmas ? (
                  <Play className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                <span>{isChristmas ? 'Tin Mừng Giáng Sinh' : config.hero.primaryCta.text}</span>
              </Link>

              <Link
                href={isChristmas ? MARIAN_NEW_YEAR_CONFIG.giveawayHref : config.hero.secondaryCta.href}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--text-main)]/35 bg-[var(--bg-main)]/65 px-7 py-3 text-sm font-medium text-[var(--text-main)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:bg-[var(--nav-pill-active)]/70"
              >
                {isChristmas && <Gift className="h-3.5 w-3.5 text-[var(--accent-gold)]" />}
                <span>{isChristmas ? 'Đố Vui 01/01 Nhận Quà' : config.hero.secondaryCta.text}</span>
              </Link>
            </div>

            {isChristmas && (
              <div className="flex min-h-[44px] items-center pt-2">
                <Link
                  href={MARIAN_NEW_YEAR_CONFIG.giveawayHref}
                  prefetch={false}
                  className="inline-flex min-h-[40px] max-w-full flex-nowrap items-center gap-2 overflow-hidden whitespace-nowrap rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--bg-card)]/88 px-3.5 py-2 shadow-sm backdrop-blur-md transition-colors hover:border-[var(--accent-gold)]/70 sm:gap-2.5 sm:px-4"
                >
                  <VeriduStarIcon className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                  {heroCountdown.ready && heroCountdown.isArrived ? (
                    <span className="truncate font-serif text-xs font-medium text-[var(--text-main)] sm:text-[13px]">
                      Mừng Đại Lễ Đức Maria &amp; Năm Mới 2027
                    </span>
                  ) : (
                    <>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-wider text-[var(--accent-gold-text)] sm:text-[11px]">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{MARIAN_NEW_YEAR_CONFIG.shortLabel}</span>
                      </span>
                      <span className="inline-block min-w-[104px] shrink-0 rounded-lg bg-[var(--nav-pill-active)] px-2 py-0.5 text-center font-mono text-[11px] font-bold tabular-nums tracking-wider text-[var(--text-main)] sm:px-2.5 sm:text-xs">
                        {heroCountdown.text}
                      </span>
                    </>
                  )}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Artwork Showcase (compact 23KB WebP, prioritized LCP on mobile) */}
        <div className="relative mt-2 aspect-[16/9] w-full overflow-hidden md:hidden">
          <img
            src={config.hero.mobileLightArtworkUrl}
            alt="Thành Đô Chân Lý — VERIDU"
            width={768}
            height={432}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-[74%_center] dark:hidden"
          />
          <img
            src={config.hero.mobileDarkArtworkUrl}
            alt="Thánh Đường Đêm — VERIDU"
            width={768}
            height={432}
            loading="lazy"
            decoding="async"
            className="hidden h-full w-full object-cover object-[74%_center] dark:block"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[var(--bg-main)] to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Organic Cloud-Wave Transition + Crest */}
        <div className="relative z-20 -mt-10 md:absolute md:inset-x-0 md:bottom-0 md:mt-0">
          <VeriduCloudWaveDivider showCrest />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════
          2. CÁC MIỀN TRI THỨC (THE 4 REALMS — ARCH-FRAMED ICON ROW)
         ══════════════════════════════════════════════════════════════════════════ */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-14 lg:pb-24">
        <EditorialSectionHeader
          align="center"
          title="CÁC MIỀN TRI THỨC"
          subtitle="Bốn trụ cột nâng đỡ hành trình tìm hiểu Lời Chúa, học hỏi Giáo Lý và sống đức tin."
          className="mb-12 sm:mb-14"
        />
        <ArchRealmStrip items={config.realms} />
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════
          3. KHÔNG GIAN NỔI BẬT (FEATURED SANCTUARIES — 3 PAINTERLY CARDS)
         ══════════════════════════════════════════════════════════════════════════ */}
      <section className="veridu-reveal mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 lg:px-14 lg:pb-24">
        <EditorialSectionHeader
          align="split"
          title="KHÔNG GIAN NỔI BẬT"
          actionLabel="Khám Phá Thư Viện"
          actionHref="/thu-vien"
          className="mb-8 sm:mb-10"
        />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
          {config.featuredSanctuaries.map((item) => (
            <SanctuaryFeatureCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════
          4. MÙA PHỤNG VỤ HIỆN HÀNH (WARM OBSIDIAN & CHAMPAGNE GOLD)
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeSeason === 'christmas' && (
        <ChristmasSeasonSection
          items={adventItems}
          initialFeastIndex={currentChristmasFeastIndex}
        />
      )}
      {activeSeason === 'advent' && (
        <AdventSeasonSection items={adventItems} initialWeekIndex={currentAdventWeekIndex} />
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          5. BÀI VIẾT & SUY NIỆM MỚI CẬP NHẬT (MOVED ABOVE BẢN SẮC)
         ══════════════════════════════════════════════════════════════════════════ */}
      {homepageData?.articles && homepageData.articles.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
          <EditorialSectionHeader
            align="split"
            eyebrow="TRI THỨC & SUY NIỆM"
            title="BÀI VIẾT MỚI CẬP NHẬT"
            actionLabel="Vào Thư Viện"
            actionHref="/thu-vien"
            className="mb-8 sm:mb-10"
          />
          <ArticleCarousel articles={homepageData.articles} />
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          6. BẢN SẮC: VIA · VERITAS · VITA (FULL-BLEED OCULUS ARCHITECTURAL SPLIT)
         ══════════════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden border-y border-[#D6B26E]/22 bg-[#12100D] text-[#F4EFE6]">
        {/* Full-Bleed Edge-to-Edge Cathedral Oculus Frame */}
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden [container-type:size] sm:aspect-[4/3] lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[54%]">
          {/* Shared 1:1 coordinate container ensuring 01-04 badges stay locked on the gold ring */}
          <div className="relative aspect-square w-[max(100cqw,100cqh)] shrink-0">
            <Image
              src={config.story.oculusImageUrl}
              alt={config.story.imageAlt}
              fill
              unoptimized
              loading="lazy"
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 56vw"
            />

            {/* Subtle central chiaroscuro veil for luminous Cinzel typography */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(circle at center, rgba(14, 13, 11, 0.62) 0%, rgba(14, 13, 11, 0.30) 30%, transparent 56%)',
              }}
              aria-hidden="true"
            />

            {/* Centered Brand Motto */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span className="mb-2 font-cinzel text-[10px] tracking-[0.28em] text-[#E2C383] uppercase sm:text-[11px]">
                CIVITAS VERITATIS
              </span>
              <div className="font-cinzel text-2xl font-medium tracking-[0.22em] text-[#FAF8F3] drop-shadow-md sm:text-3xl lg:text-[34px]">
                <span className="block">VIA</span>
                <span className="block">VERITAS</span>
                <span className="block">VITA</span>
              </div>
              <span className="mt-3 h-px w-10 bg-[#D6B26E]/75" aria-hidden="true" />
            </div>

            {/* 4 Numbered Orbital Badges aligned mathematically on the gold Oculus rim */}
            {config.story.pillars.map((pillar, idx) => (
              <Link
                key={pillar.number}
                href={pillar.href}
                prefetch={false}
                title={`${pillar.latin} — ${pillar.title}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${OCULUS_BADGE_POSITIONS[idx]} z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#D6B26E]/70 bg-[#12100D]/85 font-cinzel text-[11px] font-medium text-[#E2C383] backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-[#D6B26E] hover:text-[#12100C] sm:h-10 sm:w-10`}
              >
                {pillar.number}
              </Link>
            ))}
          </div>

          {/* Seamless edge fades melting the cathedral dome into #12100D */}
          <div
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-44 bg-gradient-to-l from-[#12100D] via-[#12100D]/70 to-transparent lg:block"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#12100D] via-[#12100D]/55 to-transparent lg:hidden"
            aria-hidden="true"
          />
        </div>

        {/* Right Editorial Content Column */}
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:grid lg:min-h-[680px] lg:grid-cols-12 lg:items-center lg:px-14">
          <div className="space-y-7 pb-16 pt-8 sm:pb-20 lg:col-span-6 lg:col-start-7 lg:py-24 lg:pl-10">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6B26E]">
                  {config.story.categoryTag}
                </span>
                <span className="h-px w-10 bg-[#D6B26E]/55" aria-hidden="true" />
              </div>
              <h2
                className="font-display font-medium leading-[1.1] text-[#FAF8F3]"
                style={{ fontSize: 'clamp(2rem, 1.35rem + 1.9vw, 3.2rem)' }}
              >
                Con Đường, Sự Thật <em className="font-normal italic text-[#D6B26E]">&amp; Sự Sống</em>
              </h2>
            </div>

            <blockquote className="space-y-1.5 border-l-2 border-[#D6B26E]/65 pl-5">
              <p className="font-serif text-sm italic leading-relaxed text-[#F4EFE6]/92 sm:text-base">
                {config.story.scriptureQuote}
              </p>
              <footer className="font-serif text-xs text-[#D6B26E]">
                {config.story.scriptureRef}
              </footer>
            </blockquote>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {config.story.pillars.map((pillar) => (
                <Link
                  key={pillar.number}
                  href={pillar.href}
                  prefetch={false}
                  className="group rounded-2xl border border-[#D6B26E]/20 bg-[#1A1713]/88 p-4 backdrop-blur-sm transition-all duration-200 hover:border-[#D6B26E]/55 hover:bg-[#221D17]"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="font-cinzel text-[11px] font-semibold text-[#D6B26E]">
                      {pillar.number}
                    </span>
                    <span className="font-cinzel text-[11px] tracking-[0.18em] text-[#FAF8F3]">
                      {pillar.latin}
                    </span>
                  </div>
                  <h3 className="font-display text-[16px] font-medium text-[#FAF8F3] group-hover:text-[#E2C383]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A89F91]">
                    {pillar.description}
                  </p>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={config.story.cta.href}
                prefetch={false}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D6B26E] px-6 py-2.5 font-display text-sm font-semibold text-[#12100C] transition-colors hover:bg-[#E2C383]"
              >
                <span>{config.story.cta.text}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={config.story.secondaryCta.href}
                prefetch={false}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D6B26E]/45 px-6 py-2.5 font-display text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#D6B26E] hover:bg-[#D6B26E]/12"
              >
                <span>{config.story.secondaryCta.text}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════
          7. LỘ TRÌNH ĐÀO TẠO ĐỨC TIN (4 REFINED EDITORIAL TRACK CARDS)
         ══════════════════════════════════════════════════════════════════════════ */}
      <section className="veridu-reveal mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
        <EditorialSectionHeader
          align="split"
          eyebrow="HÀNH TRÌNH HỌC HỎI"
          title="LỘ TRÌNH ĐÀO TẠO ĐỨC TIN"
          actionLabel="Xem Tất Cả Khóa Học"
          actionHref="/khoa-hoc"
          className="mb-10"
        />

        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {config.trainingTracks.map((track) => (
            <div
              key={track.id}
              className={`veridu-card-container group flex flex-col justify-between overflow-hidden rounded-[22px] border bg-[var(--bg-card)] transition-all duration-300 hover:-translate-y-1 ${
                track.badge
                  ? 'border-[var(--accent-gold)]/70 shadow-[0_14px_34px_-16px_rgba(181,142,78,0.35)]'
                  : 'border-[var(--border-card)] shadow-[0_6px_22px_-14px_rgba(35,31,27,0.12)] hover:border-[var(--accent-gold)]/55'
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface)]">
                <Image
                  src={track.imageUrl}
                  alt={track.title}
                  fill
                  unoptimized
                  loading="lazy"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
                />
                {track.badge && (
                  <span className="absolute right-3 top-3 rounded-full bg-[var(--cta-primary-bg)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--cta-primary-fg)] shadow-sm">
                    {track.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-5 p-5 sm:p-6">
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-[var(--nav-pill-active)] px-2.5 py-0.5 font-cinzel text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold-text)]">
                    {track.levelTag}
                  </span>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-medium leading-snug text-[var(--text-main)]">
                      {track.title}
                    </h3>
                    <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)]">
                      {track.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-2 border-t border-[var(--border-card)] pt-3 text-xs text-[var(--text-muted)]">
                    {track.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={track.href}
                  rel={track.href.includes('?') ? 'nofollow' : undefined}
                  prefetch={false}
                  className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium transition-all duration-200 ${
                    track.badge
                      ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] hover:bg-[var(--cta-primary-hover)]'
                      : 'border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--accent-gold)] hover:bg-[var(--nav-pill-active)]'
                  }`}
                >
                  <span>{track.ctaText}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════
          8. VERIDU DESKTOP STUDIO v1.2.0 (NESTORA DARK FEATURED BANNER)
         ══════════════════════════════════════════════════════════════════════════ */}
      <section className="veridu-reveal mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 lg:px-14 lg:pb-24">
        <div className="grid grid-cols-1 items-center overflow-hidden rounded-[28px] border border-[#D6B26E]/25 bg-gradient-to-br from-[#161310] via-[#1C1814] to-[#0E0D0B] text-[#F4EFE6] shadow-[0_24px_60px_-24px_rgba(14,13,11,0.55)] lg:grid-cols-12">
          <div className="space-y-5 p-7 sm:p-10 lg:col-span-5 lg:p-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D6B26E]/35 bg-[#D6B26E]/12 px-3.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E2C383]">
              VERIDU Desktop · Windows 64-bit
            </span>

            <h2
              className="font-display font-medium leading-[1.15] text-[#FAF8F3]"
              style={{ fontSize: 'clamp(1.65rem, 1.2rem + 1.2vw, 2.3rem)' }}
            >
              Nghiên Cứu Kinh Thánh <em className="font-normal italic text-[#D6B26E]">Ngoại Tuyến</em>
            </h2>

            <p className="font-serif text-sm leading-relaxed text-[#C9C1B4]">
              Trọn bộ 73 sách Kinh Thánh hai bản dịch, Lịch Phụng Vụ Việt Nam 2027 (HĐGMVN) đọc trọn
              văn không cần mạng và Kho Giáo Lý Hội Thánh Công Giáo đồng bộ cùng tài khoản VERIDU.
            </p>

            <div className="flex flex-wrap gap-2">
              {['73 Sách Offline', 'Lịch Phụng Vụ 2027', '3 Chế Độ Nền'].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-[#F4EFE6]/90 backdrop-blur-sm"
                >
                  {pill}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/ung-dung"
                prefetch={false}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D6B26E] px-6 py-2.5 font-display text-sm font-semibold text-[#12100C] transition-colors hover:bg-[#E2C383]"
              >
                <span>Khám Phá &amp; Tải v1.2.0</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/ung-dung/huong-dan"
                prefetch={false}
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-5 py-2.5 font-display text-xs font-medium text-[#F4EFE6]/90 transition-colors hover:border-[#D6B26E]/60 hover:text-[#E2C383]"
              >
                Hướng Dẫn Cài Đặt
              </Link>
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:col-span-7 lg:pr-8">
            <Link
              href="/ung-dung"
              prefetch={false}
              className="group block overflow-hidden rounded-2xl border border-white/12 shadow-2xl"
            >
              <img
                src="/images/app-v1/banner.webp"
                alt="VERIDU v1.2.0 — Phần mềm nghiên cứu Kinh Thánh Công Giáo trên Windows"
                width={960}
                height={540}
                className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                loading="lazy"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════
          9. 5 DẤU ẤN ĐỨC TIN (FULL-WIDTH EVENLY DIVIDED TRUST BAND)
         ══════════════════════════════════════════════════════════════════════════ */}
      <section className="w-full border-t border-[var(--border-card)] bg-[var(--bg-main)] py-10 sm:py-12">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 items-start gap-6 px-5 sm:grid-cols-3 sm:px-8 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-[var(--border-card)] lg:px-14">
          {config.faithBadges.map((badge) => (
            <div
              key={badge.id}
              className="flex items-start gap-3 lg:justify-center lg:px-5"
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold-text)]">
                {renderBadgeIcon(badge.iconName, 'h-4 w-4')}
              </div>
              <div className="space-y-0.5">
                <h3 className="font-display text-[14.5px] font-semibold text-[var(--text-main)]">
                  {badge.title}
                </h3>
                <p className="font-serif text-[11.5px] leading-snug text-[var(--text-muted)]">
                  {badge.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
