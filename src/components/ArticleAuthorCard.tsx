import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AuthorProfile } from '@/lib/api';
import { Feather, ShieldCheck, ChevronRight, Church } from 'lucide-react';

interface ArticleAuthorCardProps {
  author: AuthorProfile;
  publishedDate?: string;
  locale?: 'vi' | 'en';
}

const EN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatDeterministicDate(iso: string | undefined, isEn: boolean): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  const vn = new Date(d.getTime() + 7 * 3600_000);
  const day = String(vn.getUTCDate()).padStart(2, '0');
  const month = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const year = vn.getUTCFullYear();
  return isEn ? `${EN_MONTHS_SHORT[vn.getUTCMonth()]} ${vn.getUTCDate()}, ${year}` : `${day}/${month}/${year}`;
}

export default function ArticleAuthorCard({
  author,
  publishedDate,
  locale = 'vi',
}: ArticleAuthorCardProps) {
  const isEn = locale === 'en';
  const displayName = author.christian_name
    ? `${author.christian_name} ${author.full_name}`
    : author.full_name;

  const profileHref = author.id ? `/tac-gia/${author.id}` : '/tac-gia';
  const formattedDate = formatDeterministicDate(publishedDate, isEn);

  return (
    <section
      aria-label={isEn ? 'Author Information' : 'Thông tin tác giả'}
      className="relative space-y-6 overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_10px_32px_-18px_rgba(44,42,38,0.14)] sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-card)] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
            <Feather className="h-4 w-4" />
          </div>
          <h3 className="font-display text-lg font-medium text-[var(--text-main)] sm:text-xl">
            {isEn ? 'About the Author' : 'Thông Tin Tác Giả'}
          </h3>
        </div>

        <Link
          href={profileHref}
          prefetch={false}
          className="group inline-flex items-center gap-1 font-sans text-xs font-medium text-[var(--accent-gold-text)] hover:underline"
        >
          <span>{isEn ? 'Author Profile' : 'Hồ sơ tác giả'}</span>
          <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left">
        <Link href={profileHref} prefetch={false} className="group relative shrink-0">
          <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)] shadow-sm transition-colors group-hover:border-[var(--accent-gold)] sm:h-24 sm:w-24">
            {author.avatar_url ? (
              <Image
                src={author.avatar_url}
                alt={displayName}
                fill
                className="object-cover"
                sizes="96px"
              />
            ) : (
              <span className="font-display text-3xl font-medium text-[var(--accent-gold-text)]">
                {author.full_name ? author.full_name.charAt(0).toUpperCase() : 'V'}
              </span>
            )}
          </div>
        </Link>

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <Link
              href={profileHref}
              prefetch={false}
              className="transition-colors hover:text-[var(--accent-gold-text)]"
            >
              <h4 className="font-display text-xl font-medium text-[var(--text-main)] sm:text-2xl">
                {displayName}
              </h4>
            </Link>

            {author.is_verified_author && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-2.5 py-0.5 font-sans text-[11px] font-medium text-[var(--accent-gold-text)]">
                <ShieldCheck className="h-3 w-3 text-[var(--accent-gold)]" />
                <span>{author.role || (isEn ? 'Verified Scholar' : 'Tác Giả Xác Thực')}</span>
              </span>
            )}
          </div>

          {(author.diocese || author.parish) && (
            <div className="flex flex-wrap items-center justify-center gap-2 font-serif text-xs text-[var(--text-muted)] sm:justify-start">
              <Church className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
              <span>
                {author.parish ? `${author.parish}, ` : ''}
                {author.diocese || ''}
              </span>
            </div>
          )}

          <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-4 sm:text-sm">
            {author.bio ||
              (isEn
                ? 'Research contributor in Catholic theology, biblical studies, and sacred liturgy on the VERIDU Network.'
                : 'Cộng tác viên nghiên cứu, khảo cứu thần học và linh đạo phụng vụ trên Mạng lưới Giáo lý VERIDU.')}
          </p>

          {formattedDate && (
            <p className="pt-1 font-serif text-[11px] italic text-[var(--text-muted)]">
              {isEn
                ? `Article composed and published on ${formattedDate}.`
                : `Bài viết được biên soạn và công bố ngày ${formattedDate}.`}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
