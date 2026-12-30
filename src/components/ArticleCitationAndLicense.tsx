'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Quote, Copy, Check, Scale, ShieldCheck } from 'lucide-react';

interface ArticleCitationAndLicenseProps {
  title: string;
  authorName: string;
  publishedDate?: string;
  url: string;
  locale?: 'vi' | 'en';
}

const MONTH_NAMES_VI = [
  'tháng 1', 'tháng 2', 'tháng 3', 'tháng 4', 'tháng 5', 'tháng 6',
  'tháng 7', 'tháng 8', 'tháng 9', 'tháng 10', 'tháng 11', 'tháng 12',
];
const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTH_NAMES_EN_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export default function ArticleCitationAndLicense({
  title,
  authorName,
  publishedDate,
  url,
  locale = 'vi',
}: ArticleCitationAndLicenseProps) {
  const isEn = locale === 'en';
  const [copiedStyle, setCopiedStyle] = useState<string | null>(null);

  const cleanTitle = title.replace(/<[^>]+>/g, '').trim();
  const baseMs = publishedDate ? new Date(publishedDate).getTime() : 0;
  const dateObj =
    baseMs && !isNaN(baseMs)
      ? new Date(baseMs + 7 * 3600_000)
      : new Date(Date.now() + 7 * 3600_000);

  const year = dateObj.getUTCFullYear();
  const day = String(dateObj.getUTCDate()).padStart(2, '0');
  const monthIdx = dateObj.getUTCMonth();
  const monthStr = isEn ? MONTH_NAMES_EN[monthIdx] : MONTH_NAMES_VI[monthIdx];
  const monthShortEn = MONTH_NAMES_EN_SHORT[monthIdx];
  const formattedDate = isEn ? `${monthStr} ${day}, ${year}` : `${day} ${monthStr}, ${year}`;

  const nameParts = authorName.trim().split(' ');
  const lastName = nameParts[nameParts.length - 1] || authorName;
  const initials = nameParts.map((p) => p.charAt(0).toUpperCase() + '.').join(' ');

  const publisher = isEn
    ? 'VERIDU - Catholic Doctrine & Theological Research Network'
    : 'VERIDU - Mạng Lưới Giáo Lý & Thần Học Công Giáo';

  const citations = [
    {
      id: 'apa',
      name: 'APA Style',
      text: isEn
        ? `${lastName}, ${initials} (${year}, ${monthStr} ${day}). ${cleanTitle}. ${publisher}. ${url}`
        : `${lastName}, ${initials} (${year}, ${day} ${monthStr}). ${cleanTitle}. ${publisher}. ${url}`,
    },
    {
      id: 'chicago',
      name: 'Chicago Style',
      text: isEn
        ? `${authorName}. "${cleanTitle}." VERIDU, ${monthStr} ${day}, ${year}. ${url}.`
        : `${authorName}. "${cleanTitle}." VERIDU, ${day} ${monthStr} ${year}. ${url}.`,
    },
    {
      id: 'mla',
      name: 'MLA Style',
      text: isEn
        ? `${authorName}. "${cleanTitle}." VERIDU, ${day} ${monthShortEn}. ${year}, ${url}.`
        : `${authorName}. "${cleanTitle}." VERIDU, ${day} ${monthStr} ${year}, ${url}.`,
    },
  ];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStyle(id);
    setTimeout(() => {
      setCopiedStyle(null);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <section
        aria-label="Trích dẫn bài viết"
        className="relative space-y-5 overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_10px_32px_-18px_rgba(44,42,38,0.14)] sm:p-8"
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border-card)] pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
            <Quote className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-lg font-medium text-[var(--text-main)] sm:text-xl">
              {isEn ? 'Cite This Work' : 'Trích Dẫn Bài Viết (Cite This Work)'}
            </h3>
            <p className="font-serif text-xs italic text-[var(--text-muted)]">
              {isEn
                ? 'Academic citation standards for research and catechetical study'
                : 'Chuẩn trích dẫn học thuật dành cho nghiên cứu, giáo án và tham khảo thần học'}
            </p>
          </div>
        </div>

        <div className="space-y-3.5 pt-1">
          {citations.map((cite) => {
            const isCopied = copiedStyle === cite.id;

            return (
              <div
                key={cite.id}
                className="space-y-2 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-4 transition-colors hover:border-[var(--accent-gold)]/45"
              >
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold-text)]">
                    {cite.name}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleCopy(cite.id, cite.text)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-[11px] font-medium transition-colors ${
                      isCopied
                        ? 'border-[var(--cta-primary-bg)] bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)]'
                        : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--accent-gold)]/60 hover:text-[var(--text-main)]'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>{isEn ? 'Copied!' : 'Đã Sao Chép!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-[var(--accent-gold)]" />
                        <span>{isEn ? 'Copy' : 'Sao Chép'}</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="select-all break-words font-serif text-xs leading-relaxed text-[var(--text-muted)]">
                  {cite.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label={isEn ? 'License and Copyright' : 'Giấy phép và bản quyền'}
        className="relative space-y-4 overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_10px_32px_-18px_rgba(44,42,38,0.14)] sm:p-8"
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border-card)] pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
            <Scale className="h-4 w-4" />
          </div>
          <h3 className="font-display text-lg font-medium text-[var(--text-main)] sm:text-xl">
            {isEn ? 'License & Copyright' : 'Giấy Phép & Bản Quyền'}
          </h3>
        </div>

        <div className="space-y-3 pt-1 font-serif text-xs leading-relaxed text-[var(--text-muted)]">
          <p suppressHydrationWarning>
            {isEn ? (
              <>
                This treatise was composed by{' '}
                <strong className="text-[var(--text-main)]">{authorName}</strong> and published on
                VERIDU on <strong className="text-[var(--text-main)]">{formattedDate}</strong>.
              </>
            ) : (
              <>
                Bài viết được biên soạn bởi{' '}
                <strong className="text-[var(--text-main)]">{authorName}</strong>, phát hành trên
                nền tảng VERIDU vào ngày{' '}
                <strong className="text-[var(--text-main)]">{formattedDate}</strong>.
              </>
            )}
          </p>

          <div className="space-y-2 rounded-[18px] border border-[var(--accent-gold)]/25 bg-[var(--nav-pill-active)]/45 p-4 text-[var(--text-main)]">
            <div className="flex items-center gap-1.5 font-sans text-xs font-semibold text-[var(--accent-gold-text)]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
              <span>Creative Commons License: CC BY-NC-SA 4.0</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              {isEn ? (
                <>
                  This treatise is distributed under the{' '}
                  <strong className="text-[var(--text-main)]">
                    Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)
                  </strong>{' '}
                  license. Readers, catechists, and scholars are free to read, cite, and share this
                  material for non-commercial educational, pastoral, or scholarly purposes, provided
                  clear author attribution and a direct link to the original article on VERIDU are
                  preserved.
                </>
              ) : (
                <>
                  Nội dung này được phân phối theo giấy phép{' '}
                  <strong className="text-[var(--text-main)]">
                    Ghi nhận công của tác giả - Phi thương mại - Chia sẻ tương tự 4.0 Quốc tế
                  </strong>
                  . Quý độc giả và giáo lý viên được tự do sao chép, trích dẫn và phân phối lại cho
                  mục đích học tập, phụng vụ hoặc nghiên cứu phi thương mại, với điều kiện phải ghi
                  rõ nguồn tác giả và đặt liên kết dẫn trực tiếp về bài viết gốc trên VERIDU.
                </>
              )}
            </p>
          </div>

          <p className="text-[11px] italic text-[var(--text-muted)]">
            {isEn ? (
              <>
                For commercial publishing inquiries or high-volume print reproduction, please consult
                our{' '}
                <Link
                  href="/dieu-khoan-tac-gia"
                  prefetch={false}
                  className="text-[var(--accent-gold-text)] underline"
                >
                  Author &amp; Copyright Policy
                </Link>{' '}
                or contact the VERIDU Editorial Board.
              </>
            ) : (
              <>
                Mọi yêu cầu xuất bản ấn phẩm thương mại hoặc in ấn số lượng lớn, xin vui lòng xem
                thêm tại{' '}
                <Link
                  href="/dieu-khoan-tac-gia"
                  prefetch={false}
                  className="text-[var(--accent-gold-text)] underline"
                >
                  Điều Khoản Tác Giả &amp; Bản Quyền
                </Link>{' '}
                hoặc liên hệ Ban Biên Tập VERIDU.
              </>
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
