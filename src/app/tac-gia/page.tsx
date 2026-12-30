'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Feather,
  ShieldCheck,
  UploadCloud,
  CheckCircle2,
  Send,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { getStoredUser, UserProfile } from '@/lib/auth';
import TurnstileWidget from '@/components/TurnstileWidget';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialSectionHeader from '@/components/editorial/EditorialSectionHeader';

const ROLES_INFO = [
  {
    role: 'Quản Trị Viên (Admin)',
    level: 'Cấp độ 1',
    desc: 'Toàn quyền điều hành, phê duyệt bài viết, quản lý tài nguyên và phân quyền tác giả.',
    privileges: [
      'Kiểm duyệt bài viết & tài liệu',
      'Cấp quyền tác giả & giáo lý viên',
      'Quản trị cơ sở dữ liệu & Cài đặt hệ thống',
    ],
  },
  {
    role: 'Học Giả Thần Học (Scholar)',
    level: 'Cấp độ 2',
    desc: 'Linh mục, tu sĩ, giảng viên thần học và chuyên gia được xác thực huy hiệu vàng.',
    privileges: [
      'Xuất bản bài viết & khảo cứu trực tiếp',
      'Đăng tải sách và tài liệu chuyên sâu',
      'Huy hiệu Học Giả Xác Thực',
    ],
  },
  {
    role: 'Tác Giả & Giáo Lý Viên',
    level: 'Cấp độ 3',
    desc: 'Cộng tác viên biên soạn, giáo lý viên chia sẻ bài giảng, giáo án và tài nguyên đức tin.',
    privileges: [
      'Sử dụng VERIDU Creator Studio',
      'Gửi bài viết & tài liệu (.pdf, .docx, slide)',
      'Theo dõi lượt đọc & lượt tải tài nguyên',
    ],
  },
  {
    role: 'Học Viên & Giáo Dân',
    level: 'Cấp độ 4',
    desc: 'Thành viên cộng đồng học hỏi Kinh Thánh, Giáo Lý và tải tài nguyên miễn phí.',
    privileges: [
      'Khảo cứu Kinh Thánh & Giáo Lý',
      'Tham gia Đấu Trường Quiz',
      'Tải tài liệu & Nộp đơn làm tác giả',
    ],
  },
];

