'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { VeriduCrossIcon } from '@/components/icons/VeriduIcons';
import { useTranslation } from '@/context/LanguageContext';
import { SupportedLocale } from '@/locales/types';

interface LocaleOption {
  code: SupportedLocale;
  label: string;
  nativeLabel: string;
  shortTag: string;
}

const LOCALES: LocaleOption[] = [
  {
    code: 'vi',
    label: 'Tiếng Việt',
    nativeLabel: 'Tiếng Việt (Mặc định)',
    shortTag: 'VN',
  },
  {
    code: 'en',
    label: 'English',
    nativeLabel: 'English (International)',
    shortTag: 'EN',
  },
  {
    code: 'la',
    label: 'Latina',
    nativeLabel: 'Lingua Latina (Liturgica)',
    shortTag: 'LA',
  },
];

interface LanguageSwitcherProps {
  className?: string;
  compact?: boolean;
}

export default function LanguageSwitcher({
  className = '',
  compact = false,
}: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelect = (code: SupportedLocale) => {
    setIsOpen(false);
    setLocale(code);
  };

  const activeOption = LOCALES.find((l) => l.code === locale) || LOCALES[0];

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Chọn ngôn ngữ / Select Language"
        aria-expanded={isOpen}
        className={`flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-surface)]/80 text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)] ${
          compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } font-medium`}
        title="Ngôn ngữ / Language"
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
        <span className="uppercase tracking-wider">{activeOption.code}</span>
        <ChevronDown
          className={`h-3 w-3 text-[var(--text-muted)] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)]/98 py-2 shadow-xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between border-b border-[var(--border-card)] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-gold-text)]">
            <span className="flex items-center gap-1.5">
              <Globe className="h-3 w-3" />
              {t('header.language', 'Ngôn Ngữ')}
            </span>
            <span className="font-mono text-[9px] text-[var(--text-muted)]">i18n</span>
          </div>

          <div className="py-1">
            {LOCALES.map((option) => {
              const isSelected = option.code === locale;
              return (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => handleSelect(option.code)}
                  className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-[var(--nav-pill-active)] font-semibold text-[var(--text-main)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-7 items-center justify-center rounded-md border border-[var(--border-card)] bg-[var(--bg-main)] font-mono text-[10px] font-bold text-[var(--accent-gold-text)]">
                      {option.shortTag}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-[var(--text-main)]">
                        {option.nativeLabel}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {option.label}
                      </span>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="ml-2 h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-1 flex items-center gap-1.5 border-t border-[var(--border-card)] px-3.5 py-2 font-serif text-[10px] italic text-[var(--text-muted)]">
            <VeriduCrossIcon className="h-3 w-3 shrink-0 text-[var(--accent-gold)]" />
            <span>Bản dịch hàn lâm &amp; phụng vụ chuẩn tắc</span>
          </div>
        </div>
      )}
    </div>
  );
}
