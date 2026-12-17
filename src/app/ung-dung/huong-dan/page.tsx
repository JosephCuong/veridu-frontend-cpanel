import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle,
  Cloud,
  Download,
  ExternalLink,
  FileArchive,
  FolderArchive,
  Keyboard,
  Layers,
  Lock,
  Monitor,
  NotebookPen,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tv,
  WifiOff,
} from 'lucide-react';
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabaseClient';

export const revalidate = 60;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Hướng Dẫn Cài Đặt & Sử Dụng VERIDU cho Windows',
  description:
    'Cẩm nang hướng dẫn cài đặt, khắc phục Windows SmartScreen, kiểm tra mã SHA-256, sử dụng ngoại tuyến (Offline), đồng bộ Thư Viện Giáo Lý và bảng phím tắt nhanh của phần mềm VERIDU cho Windows.',
  alternates: {
    canonical: `${SITE_URL}/ung-dung/huong-dan`,
  },
  openGraph: {
    title: 'Hướng Dẫn Cài Đặt & Sử Dụng VERIDU cho Windows',
    description:
      'Hướng dẫn từng bước cài đặt bản Setup & Portable, dùng 100% Offline 73 sách Kinh Thánh, Lịch Phụng Vụ trọn văn, Passage Guide và Sổ Tay trên VERIDU.',
    url: `${SITE_URL}/ung-dung/huong-dan`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'article',
    images: ['/images/app-v1/banner.webp'],
  },
};

