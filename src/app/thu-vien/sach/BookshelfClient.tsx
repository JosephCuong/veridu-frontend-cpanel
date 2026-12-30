'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  LayoutGrid,
  ListFilter,
  Eye,
} from 'lucide-react';
import { fetchLibraryItems, LibraryItem, checkUserDownloadQuota } from '@/lib/api';
import { getStoredUser, UserProfile } from '@/lib/auth';
import AuthModal from '@/components/AuthModal';
import LibraryBookshelfGrid from '@/components/LibraryBookshelfGrid';
import LibraryEditorialList from '@/components/LibraryEditorialList';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import { ARCHIVE_HERO_BANNERS } from '@/config/landingMediaConfig';

const CATEGORIES = [
  { id: 'all', name: 'Tất Cả Tủ Sách' },
  { id: 'Kinh Thánh', name: 'Kinh Thánh' },
  { id: 'Thần Học', name: 'Thần Học & Giáo Lý' },
  { id: 'Linh Đạo', name: 'Linh Đạo & Tu Đức' },
  { id: 'Giáo Phụ', name: 'Giáo Phụ Triết Học' },
  { id: 'Hạnh Các Thánh', name: 'Hạnh Các Thánh' },
];

export default function BookshelfClient({ initialBooks = [] }: { initialBooks?: LibraryItem[] }) {
  const [books, setBooks] = useState<LibraryItem[]>(initialBooks);
  const [isLoading, setIsLoading] = useState(initialBooks.length === 0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'shelf' | 'list'>('shelf');

  const [user, setUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [downloadingSlug, setDownloadingSlug] = useState<string | null>(null);
  const [downloadMessage, setDownloadMessage] = useState<{ text: string; isError: boolean } | null>(
    null
  );

  useEffect(() => {
    setUser(getStoredUser());
    if (selectedCategory === 'all' && initialBooks.length > 0) {
      setBooks(initialBooks);
      setIsLoading(false);
      return;
    }
    loadBooks();
  }, [selectedCategory, initialBooks]);

  const loadBooks = async () => {
    setIsLoading(true);
    const data = await fetchLibraryItems('book', selectedCategory);
    setBooks(data);
    setIsLoading(false);
  };

  const filteredBooks = books.filter((b) => {
    const q = searchQuery.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      (b.description && b.description.toLowerCase().includes(q))
    );
  });

  const handleDownload = async (book: LibraryItem) => {
    setDownloadMessage(null);
    const currentUser = getStoredUser();

    if (!currentUser) {
      setUser(null);
      setShowAuthModal(true);
      return;
    }

    setDownloadingSlug(book.slug);

    try {
      const quota = await checkUserDownloadQuota(currentUser.id, currentUser.role);
      if (!quota.canDownload && !quota.isUnlimited) {
        setDownloadMessage({
          text: 'Bạn đã sử dụng hết 5 lượt tải miễn phí trong hôm nay. Vui lòng thử lại sau 24h hoặc liên hệ Admin.',
          isError: true,
        });
        setDownloadingSlug(null);
        return;
      }

      const res = await fetch(`/api/library/download/${book.slug}`, { credentials: 'include' });
      const result = await res.json();

      if (!res.ok) throw new Error(result.error || 'Lỗi khi tải file.');

      setDownloadMessage({
        text: `Đang tải tác phẩm "${book.title}". Lượt tải còn lại trong ngày: ${quota.isUnlimited ? 'Vô hạn' : Math.max(0, quota.remainingQuota - 1) + '/5'}`,
        isError: false,
      });

      if (result.downloadUrl) {
        const link = document.createElement('a');
        link.href = result.downloadUrl;
        link.target = '_blank';
        link.download = result.fileName || `${book.slug}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err: any) {
      setDownloadMessage({
        text: err.message || 'Lỗi không xác định khi tải tài liệu.',
        isError: true,
      });
    } finally {
      setDownloadingSlug(null);
    }
  };

  const totalViews = books.reduce((acc, curr) => acc + (curr.view_count || 0), 0);
  const totalDownloads = books.reduce((acc, curr) => acc + (curr.download_count || 0), 0);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)]">
      {/* ── 1. BRAND 2.0 SANCTUARY HERO ── */}
      <EditorialPageHero
        variant="sanctuary"
        artworkUrl={ARCHIVE_HERO_BANNERS.library}
        artworkAlt="Phòng đọc sách và vòm đá tu viện ngập nắng sáng"
        align="left"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Thư Viện', href: '/thu-vien' },
          { label: 'Tủ Sách' },
        ]}
        eyebrow="TỦ SÁCH ĐIỆN TỬ · VERIDU"
        title="Tủ Sách"
        accentWord="Nghiên Cứu Thần Học"
        subtitle="Tra cứu và thưởng thức các tác phẩm Kinh Thánh, Thông Điệp Tông Tòa, Giáo Phụ học và tác phẩm tu đức với Trình Đọc Lật Trang A4 nguyên bản."
        stats={[
          {
            icon: <BookOpen className="h-3.5 w-3.5" />,
            value: books.length,
            label: 'Đầu sách nghiên cứu',
          },
          {
            icon: <Eye className="h-3.5 w-3.5" />,
            value: totalViews.toLocaleString('vi-VN'),
            label: 'Lượt đọc',
          },
          {
            icon: <Download className="h-3.5 w-3.5" />,
            value: totalDownloads.toLocaleString('vi-VN'),
            label: 'Lượt tải',
          },
        ]}
      />

      <div className="mx-auto mt-10 max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* ── 2. CONTROLS BAR ── */}
        <section className="space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] sm:p-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Tìm theo tên sách, tác giả, nội dung..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] py-2.5 pl-11 pr-4 font-sans text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-gold)] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex items-center gap-1 self-end rounded-full border border-[var(--border-card)] bg-[var(--bg-main)] p-1 md:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('shelf')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                  viewMode === 'shelf'
                    ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
                title="Xem dạng Kệ Sách 3D"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Kệ Sách 3D</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
                title="Xem dạng Danh Sách Thẻ"
              >
                <ListFilter className="h-3.5 w-3.5" />
                <span>Danh Sách Thẻ</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto border-t border-[var(--border-card)] pb-1 pt-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 font-serif text-xs transition-colors ${
                  selectedCategory === cat.id
                    ? 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] font-medium text-[var(--cta-primary-fg)]'
                    : 'border-[var(--border-card)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/55 hover:text-[var(--text-main)]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>

        {downloadMessage && (
          <div
            className={`flex items-center gap-2 rounded-[20px] border p-4 font-sans text-xs font-medium ${
              downloadMessage.isError
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {downloadMessage.isError ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{downloadMessage.text}</span>
          </div>
        )}

        {/* ── 3. BOOKS DISPLAY ── */}
        {isLoading ? (
          <div className="space-y-3 py-20 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[var(--accent-gold)]" />
            <p className="font-serif text-sm italic text-[var(--text-muted)]">
              Đang sắp xếp tủ sách thư viện...
            </p>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] py-20 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-[var(--accent-gold)] opacity-50" />
            <p className="font-serif text-sm text-[var(--text-muted)]">
              Không tìm thấy cuốn sách nào phù hợp với bộ lọc.
            </p>
          </div>
        ) : viewMode === 'shelf' ? (
          <LibraryBookshelfGrid
            items={filteredBooks}
            itemType="book"
            onDownload={handleDownload}
            downloadingSlug={downloadingSlug}
          />
        ) : (
          <LibraryEditorialList
            items={filteredBooks}
            itemType="book"
            onDownload={handleDownload}
            downloadingSlug={downloadingSlug}
          />
        )}
      </div>

      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => {
            setShowAuthModal(false);
            setUser(getStoredUser());
          }}
        />
      )}
    </div>
  );
}
