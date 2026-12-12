'use client';
export const dynamic = 'force-dynamic';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import QuizArena from '@/components/QuizArena';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

function LiveRoomContent() {
  const searchParams = useSearchParams();
  const pin = searchParams?.get('pin') || '';
  const mode = (searchParams?.get('mode') as 'solo' | 'live') || 'live';
  const category = searchParams?.get('category') || 'all';
  const difficulty = searchParams?.get('difficulty') || 'all';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-card)]">
        <Link
          href="/quiz"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline w-max"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Rời Phòng Thi</span>
        </Link>
        <div className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold inline-block w-max">
          {mode === 'solo'
            ? `Luyện Tập Cá Nhân${category !== 'all' ? ` • ${category}` : ''}${difficulty !== 'all' ? ` • ${difficulty}` : ''}`
            : `Phòng Live PIN: ${pin || '---'}`}
        </div>
      </div>

      <QuizArena mode={mode} roomPin={pin} category={category} difficulty={difficulty} />
    </div>
  );
}

export default function LiveRoomPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-amber-500 selection:text-slate-950 flex flex-col font-sans transition-colors duration-300 pt-28 sm:pt-32 pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        <Suspense
          fallback={
            <div className="text-center py-20 text-[var(--text-muted)] font-medium">
              Đang tải phòng thi đấu...
            </div>
          }
        >
          <LiveRoomContent />
        </Suspense>
      </main>
    </div>
  );
}