export default async function DesktopAppGuidePage() {
  let latestRelease: { version?: string; sha256?: string } | null = null;

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/desktop_releases?is_latest=eq.true&select=version,sha256&order=published_at.desc&limit=1`,
      {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
        next: { revalidate: 60 },
      }
    );
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        latestRelease = rows[0];
      }
    }
  } catch (e) {
    console.warn('Could not fetch latest desktop_releases for guide page:', e);
  }

  const version = latestRelease?.version || '1.1.0';
  const sha256 =
    latestRelease?.sha256 ||
    '373cc679768716ad85ec0cb8a1654128e3749b32bbc13207bf977f21f48d66e4';

  const quickNav = [
    { href: '#cai-dat', label: '1. Hệ Thống & Cài Đặt' },
    { href: '#ngoai-tuyen', label: '2. Ngoại Tuyến & Thư Viện' },
    { href: '#tinh-nang', label: '3. Tính Năng Chính' },
    { href: '#phim-tat', label: '4. Phím Tắt Nhanh' },
    { href: '#ban-quyen', label: '5. Bản Quyền & Kênh Chính Thức' },
  ];

  const coreFeatures = [
    {
      icon: Layers,
      title: 'Kinh Thánh Đa Khung & Đồng Bộ A / B / C',
      desc: 'Bấm Kinh Thánh trên thanh trên cùng để chọn nhanh bố cục 1 Khung / 2 Khung / 3 Khung / Sách + KT. Kéo đường ranh giới giữa các khung để chỉnh độ rộng và bấm chữ A / B / C trên đầu mỗi khung để cuộn đồng bộ chương & câu cùng nhau.',
    },
    {
      icon: BookOpen,
      title: 'Bảng Lưới 73 Sách & Chương',
      desc: 'Bấm trực tiếp vào tên sách trên thanh đầu khung để mở Bảng Lưới 73 Sách & Chương chọn chỉ bằng 1 chạm, hoặc bấm nút 73 Sách để bật ngăn mục lục bên trái.',
    },
    {
      icon: Sparkles,
      title: 'Chọn Nhiều Câu Liên Tiếp (Shift + Click)',
      desc: 'Bấm chọn câu đầu tiên, giữ phím Shift và bấm câu cuối cùng để chọn trọn một đoạn (ví dụ Ga 3,16-18), sau đó bấm Tô màu, Sao Chép, Song Song (chép cả 2 bản dịch) hoặc tạo Thiệp Ảnh Lời Chúa.',
    },
    {
      icon: SlidersHorizontal,
      title: 'Tùy Chỉnh Giao Diện (Aa) & Tập Trung',
      desc: 'Bấm nút Aa góc trên phải để chọn 3 chế độ nền (Sáng • Giấy Ngà dịu mắt • Tối), cỡ chữ (A- / A+), kiểu chữ và Giãn dòng (Gọn / Vừa / Thoáng). Bấm Tập Trung (Ctrl+Shift+F) để đọc toàn màn hình; bấm Esc để thoát.',
    },
    {
      icon: Calendar,
      title: 'Lịch Phụng Vụ Trọn Văn 100% Offline',
      desc: 'Vào mục Phụng Vụ hoặc bấm Đọc Trọn Bài Đọc ngay trên Trang Chủ để xem toàn văn Bài Đọc I, Đáp Ca, Bài Đọc II, Tin Mừng hằng ngày, kèm nút Sao Chép Toàn Bộ Bài Đọc và Mở Soạn Bài Giảng (2 Khung).',
    },
    {
      icon: ShieldCheck,
      title: 'Khám Phá Câu (Passage Guide)',
      desc: 'Chọn một câu Kinh Thánh rồi bấm nút Khám Phá ở thanh phía dưới để xem nhanh các ngày Phụng Vụ công bố đoạn này, các số Giáo Lý (GLHTCG) liên quan, thuật ngữ Từ Điển Thần Học và ghi chú cá nhân.',
    },
    {
      icon: Search,
      title: 'Tìm Kiếm Nâng Cao (Ctrl + K)',
      desc: 'Gõ trực tiếp mã câu (ví dụ Ga 3,16 hoặc Tv 23), tên sách hoặc cụm từ bất kỳ — hỗ trợ gõ tiếng Việt không dấu, tra cứu đa từ rời và lọc theo 8 nhóm sách Cựu Ước / Tân Ước.',
    },
    {
      icon: NotebookPen,
      title: 'Sổ Tay Cá Nhân & Sao Lưu An Toàn',
      desc: 'Gắn #tag (ví dụ #MuaVong, #GiangLe) để tự phân nhóm ghi chú. Vào menu Tài Khoản → Sao Lưu & Xuất Sổ Tay để tải tệp .json khôi phục khi đổi máy, hoặc xuất ra Markdown (.md) và trang in Word (.html).',
    },
    {
      icon: Tv,
      title: 'Xem Video Học Thuật & Chế Độ PiP',
      desc: 'Bấm Mở Video trên Trang Chủ để xem các bài giảng từ kênh YouTube chính thức @veridu.net-gmail ở khung lớn hoặc thu nhỏ PiP góc màn hình để vừa nghe vừa đọc Kinh Thánh.',
    },
  ];

  const shortcuts = [
    {
      keys: ['Ctrl', 'K'],
      desc: 'Đi tới nhanh câu Kinh Thánh (vd: Ga 3,16), tên sách hoặc tra cứu toàn văn',
    },
    {
      keys: ['Ctrl', 'L'],
      desc: 'Mở / đóng cửa sổ Thư Viện Tài Nguyên',
    },
    {
      keys: ['Ctrl', 'Shift', 'F'],
      desc: 'Bật / tắt Chế độ Đọc Tập Trung toàn màn hình',
    },
    {
      keys: ['Alt', '← / →'],
      desc: 'Quay lại / Tiến tới vị trí đọc trước đó',
    },
    {
      keys: ['Shift', 'Click'],
      desc: 'Chọn dải nhiều câu Kinh Thánh liên tiếp để tô màu, sao chép hoặc tạo thiệp',
    },
    {
      keys: ['Esc'],
      desc: 'Đóng cửa sổ phụ, thoát chế độ Tập Trung hoặc đóng khung Video',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] pt-24 md:pt-28 pb-24">
      {/* ── HERO HEADER ── */}
      <section className="border-b border-[var(--border-card)] bg-gradient-to-b from-amber-500/[0.08] via-amber-500/[0.02] to-transparent">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/ung-dung"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-serif font-bold text-amber-700 dark:text-amber-400 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại trang tải VERIDU</span>
            </Link>

            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-serif font-bold">
              <Monitor className="w-3.5 h-3.5" />
              <span>Phiên bản v{version} · Windows 64-bit</span>
            </span>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400">
              CẨM NANG NGƯỜI DÙNG
            </p>
            <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-[var(--text-main)] leading-tight">
              Hướng Dẫn Cài Đặt &amp; Sử Dụng VERIDU
            </h1>
            <p className="text-sm sm:text-base font-serif text-[var(--text-muted)] leading-relaxed max-w-3xl">
              <strong>VERIDU</strong> là ứng dụng đọc và tra cứu Kinh Thánh Công Giáo (trọn bộ 73 sách),
              Lịch Phụng Vụ hằng ngày và Thư viện tài nguyên trên máy tính Windows — được thiết kế ưu
              tiên sử dụng <strong>ngoại tuyến (Offline)</strong>, giao diện tối giản và bảo vệ an toàn dữ
              liệu ghi chú cá nhân.
            </p>
          </div>

          {/* Quick Jump Nav & Download CTA */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {quickNav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] hover:border-amber-500/60 border border-[var(--border-card)] text-xs font-serif font-bold text-[var(--text-muted)] hover:text-amber-700 dark:hover:text-amber-300 transition"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/ung-dung"
              className="ml-auto px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white text-xs font-serif font-bold shadow-md shadow-amber-500/20 inline-flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải Bộ Cài v{version}</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        {/* ── SECTION 1: SYSTEM REQUIREMENTS & INSTALLATION ── */}
        <section
          id="cai-dat"
          className="scroll-mt-28 p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-lg space-y-6"
        >
          <div className="space-y-1.5 border-b border-[var(--border-card)] pb-4">
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)]">
              1. Yêu Cầu Hệ Thống &amp; Cài Đặt
            </h2>
            <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
              <strong>Yêu cầu:</strong> Windows 10 hoặc Windows 11 (64-bit), dung lượng trống khoảng{' '}
              <strong>120 MB</strong>, có Microsoft Edge WebView2 (mặc định có sẵn trên Windows 11 và đa
              số máy Windows 10 đã cập nhật).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-amber-500/30 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                    Cách 1: Bản Cài Đặt Chuẩn (Khuyên dùng)
                  </h3>
                  <p className="text-[11px] font-mono text-amber-700 dark:text-amber-400">
                    VERIDU_v{version}_Setup_Win64.exe
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                Nhấp đúp tệp cài đặt và bấm <strong>Next → Install</strong>. Không yêu cầu quyền Quản trị
                viên (Administrator), tự động tạo biểu tượng <strong>VERIDU</strong> ngoài màn hình
                Desktop &amp; Start Menu và hỗ trợ gỡ cài đặt chuẩn Windows.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <FileArchive className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                    Cách 2: Bản Di Động (Không cần cài)
                  </h3>
                  <p className="text-[11px] font-mono text-sky-700 dark:text-sky-400">
                    VERIDU_v{version}_Portable_Win64.zip
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                Giải nén toàn bộ tệp <code>.zip</code> vào một thư mục trên ổ đĩa máy tính (không mở chạy
                trực tiếp bên trong tệp nén), mở thư mục <code>VERIDU_Bible_Studio</code> và nhấp đúp{' '}
                <code>VERIDU_Bible_Studio.exe</code>.
              </p>
            </div>
          </div>

          {/* Windows SmartScreen Alert */}
          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3.5">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm font-serif">
              <div className="font-bold text-amber-800 dark:text-amber-300">
                Lưu ý khi mở lần đầu (Windows SmartScreen)
              </div>
              <p className="text-[var(--text-muted)] leading-relaxed">
                Vì ứng dụng mới phát hành rộng rãi nên lần đầu tải từ Internet về, Windows có thể hiển
                thị bảng cảnh báo xanh <em>&ldquo;Windows protected your PC&rdquo;</em>. Đây là cơ chế
                cảnh báo mặc định của Windows Defender — bạn chỉ cần bấm{' '}
                <strong className="text-[var(--text-main)]">More info (Thông tin thêm)</strong> → chọn{' '}
                <strong className="text-[var(--text-main)]">Run anyway (Vẫn chạy)</strong> để mở ứng
                dụng bình thường.
              </p>
            </div>
          </div>

          {/* SHA-256 Verification Box */}
          <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif">
              <span className="font-bold text-[var(--text-main)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-500" />
                <span>Mã SHA-256 chính thức (VERIDU_v{version}_Setup_Win64.exe):</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                certutil -hashfile &lt;tệp&gt; SHA256
              </span>
            </div>
            <div className="font-mono text-[11px] sm:text-xs break-all p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-amber-700 dark:text-amber-300 select-all">
              {sha256}
            </div>
          </div>
        </section>

        {/* ── SECTION 2: OFFLINE & LIBRARY SYNC ── */}
        <section
          id="ngoai-tuyen"
          className="scroll-mt-28 p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-lg space-y-6"
        >
          <div className="space-y-1.5 border-b border-[var(--border-card)] pb-4">
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)]">
              2. Cách Dùng Ngoại Tuyến (Offline) &amp; Đồng Bộ Thư Viện (Online)
            </h2>
            <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)]">
              Chủ động chọn chế độ sử dụng phù hợp với nhu cầu học hỏi và kết nối mạng của bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <WifiOff className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                A. 100% Ngoại Tuyến Ngay Khi Cài
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-1" />
                  <span>Không cần mạng, không bắt buộc đăng nhập.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-1" />
                  <span>
                    Trọn bộ <strong>73 sách Kinh Thánh</strong> (2 bản dịch <em>CGKPV</em> &amp;{' '}
                    <em>Lm. Nguyễn Thế Thuấn</em>), đọc đa khung và tra cứu toàn văn.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-1" />
                  <span>
                    Lịch Phụng Vụ trọn văn hằng ngày, Khám Phá Câu, Từ Điển Thần Học, Sổ Tay và Thiệp
                    Lời Chúa.
                  </span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Cloud className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                B. Tải Thêm Tài Nguyên Thư Viện
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-1" />
                  <span>
                    Bấm <strong>Đăng Nhập</strong> ở góc trên phải bằng tài khoản CruxVeritatis.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-1" />
                  <span>
                    Mở <strong>Thư Viện (Ctrl+L)</strong> → chọn <strong>Có Sẵn Để Tải Về</strong> để
                    tải gói <em>Giáo Lý Hội Thánh Công Giáo</em> và các đầu sách mới đọc Offline lâu dài.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-1" />
                  <span>
                    Mỗi tài khoản kích hoạt trên <strong>1 thiết bị</strong> (có thể gỡ máy cũ tại{' '}
                    <Link href="/ho-so?tab=desktop" rel="nofollow" prefetch={false} className="text-amber-600 dark:text-amber-400 underline font-bold">
                      Hồ Sơ
                    </Link>{' '}
                    khi đổi máy).
                  </span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <FolderArchive className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                C. Chế Độ Ngoại Tuyến Chủ Động
              </h3>
              <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                Trong menu <strong>Tài Khoản</strong> góc trên bên phải của ứng dụng, bạn có thể bật{' '}
                <strong>Chế Độ Ngoại Tuyến</strong> bất cứ lúc nào nếu muốn VERIDU hoạt động hoàn toàn
                cục bộ trên máy tính, không gửi bất kỳ kết nối nào ra Internet.
              </p>
            </div>
          </div>
        </section>

        {/* ── SECTION 3: CORE FEATURES WALKTHROUGH ── */}
        <section id="tinh-nang" className="scroll-mt-28 space-y-5">
          <div className="space-y-1">
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)]">
              3. Hướng Dẫn Nhanh Các Tính Năng Chính
            </h2>
            <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)]">
              Tóm lược thao tác nhanh cho mọi công cụ nghiên cứu Thánh Kinh &amp; Phụng Vụ trong ứng dụng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coreFeatures.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/40 shadow-md transition space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── SECTION 4: KEYBOARD SHORTCUTS ── */}
        <section
          id="phim-tat"
          className="scroll-mt-28 p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-lg space-y-5"
        >
          <div className="flex items-center gap-3 border-b border-[var(--border-card)] pb-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)]">
                4. Bảng Phím Tắt Nhanh
              </h2>
              <p className="text-xs font-serif text-[var(--text-muted)]">
                Thao tác tức thì bằng bàn phím khi đang đọc hoặc soạn bài chia sẻ
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-card)] text-xs font-serif uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  <th className="py-3 pr-4 w-44 sm:w-52">Phím tắt</th>
                  <th className="py-3">Chức năng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-card)]/60 text-xs sm:text-sm font-serif">
                {shortcuts.map((row) => (
                  <tr key={row.keys.join('+')} className="hover:bg-[var(--bg-main)]/60 transition">
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        {row.keys.map((key, idx) => (
                          <React.Fragment key={key}>
                            {idx > 0 && <span className="text-[var(--text-muted)] text-xs">+</span>}
                            <kbd className="px-2 py-1 rounded-lg bg-[var(--bg-main)] border border-[var(--border-card)] font-mono text-[11px] font-bold text-[var(--text-main)] shadow-sm">
                              {key}
                            </kbd>
                          </React.Fragment>
                        ))}
                      </span>
                    </td>
                    <td className="py-3.5 text-[var(--text-muted)] leading-relaxed">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── SECTION 5: COPYRIGHT & OFFICIAL CHANNELS ── */}
        <section
          id="ban-quyen"
          className="scroll-mt-28 p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-lg space-y-5"
        >
          <h2 className="font-serif font-black text-xl sm:text-2xl text-[var(--text-main)] border-b border-[var(--border-card)] pb-4">
            5. Bản Quyền &amp; Kênh Chính Thức
          </h2>

          <ul className="space-y-2.5 text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
            <li>
              • <strong className="text-[var(--text-main)]">Tài nguyên miễn phí:</strong> Các ấn bản
              Kinh Thánh (CGKPV, Lm. Nguyễn Thế Thuấn) và các gói sách tải miễn phí trong ứng dụng thuộc
              miền công cộng hoặc được phép tái sử dụng cho mục đích phi thương mại.
            </li>
            <li>
              • <strong className="text-[var(--text-main)]">Bản quyền VERIDU:</strong> Các đầu sách của
              tác giả và tài nguyên riêng phát hành trên hệ thống thuộc quyền sở hữu và bản quyền của
              VERIDU.
            </li>
          </ul>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/ung-dung"
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Trang Tải VERIDU</span>
            </Link>
            <a
              href="https://www.youtube.com/@veridu.net-gmail"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[var(--bg-main)] hover:border-amber-500/60 border border-[var(--border-card)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 transition"
            >
              <span>YouTube @veridu.net-gmail</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
            <a
              href="https://www.facebook.com/veridu.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[var(--bg-main)] hover:border-amber-500/60 border border-[var(--border-card)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 transition"
            >
              <span>Facebook veridu.net</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
            <Link
              href="/dieu-khoan-su-dung"
              prefetch={false}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-main)] hover:border-amber-500/60 border border-[var(--border-card)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--text-main)] transition"
            >
              Điều Khoản Sử Dụng
            </Link>
            <Link
              href="/chinh-sach-bao-mat"
              prefetch={false}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-main)] hover:border-amber-500/60 border border-[var(--border-card)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--text-main)] transition"
            >
              Chính Sách Bảo Mật
            </Link>
          </div>

          <div className="pt-4 border-t border-[var(--border-card)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-serif text-[var(--text-muted)]">
            <span>Website chính thức: cruxveritatis.org</span>
            <span className="font-bold text-[var(--text-main)]">© VERIDU - Giuse Bùi</span>
          </div>
        </section>
      </div>
    </div>
  );
}
