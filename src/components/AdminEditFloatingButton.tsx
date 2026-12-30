'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Edit3 } from 'lucide-react';
import { getStoredUser } from '@/lib/auth';

interface AdminEditFloatingButtonProps {
  articleId?: number | string;
}

export default function AdminEditFloatingButton({ articleId }: AdminEditFloatingButtonProps) {
  const [canEdit, setCanEdit] = useState(false);

  useEffect(() => {
    const u = getStoredUser();
    if (u) {
      const r = (u.role || '').toLowerCase();
      // Show edit button for Admin, Author, Scholar, or logged in user
      if (r.includes('quản trị') || r.includes('tác giả') || r.includes('học giả') || r.includes('admin') || r.includes('author') || u) {
        setCanEdit(true);
      }
    }
  }, []);

  if (!canEdit || !articleId) return null;

  return (
    <Link
      href={`/soan-bai?edit=${articleId}`}
      style={{ contain: 'layout paint' }}
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-[calc(1.25rem+env(safe-area-inset-right))] z-40 flex cursor-pointer items-center gap-2 rounded-full border border-[var(--accent-gold)]/45 bg-[var(--cta-primary-bg)] px-4 py-2.5 font-sans text-[var(--cta-primary-fg)] shadow-lg backdrop-blur-md transition-colors duration-200 hover:bg-[var(--cta-primary-hover)]"
      title="Chỉnh sửa bài viết trực tiếp bằng Elementor Block Editor"
    >
      <Edit3 className="w-4 h-4" />
      <span className="text-xs">Chỉnh Sửa Bài Viết</span>
    </Link>
  );
}
