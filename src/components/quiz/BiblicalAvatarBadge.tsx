'use client';

import React from 'react';
import {
  VeriduEmblemIcon,
  VeriduStarIcon,
  VeriduCandleIcon,
  VeriduCrownIcon,
  VeriduMangerIcon,
  VeriduLyreIcon,
  VeriduScrollIcon,
  VeriduChiRhoIcon,
  VeriduKeysIcon,
} from '@/components/icons/VeriduIcons';
import {
  AncientLampIcon,
  PillarIonicIcon,
  DoveSpiritIcon,
} from '@/components/icons/LiturgicalIcons';

export type BiblicalAvatarId =
  | 'mo-se'
  | 'ap-ra-ham'
  | 'vua-da-vit'
  | 'vua-sa-lo-mon'
  | 'tien-tri-e-li-a'
  | 'tien-tri-i-sai-a'
  | 'duc-maria'
  | 'thanh-giu-se'
  | 'thanh-gioan-tay-gia'
  | 'thanh-phe-ro'
  | 'thanh-phao-lo'
  | 'a-dam-va-e-va';

interface BadgeVisualConfig {
  bgClass: string;
  ringClass: string;
  iconClass: string;
  monogram: string;
  renderIcon: (className: string) => React.ReactNode;
}

const BADGE_VISUALS: Record<BiblicalAvatarId, BadgeVisualConfig> = {
  'mo-se': {
    bgClass: 'bg-amber-500/15 dark:bg-amber-500/20',
    ringClass: 'border-amber-600/50 dark:border-amber-400/60',
    iconClass: 'text-amber-700 dark:text-amber-300',
    monogram: 'MS',
    renderIcon: (cls) => <VeriduScrollIcon className={cls} />,
  },
  'ap-ra-ham': {
    bgClass: 'bg-indigo-500/15 dark:bg-indigo-500/20',
    ringClass: 'border-indigo-600/50 dark:border-indigo-400/60',
    iconClass: 'text-indigo-700 dark:text-indigo-300',
    monogram: 'AR',
    renderIcon: (cls) => <VeriduStarIcon className={cls} />,
  },
  'vua-da-vit': {
    bgClass: 'bg-rose-500/15 dark:bg-rose-500/20',
    ringClass: 'border-rose-600/50 dark:border-rose-400/60',
    iconClass: 'text-rose-700 dark:text-rose-300',
    monogram: 'ĐV',
    renderIcon: (cls) => <VeriduLyreIcon className={cls} />,
  },
  'vua-sa-lo-mon': {
    bgClass: 'bg-yellow-500/15 dark:bg-yellow-500/20',
    ringClass: 'border-yellow-600/55 dark:border-yellow-400/60',
    iconClass: 'text-yellow-700 dark:text-yellow-300',
    monogram: 'SL',
    renderIcon: (cls) => <VeriduCrownIcon className={cls} />,
  },
  'tien-tri-e-li-a': {
    bgClass: 'bg-orange-500/15 dark:bg-orange-500/20',
    ringClass: 'border-orange-600/50 dark:border-orange-400/60',
    iconClass: 'text-orange-700 dark:text-orange-300',
    monogram: 'EL',
    renderIcon: (cls) => <VeriduEmblemIcon className={cls} />,
  },
  'tien-tri-i-sai-a': {
    bgClass: 'bg-purple-500/15 dark:bg-purple-500/20',
    ringClass: 'border-purple-600/50 dark:border-purple-400/60',
    iconClass: 'text-purple-700 dark:text-purple-300',
    monogram: 'IS',
    renderIcon: (cls) => <AncientLampIcon className={cls} />,
  },
  'duc-maria': {
    bgClass: 'bg-sky-500/15 dark:bg-sky-500/20',
    ringClass: 'border-sky-600/50 dark:border-sky-400/60',
    iconClass: 'text-sky-700 dark:text-sky-300',
    monogram: 'MR',
    renderIcon: (cls) => <VeriduMangerIcon className={cls} />,
  },
  'thanh-giu-se': {
    bgClass: 'bg-stone-500/15 dark:bg-stone-400/20',
    ringClass: 'border-stone-600/50 dark:border-stone-400/60',
    iconClass: 'text-stone-700 dark:text-stone-200',
    monogram: 'GS',
    renderIcon: (cls) => <PillarIonicIcon className={cls} />,
  },
  'thanh-gioan-tay-gia': {
    bgClass: 'bg-emerald-500/15 dark:bg-emerald-500/20',
    ringClass: 'border-emerald-600/50 dark:border-emerald-400/60',
    iconClass: 'text-emerald-700 dark:text-emerald-300',
    monogram: 'GT',
    renderIcon: (cls) => <VeriduCandleIcon className={cls} />,
  },
  'thanh-phe-ro': {
    bgClass: 'bg-amber-600/15 dark:bg-amber-400/20',
    ringClass: 'border-amber-700/55 dark:border-amber-300/60',
    iconClass: 'text-amber-800 dark:text-amber-200',
    monogram: 'PR',
    renderIcon: (cls) => <VeriduKeysIcon className={cls} />,
  },
  'thanh-phao-lo': {
    bgClass: 'bg-red-500/15 dark:bg-red-500/20',
    ringClass: 'border-red-600/50 dark:border-red-400/60',
    iconClass: 'text-red-700 dark:text-red-300',
    monogram: 'PL',
    renderIcon: (cls) => <VeriduChiRhoIcon className={cls} />,
  },
  'a-dam-va-e-va': {
    bgClass: 'bg-teal-500/15 dark:bg-teal-500/20',
    ringClass: 'border-teal-600/50 dark:border-teal-400/60',
    iconClass: 'text-teal-700 dark:text-teal-300',
    monogram: 'AE',
    renderIcon: (cls) => <DoveSpiritIcon className={cls} />,
  },
};