export default function AuthorsLandingPage() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authorsList, setAuthorsList] = useState<any[]>([]);
  const [loadingAuthors, setLoadingAuthors] = useState(true);

  const [fullName, setFullName] = useState('');
  const [christianName, setChristianName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [diocese, setDiocese] = useState('Tổng Giáo Phận Sài Gòn');
  const [parish, setParish] = useState('');
  const [roleApplied, setRoleApplied] = useState('catechist');
  const [bio, setBio] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [sampleWorkUrl, setSampleWorkUrl] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setCurrentUser(user);
      setFullName(user.displayName || user.username || '');
      setChristianName(user.christianName || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      if (user.diocese) setDiocese(user.diocese);
      if (user.parish) setParish(user.parish);
    }

    fetch('/api/authors/list')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAuthorsList(data);
      })
      .catch(() => {})
      .finally(() => setLoadingAuthors(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setStatusMessage({ type: 'error', text: 'Vui lòng điền đầy đủ họ tên và email!' });
      return;
    }
    if (!turnstileToken) {
      setStatusMessage({
        type: 'error',
        text: 'Vui lòng hoàn tất xác thực chống bot Cloudflare trước khi nộp đơn.',
      });
      return;
    }

    setSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/authors/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          full_name: fullName,
          christian_name: christianName,
          email,
          phone,
          diocese,
          parish,
          role_applied: roleApplied,
          bio,
          specialty,
          sample_work_url: sampleWorkUrl,
          turnstileToken,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({ type: 'success', text: data.message });
        setBio('');
        setSpecialty('');
        setSampleWorkUrl('');
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'Có lỗi xảy ra khi nộp đơn.' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Lỗi kết nối máy chủ.' });
    } finally {
      setSubmitting(false);
      setTurnstileReset((n) => n + 1);
      setTurnstileToken('');
    }
  };

  const isAdmin = currentUser?.role === 'Quản Trị Viên' || currentUser?.role === 'admin';

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] pb-24 font-sans text-[var(--text-main)] transition-colors duration-300">
      {/* ── 1. BRAND 2.0 EDITORIAL HERO ── */}
      <EditorialPageHero
        variant="editorial"
        align="center"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Tác Giả & Giáo Lý Viên' },
        ]}
        eyebrow="SỨ VỤ TÔNG ĐỒ TRUYỀN THÔNG CÔNG GIÁO"
        title="Tác Giả &"
        accentWord="Giáo Lý Viên"
        subtitle="Mạng lưới các Linh mục, Tu sĩ, Giáo lý viên, Giảng viên Thần học và Người làm truyền thông Công giáo cùng chung tay kiến tạo và lan tỏa kho tàng tri thức đức tin chuẩn mực."
        actions={
          <>
            {isAdmin && (
              <Link
                href="/admin"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/55 bg-[var(--nav-pill-active)] px-5 py-3 font-sans text-xs font-medium text-[var(--accent-gold-text)] transition-colors hover:border-[var(--accent-gold)]"
              >
                <Shield className="h-4 w-4 text-[var(--accent-gold)]" />
                <span>Trung Tâm Quản Trị &amp; Duyệt Đơn</span>
              </Link>
            )}

            <a
              href="#form-dang-ky"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-6 py-3 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
            >
              <Send className="h-4 w-4" />
              <span>Đăng Ký Trở Thành Tác Giả</span>
            </a>

            <Link
              href="/soan-bai"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-6 py-3 font-sans text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)]"
            >
              <UploadCloud className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>Vào Creator Studio</span>
            </Link>
          </>
        }
      />

      {/* ── 2. HỆ THỐNG PHÂN QUYỀN 4 CẤP ── */}
      <section className="mx-auto w-full max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="center"
          crestVariant="cross"
          eyebrow="HỆ THỐNG PHÂN QUYỀN & KIỂM DUYỆT"
          title="Cơ Chế Phân Cấp Tác Giả"
          subtitle="Mọi bài viết, giáo án và tài nguyên học tập đều được thẩm định cẩn trọng nhằm bảo đảm tính chính xác tín lý và tinh thần Hội Thánh."
        />

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ROLES_INFO.map((item) => (
            <div
              key={item.level}
              className="flex flex-col justify-between space-y-5 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] transition-colors hover:border-[var(--accent-gold)]/55"
            >
              <div className="space-y-3">
                <span className="inline-block rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] px-3 py-1 font-sans text-[11px] font-semibold text-[var(--accent-gold-text)]">
                  {item.role}
                </span>
                <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)]">
                  {item.desc}
                </p>
                <div className="space-y-1.5 border-t border-[var(--border-card)] pt-3">
                  <span className="block font-sans text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Quyền hạn chính
                  </span>
                  <ul className="space-y-1.5 font-serif text-xs text-[var(--text-main)]">
                    {item.privileges.map((p, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 text-right font-serif text-[11px] italic text-[var(--text-muted)]">
                {item.level}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 3. DANH SÁCH TÁC GIẢ TIÊU BIỂU ── */}
      <section className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="split"
          eyebrow={`${authorsList.length} HỌC GIẢ & GIÁO LÝ VIÊN XÁC THỰC`}
          title="Ban Biên Tập & Tác Giả"
        />

        {loadingAuthors ? (
          <div className="py-12 text-center font-serif text-xs text-[var(--accent-gold-text)]">
            Đang tải danh sách tác giả...
          </div>
        ) : authorsList.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {authorsList.map((author) => (
              <div
                key={author.id}
                className="group flex flex-col justify-between space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] transition-all hover:border-[var(--accent-gold)]/55"
              >
                <div className="flex items-start gap-4">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] font-display text-xl font-medium text-[var(--accent-gold-text)]">
                    {author.avatar_url ? (
                      <Image
                        src={author.avatar_url}
                        alt={author.full_name || 'Tác Giả'}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <span>{(author.christian_name || author.full_name || 'V')[0]}</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-display text-lg font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-gold-text)]">
                        {author.christian_name
                          ? `${author.christian_name} ${author.full_name}`
                          : author.full_name || 'Tác Giả'}
                      </h3>
                      {author.is_verified_author && (
                        <span title="Tác giả được xác thực">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                        </span>
                      )}
                    </div>
                    <span className="block font-sans text-[11px] font-medium text-[var(--accent-gold-text)]">
                      {author.specialty || author.role || 'Cộng Tác Viên VERIDU'}
                    </span>
                    <span className="block font-serif text-[11px] text-[var(--text-muted)]">
                      {author.diocese
                        ? `${author.diocese}${author.parish ? ` · ${author.parish}` : ''}`
                        : 'VERIDU Network'}
                    </span>
                  </div>
                </div>

                {author.bio && (
                  <p className="border-t border-[var(--border-card)]/60 pt-3 font-serif text-xs leading-relaxed text-[var(--text-muted)] line-clamp-3">
                    {author.bio}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-[var(--border-card)]/50 pt-3 text-xs">
                  <Link
                    href={`/tac-gia/${author.id}`}
                    prefetch={false}
                    className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[var(--accent-gold-text)] hover:underline"
                  >
                    <span>Xem Hồ Sơ &amp; Tác Phẩm</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-8 text-center font-serif text-xs text-[var(--text-muted)]">
            Chưa có tác giả nào trong danh sách. Hãy là người đầu tiên đăng ký cộng tác!
          </div>
        )}
      </section>

      {/* ── 4. FORM ĐĂNG KÝ TÁC GIẢ ── */}
      <section
        id="form-dang-ky"
        className="mx-auto w-full max-w-4xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="space-y-8 rounded-[28px] border border-[var(--accent-gold)]/35 bg-[var(--bg-card)] p-7 shadow-[0_14px_40px_-20px_rgba(44,42,38,0.16)] sm:p-12">
          <div className="space-y-2 border-b border-[var(--border-card)] pb-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
              <Feather className="h-5 w-5" />
            </div>
            <h2 className="font-display text-2xl font-medium text-[var(--text-main)] sm:text-3xl">
              Đơn Đăng Ký Trở Thành Tác Giả &amp; Giáo Lý Viên
            </h2>
            <p className="mx-auto max-w-xl font-serif text-xs text-[var(--text-muted)] sm:text-sm">
              Điền thông tin của bạn để Ban Quản Trị VERIDU xét duyệt và cấp quyền truy cập Creator
              Studio đăng bài &amp; gửi tài liệu.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-[20px] border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)]/60 p-4 font-serif text-xs text-[var(--text-main)] sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  Bạn đang đăng nhập bằng tài khoản <strong>Quản Trị Viên</strong>. Bạn có thể xem
                  và duyệt các đơn ứng tuyển tại Trung Tâm Quản Trị.
                </span>
              </div>
              <Link
                href="/admin"
                prefetch={false}
                className="shrink-0 whitespace-nowrap rounded-full bg-[var(--cta-primary-bg)] px-4 py-2 font-sans text-[11px] font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)]"
              >
                Vào Duyệt Đơn &rarr;
              </Link>
            </div>
          )}

          {statusMessage && (
            <div
              className={`flex items-center gap-2 rounded-[18px] border p-4 font-serif text-xs ${
                statusMessage.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <Shield className="h-4 w-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                  Tên Thánh (Bổn Mạng)
                </label>
                <input
                  type="text"
                  value={christianName}
                  onChange={(e) => setChristianName(e.target.value)}
                  placeholder="VD: Phêrô, Têrêsa, Giuse..."
                  className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                  Họ và Tên Đầy Đủ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A..."
                  className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                  Email Liên Lạc <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com..."
                  className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                  Số Điện Thoại / Zalo
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912345678..."
                  className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                  Giáo Phận
                </label>
                <input
                  type="text"
                  value={diocese}
                  onChange={(e) => setDiocese(e.target.value)}
                  placeholder="VD: Tổng Giáo Phận Sài Gòn, Hà Nội, Huế, Xuân Lộc..."
                  className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                  Giáo Xứ / Dòng Tu
                </label>
                <input
                  type="text"
                  value={parish}
                  onChange={(e) => setParish(e.target.value)}
                  placeholder="VD: Giáo xứ Tân Định, Dòng Tên, Dòng Đa Minh..."
                  className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                Vai Trò / Chuyên Môn Ứng Tuyển
              </label>
              <select
                value={roleApplied}
                onChange={(e) => setRoleApplied(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
              >
                <option value="catechist">
                  Giáo Lý Viên (Soạn bài giảng, giáo án, tài nguyên giáo lý)
                </option>
                <option value="author">
                  Tác Giả / Người Viết Khảo Cứu (Biên soạn bài viết thần học, phụng vụ, suy niệm)
                </option>
                <option value="scholar">
                  Linh Mục / Tu Sĩ / Học Giả Thần Học (Hội đồng biên soạn &amp; Cố vấn học thuật)
                </option>
                <option value="translator">
                  Dịch Giả / Biên Tập Ngôn Ngữ (Dịch thuật tài liệu Vatican, Kinh Thánh)
                </option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                Chuyên Môn &amp; Lĩnh Vực Đóng Góp
              </label>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="VD: Thần học Tín lý, Giáo lý Tân Tòng, Thánh Nhạc, Lịch sử Hội Thánh..."
                className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                Giới Thiệu Bản Thân &amp; Quá Trình Mục Vụ
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Chia sẻ đôi nét về quá trình phục vụ giáo xứ, chuyên môn đào tạo thần học, hoặc kinh nghiệm dạy giáo lý của bạn..."
                className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 font-serif text-xs leading-relaxed text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-sans text-xs font-medium text-[var(--text-muted)]">
                Đường Dẫn Bài Viết Mẫu Hoặc Tài Liệu (Google Drive / Website / Bài báo)
              </label>
              <input
                type="url"
                value={sampleWorkUrl}
                onChange={(e) => setSampleWorkUrl(e.target.value)}
                placeholder="https://drive.google.com/... hoặc https://..."
                className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-main)] p-3 font-mono text-[11px] text-[var(--text-main)] outline-none transition-colors focus:border-[var(--accent-gold)]"
              />
            </div>

            <TurnstileWidget
              action="author_apply"
              onToken={setTurnstileToken}
              resetSignal={turnstileReset}
            />

            <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--border-card)] pt-5 sm:flex-row">
              <span className="font-serif text-[11px] italic text-[var(--text-muted)]">
                * Thông tin của bạn được bảo mật tuyệt đối và chỉ dùng cho mục đích xác thực tác
                giả.
              </span>

              <button
                type="submit"
                disabled={submitting || !turnstileToken}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-8 py-3 font-sans text-xs font-medium text-[var(--cta-primary-fg)] transition-colors hover:bg-[var(--cta-primary-hover)] disabled:opacity-50 sm:w-auto"
              >
                {submitting ? (
                  <span>Đang gửi hồ sơ...</span>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Nộp Đơn Ứng Tuyển Tác Giả</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
