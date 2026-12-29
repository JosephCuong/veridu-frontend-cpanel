import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Download,
  FileArchive,
  BookOpen,
  ShieldCheck,
  WifiOff,
  Cloud,
  Layers,
  Calendar,
  FileText,
  CheckCircle,
  HelpCircle,
  Lock,
} from 'lucide-react';
import { VeriduStarIcon } from '@/components/icons/VeriduIcons';
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabaseClient';
import AppShowcaseGallery from '@/components/AppShowcaseGallery';
import EditorialPageHero from '@/components/editorial/EditorialPageHero';
import EditorialSectionHeader from '@/components/editorial/EditorialSectionHeader';

export const revalidate = 60;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Tải Ứng Dụng VERIDU cho Windows — Nghiên Cứu Kinh Thánh Đa Khung',
  description:
    'Tải miễn phí phần mềm VERIDU v1.2.0 cho Windows 64-bit: trọn bộ 73 sách Kinh Thánh 2 bản dịch CGKPV & Lm. Nguyễn Thế Thuấn, đọc đa khung song song, Lịch Phụng Vụ Việt Nam 2027 Offline, Passage Guide và Sách Giáo Lý Hội Thánh Công Giáo.',
  alternates: {
    canonical: `${SITE_URL}/ung-dung`,
  },
  openGraph: {
    title: 'VERIDU cho Windows — Phần Mềm Nghiên Cứu Kinh Thánh Công Giáo',
    description:
      'Đọc Kinh Thánh đa khung 2 bản dịch, Lịch Phụng Vụ ngoại tuyến, Sổ Tay học hỏi và Thư Viện Giáo Lý Hội Thánh Công Giáo.',
    url: `${SITE_URL}/ung-dung`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
    images: ['/images/app-v1/banner.webp'],
  },
};

function isLiveDownloadUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) return false;
  const normalized = trimmed.replace(/\/+$/, '').toLowerCase();
  if (
    normalized === 'https://www.cruxveritatis.org' ||
    normalized === 'https://cruxveritatis.org' ||
    normalized === 'https://www.cruxveritatis.org/ung-dung' ||
    normalized === 'https://cruxveritatis.org/ung-dung'
  ) {
    return false;
  }
  return true;
}

