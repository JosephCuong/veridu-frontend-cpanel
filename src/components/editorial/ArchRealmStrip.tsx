import React from 'react';
import Link from 'next/link';
import {
  VeriduChaliceIcon,
  VeriduKeysIcon,
  VeriduScriptureIcon,
  VeriduScrollIcon,
} from '@/components/icons/VeriduIcons';
import { VeriduArchMedallion } from '@/components/icons/VeriduArchOrnaments';

export interface RealmItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  iconName: 'scripture' | 'courses' | 'catechism' | 'library';
}

function renderRealmIcon(iconName: RealmItem['iconName']) {
  const cls = 'h-8 w-8 stroke-[1.25]';
  switch (iconName) {
    case 'scripture':
      return <VeriduScriptureIcon className={cls} />;
    case 'courses':
      return <VeriduChaliceIcon className={cls} />;
    case 'catechism':
      return <VeriduKeysIcon className={cls} />;
    case 'library':
      return <VeriduScrollIcon className={cls} />;
  }
}

export default function ArchRealmStrip({ items }: { items: RealmItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-y-10 sm:gap-y-12 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-[var(--border-card)]">
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          prefetch={false}
          className="group flex flex-col items-center px-4 text-center transition-transform duration-300 hover:-translate-y-1 sm:px-6 lg:px-8"
        >
          <VeriduArchMedallion className="mb-4">
            {renderRealmIcon(item.iconName)}
          </VeriduArchMedallion>

          <h3 className="font-display text-lg font-medium text-[var(--text-main)] transition-colors duration-200 group-hover:text-[var(--accent-gold-text)] sm:text-[21px]">
            {item.title}
          </h3>
          <p className="mt-1 font-serif text-xs italic text-[var(--text-muted)] sm:text-[13.5px]">
            {item.subtitle}
          </p>
        </Link>
      ))}
    </div>
  );
}