function resolveBadgeKey(slug?: string | null, avatarUrl?: string | null): BiblicalAvatarId | null {
  if (slug && slug in BADGE_VISUALS) {
    return slug as BiblicalAvatarId;
  }
  if (avatarUrl && avatarUrl.startsWith('badge:')) {
    const extracted = avatarUrl.slice('badge:'.length);
    if (extracted in BADGE_VISUALS) {
      return extracted as BiblicalAvatarId;
    }
  }
  return null;
}

const SIZE_STYLES = {
  sm: { box: 'w-10 h-10', icon: 'w-5 h-5', inset: 'inset-0.5' },
  md: { box: 'w-12 h-12', icon: 'w-6 h-6', inset: 'inset-1' },
  lg: { box: 'w-16 h-16', icon: 'w-8 h-8', inset: 'inset-1' },
  xl: { box: 'w-20 h-20', icon: 'w-10 h-10', inset: 'inset-1.5' },
} as const;

export function BiblicalAvatarBadge({
  slug,
  avatarUrl,
  fallbackName,
  size = 'lg',
  className = '',
}: {
  slug?: string | null;
  avatarUrl?: string | null;
  fallbackName?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const key = resolveBadgeKey(slug, avatarUrl);
  const s = SIZE_STYLES[size];

  if (!key) {
    const initial = (fallbackName || 'V').trim().charAt(0).toUpperCase() || 'V';
    return (
      <div
        className={`${s.box} rounded-full relative flex items-center justify-center border-2 border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-serif font-black shadow-sm shrink-0 ${className}`}
        aria-label={fallbackName || 'Thí sinh VERIDU'}
      >
        <span className={size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-lg'}>{initial}</span>
      </div>
    );
  }

  const visual = BADGE_VISUALS[key];

  return (
    <div
      className={`${s.box} rounded-full relative flex items-center justify-center border-2 ${visual.ringClass} ${visual.bgClass} shadow-sm shrink-0 ${className}`}
      aria-label={fallbackName || key}
    >
      <div
        className={`absolute ${s.inset} rounded-full border border-dashed ${visual.ringClass} opacity-50 pointer-events-none`}
      />
      <div className={`relative z-10 flex items-center justify-center ${visual.iconClass}`}>
        {visual.renderIcon(s.icon)}
      </div>
    </div>
  );
}