export default async function DesktopAppDownloadPage() {
  let latestRelease: any = null;
  let publishedResources: any[] = [];

  try {
    const headers = {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
    };
    const [relRes, resListRes] = await Promise.all([
      fetch(
        `${supabaseUrl}/rest/v1/desktop_releases?is_latest=eq.true&select=version,release_notes,setup_url,portable_url,sha256,published_at&order=published_at.desc&limit=1`,
        { headers, next: { revalidate: 60 } }
      ),
      fetch(
        `${supabaseUrl}/rest/v1/desktop_resources?is_published=eq.true&select=pack_id,title,subtitle,version,item_count,file_size_bytes,access_tier&order=created_at.desc`,
        { headers, next: { revalidate: 60 } }
      ),
    ]);
    if (relRes.ok) {
      const rows = await relRes.json();
      if (Array.isArray(rows) && rows.length > 0) latestRelease = rows[0];
    }
    if (resListRes.ok) {
      const rows = await resListRes.json();
      if (Array.isArray(rows)) publishedResources = rows;
    }
  } catch (e) {
    console.warn('Could not fetch desktop_releases:', e);
  }

  const version = latestRelease?.version || '1.2.0';
  const setupUrl = latestRelease?.setup_url || '';
  const portableUrl = latestRelease?.portable_url || '';
  const sha256 =
    latestRelease?.sha256 || '3e5a65ac15559b5dd95d65392a440912a1ba0da3c4a046511978bd6199bf2bf9';
  const releaseNotes =
    latestRelease?.release_notes ||
    'VERIDU v1.2.0 (Windows 64-bit) — Lịch Phụng Vụ Việt Nam 2027 (HĐGMVN): cập nhật trọn bộ 365 ngày Lịch Phụng Vụ 2027 ngoại tuyến, điều chỉnh Lễ Chúa Lên Trời sang Chủ Nhật 09/05/2027, hiển thị liền mạch các bài đọc dài xuyên chương và tối ưu độ ổn định trên Windows 10/11 64-bit.';

  const hasLiveSetup = isLiveDownloadUrl(setupUrl);
  const hasLivePortable = isLiveDownloadUrl(portableUrl);

  const features = [
    {
      icon: Layers,
      title: 'Đọc Đa Khung & Đối Chiếu Song Song',
      desc: 'Mở 1, 2 hoặc 3 khung cùng lúc với Link Sets A/B/C đồng bộ cuộn giữa bản dịch CGKPV, Lm. Nguyễn Thế Thuấn, Sổ Tay và Giáo Lý.',
    },
    {
      icon: BookOpen,
      title: 'Trọn Bộ 73 Sách Kinh Thánh Công Giáo',
      desc: 'Bảng lưới chọn nhanh 46 sách Cựu Ước & 27 sách Tân Ước, chọn dải nhiều câu (Shift+Click), tô sáng và tìm kiếm đa từ tức thì.',
    },
    {
      icon: Calendar,
      title: 'Lịch Phụng Vụ Đọc Trọn Văn Offline',
      desc: 'Tích hợp trọn bộ 365 ngày Lịch Phụng Vụ Việt Nam 2027 (HĐGMVN): hiển thị màu áo lễ, bậc lễ, Bài Đọc I, Đáp Ca, Bài Đọc II và Tin Mừng hoàn toàn không cần mạng.',
    },
    {
      icon: VeriduStarIcon,
      title: 'Khám Phá Câu & Thiệp Lời Chúa',
      desc: 'Tính năng Passage Guide liên kết chéo câu Kinh Thánh với số Giáo Lý, ghi chú cá nhân và xuất ảnh Thiệp Lời Chúa trang nhã.',
    },
    {
      icon: ShieldCheck,
      title: '3 Chế Độ Nền & Tối Ưu Thị Giác',
      desc: 'Chuyển mượt giữa Nền Sáng, Giấy Ngà (Sepia) và Nền Tối; tùy chỉnh cỡ chữ, giãn dòng và tự nhớ bố cục cửa sổ.',
    },
    {
      icon: Cloud,
      title: 'Kho Giáo Lý & Video VERIDU',
      desc: 'Đăng nhập bằng tài khoản CruxVeritatis để tải Sách Giáo Lý Hội Thánh Công Giáo (2.865 số) và xem video học thuật trực tiếp.',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-24 text-[var(--text-main)]">
      {/* ── BRAND 2.0 EDITORIAL HERO ── */}
      <EditorialPageHero
        variant="editorial"
        align="center"
        showWave
        breadcrumb={[
          { label: 'Trang Chủ', href: '/' },
          { label: 'Ứng Dụng Windows' },
        ]}
        eyebrow={`VERIDU CHO WINDOWS 10 / 11 (64-BIT) · v${version}`}
        title="Không Gian Kinh Thánh"
        accentWord="Trên Máy Tính"
        subtitle="Thiết kế tinh gọn, đọc Kinh Thánh đa khung 2 bản dịch, tra cứu Lịch Phụng Vụ trọn văn hoàn toàn Ngoại Tuyến (Offline) và đồng bộ Thư Viện Giáo Lý khi kết nối tài khoản VERIDU."
        actions={
          <>
            {hasLiveSetup ? (
              <a
                href={setupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--cta-primary-bg)] px-7 py-3.5 font-sans text-xs font-medium tracking-wide text-[var(--cta-primary-fg)] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[var(--cta-primary-hover)] sm:w-auto sm:text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Tải Bộ Cài Đặt Windows (.exe · 44 MB)</span>
              </a>
            ) : (
              <div className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--nav-pill-active)] px-6 py-3.5 font-sans text-xs font-medium text-[var(--text-main)] sm:w-auto sm:text-sm">
                <Download className="h-4 w-4 text-[var(--accent-gold)]" />
                <span>Bộ cài v{version} (.exe) đang hoàn tất liên kết tải</span>
              </div>
            )}

            {hasLivePortable && (
              <a
                href={portableUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-6 py-3.5 font-sans text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent-gold)]/60 sm:w-auto sm:text-sm"
              >
                <FileArchive className="h-4 w-4 text-[var(--accent-gold)]" />
                <span>Bản Portable (.zip · 47 MB)</span>
              </a>
            )}

            <Link
              href="/ung-dung/huong-dan"
              prefetch={false}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-5 py-3.5 font-sans text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--accent-gold)]/60 hover:text-[var(--accent-gold-text)] sm:w-auto sm:text-sm"
            >
              <FileText className="h-4 w-4" />
              <span>Hướng Dẫn Cài Đặt</span>
            </Link>
          </>
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 font-sans text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Miễn phí 100%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Đã ký số Authenticode
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Không quảng cáo · Chạy Offline
          </span>
        </div>

        <div className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-2 shadow-[0_18px_48px_-20px_rgba(44,42,38,0.2)] sm:p-3">
          <AppShowcaseGallery />
        </div>
      </EditorialPageHero>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-14 sm:px-6 lg:px-8">
        {/* ── KEY FEATURES GRID ── */}
        <section className="space-y-8">
          <EditorialSectionHeader
            align="center"
            crestVariant="cross"
            eyebrow="TRẢI NGHIỆM NGHIÊN CỨU CHUYÊN SÂU"
            title={`Tính Năng Nổi Bật v${version}`}
            subtitle="Được tinh chỉnh dành riêng cho việc đọc, suy niệm, soạn bài chia sẻ và nghiên cứu Thánh Kinh hằng ngày."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="space-y-3 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] transition-all hover:border-[var(--accent-gold)]/55"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-medium text-[var(--text-main)]">
                    {f.title}
                  </h3>
                  <p className="font-serif text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── OFFLINE VS ONLINE COMPARISON ── */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                <WifiOff className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-medium text-[var(--text-main)]">
                  Dùng Hoàn Toàn Ngoại Tuyến (Offline)
                </h3>
                <p className="font-serif text-xs italic text-[var(--text-muted)]">
                  Không cần Internet · Không bắt buộc đăng nhập
                </p>
              </div>
            </div>
            <ul className="space-y-2.5 font-serif text-xs text-[var(--text-muted)] sm:text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  Đọc trọn bộ 73 sách Kinh Thánh 2 bản dịch (CGKPV &amp; Lm. Nguyễn Thế Thuấn) đa
                  khung song song.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>Xem Lịch Phụng Vụ &amp; đọc trọn văn các Bài Đọc hằng ngày mọi lúc mọi nơi.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  Tìm kiếm toàn văn, tô sáng, viết Sổ Tay, sao lưu/khôi phục dữ liệu cục bộ và tạo
                  Thiệp Lời Chúa.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  Các gói Giáo Lý đã tải về máy tiếp tục đọc ngoại tuyến bình thường sau khi ngắt
                  mạng.
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-4 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
                <Cloud className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-medium text-[var(--text-main)]">
                  Khi Kết Nối Tài Khoản VERIDU (Online)
                </h3>
                <p className="font-serif text-xs italic text-[var(--text-muted)]">
                  Dùng chung tài khoản với website cruxveritatis.org
                </p>
              </div>
            </div>
            <ul className="space-y-2.5 font-serif text-xs text-[var(--text-muted)] sm:text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  Tải và mở khóa Sách Giáo Lý Hội Thánh Công Giáo (2.865 số) cùng các gói tài liệu
                  mở rộng.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>Xem trực tiếp bài giảng &amp; video từ kênh YouTube VERIDU ngay trong ứng dụng.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  Tự động nhận thông báo khi có phiên bản VERIDU mới và quản lý máy tính gắn kết
                  tại trang{' '}
                  <Link
                    href="/ho-so?tab=desktop"
                    rel="nofollow"
                    prefetch={false}
                    className="font-semibold text-[var(--accent-gold-text)] underline"
                  >
                    Hồ Sơ
                  </Link>
                  .
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* ── SMARTSCREEN & SHA-256 TRUST SECTION ── */}
        <section className="space-y-5 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-[0_8px_28px_-16px_rgba(44,42,38,0.12)] sm:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--border-card)] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] text-[var(--accent-gold)]">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-medium text-[var(--text-main)]">
                Hướng Dẫn Cài Đặt An Toàn &amp; Kiểm Tra Toàn Vẹn Tệp
              </h2>
              <p className="font-serif text-xs italic text-[var(--text-muted)]">
                Xử lý thông báo Windows SmartScreen cho ứng dụng mới phát hành
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 font-serif text-xs md:grid-cols-3 sm:text-sm">
            <div className="space-y-1.5 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-4">
              <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold-text)]">
                Bước 1 · Tải &amp; Mở Bộ Cài
              </div>
              <p className="leading-relaxed text-[var(--text-muted)]">
                Chạy tệp <code>VERIDU_v{version}_Setup_Win64.exe</code> (cài đặt đầy đủ có biểu
                tượng Desktop &amp; Start Menu) hoặc giải nén bản <code>Portable.zip</code> để chạy
                ngay không cần quyền quản trị.
              </p>
            </div>
            <div className="space-y-1.5 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-4">
              <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold-text)]">
                Bước 2 · Nếu Hiện Màn Hình Xanh Windows
              </div>
              <p className="leading-relaxed text-[var(--text-muted)]">
                Vì ứng dụng mới phát hành rộng rãi nên Windows Defender SmartScreen có thể hiển thị
                cảnh báo <em>&ldquo;Windows protected your PC&rdquo;</em>. Hãy nhấn{' '}
                <strong>More info</strong> → chọn <strong>Run anyway</strong>.
              </p>
            </div>
            <div className="space-y-1.5 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-4">
              <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold-text)]">
                Bước 3 · Bảo Mật &amp; Toàn Vẹn SHA-256
              </div>
              <p className="leading-relaxed text-[var(--text-muted)]">
                Bạn có thể đối chiếu mã băm SHA-256 chính thức của bộ cài bên dưới bằng lệnh{' '}
                <code>certutil -hashfile</code> trên Windows để đảm bảo tệp không bị chỉnh sửa.
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-[18px] border border-[var(--border-card)] bg-[var(--bg-main)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-sans text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[var(--text-main)]">
                <Lock className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                Mã SHA-256 chính thức (VERIDU_v{version}_Setup_Win64.exe):
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Windows 10 / 11 (x64) · WebView2 tích hợp sẵn
              </span>
            </div>
            <div className="select-all break-all rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 font-mono text-[11px] text-[var(--accent-gold-text)] sm:text-xs">
              {sha256}
            </div>
            <p className="whitespace-pre-line pt-1 font-serif text-xs leading-relaxed text-[var(--text-muted)]">
              <strong className="text-[var(--text-main)]">Ghi chú phát hành v{version}:</strong>{' '}
              {releaseNotes}
            </p>
            <div className="pt-2">
              <Link
                href="/ung-dung/huong-dan"
                prefetch={false}
                className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[var(--accent-gold-text)] hover:underline"
              >
                <span>Xem cẩm nang hướng dẫn cài đặt, sử dụng &amp; phím tắt chi tiết →</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── AVAILABLE DESKTOP RESOURCE PACKS ── */}
        {publishedResources.length > 0 && (
          <section className="space-y-6">
            <EditorialSectionHeader
              align="split"
              eyebrow="TÀI NGUYÊN MỞ RỘNG"
              title="Kho Tài Nguyên Tích Hợp"
              actionLabel="Quản lý thiết bị & gói"
              actionHref="/ho-so?tab=desktop"
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {publishedResources.map((pack) => (
                <div
                  key={pack.pack_id}
                  className="flex flex-col justify-between space-y-2 rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-medium text-[var(--text-main)]">
                      {pack.title}
                    </h3>
                    <span className="shrink-0 rounded-full border border-[var(--accent-gold)]/30 bg-[var(--nav-pill-active)] px-2.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-gold-text)]">
                      {pack.access_tier === 'free' ? 'Miễn Phí' : 'Thành Viên'}
                    </span>
                  </div>
                  {pack.subtitle && (
                    <p className="font-serif text-xs text-[var(--text-muted)]">{pack.subtitle}</p>
                  )}
                  <div className="pt-1 font-mono text-[11px] text-[var(--text-muted)]">
                    Phiên bản {pack.version} · {pack.item_count?.toLocaleString('vi-VN')} đề mục ·{' '}
                    {pack.file_size_bytes
                      ? `${(pack.file_size_bytes / (1024 * 1024)).toFixed(1)} MB`
                      : ''}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
