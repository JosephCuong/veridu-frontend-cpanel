'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp } from 'lucide-react';

export default function BackToTop() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);

  const isExcludedRoute = pathname === '/soan-bai' || pathname?.startsWith('/soan-bai/');

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsVisible(window.scrollY > 300);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const showButton = isVisible && !isExcludedRoute;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Trở về đầu trang"
      tabIndex={showButton ? 0 : -1}
      style={{ contain: 'strict' }}
      className={`fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-[calc(1.25rem+env(safe-area-inset-right))] z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--accent-gold)]/40 bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] shadow-lg backdrop-blur-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-primary-hover)] ${
        showButton
          ? 'visible pointer-events-auto opacity-100'
          : 'invisible pointer-events-none opacity-0'
      }`}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
