import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent(
  'Đố Vui Giáng Sinh 2026 — Hành Trình Sao Bê-lem'
)}&category=${encodeURIComponent('Minigame · 6 Quà Lưu Niệm Công Giáo')}&author=VERIDU`;

export const metadata: Metadata = {
  title: 'Đố Vui Giáng Sinh 2026 — Hành Trình Sao Bê-lem Nhận Quà',
  description:
    'Trả lời 5 câu đố Kinh Thánh & Giáo Lý Mùa Giáng Sinh để nhận Thiệp Giáng Sinh in Tên Thánh cá nhân hóa và Mã Dự Thưởng 6 phần quà lưu niệm Công giáo (hạn chót 27/12/2026).',
  alternates: {
    canonical: `${SITE_URL}/giang-sinh`,
  },
  openGraph: {
    title: 'Đố Vui Giáng Sinh 2026 — Hành Trình Sao Bê-lem | VERIDU',
    description:
      '5 câu đố Kinh Thánh & Giáo Lý Công Giáo — Nhận ngay Thiệp Giáng Sinh cá nhân & Mã Dự Thưởng 6 phần quà lưu niệm (hạn chót 27/12/2026).',
    url: `${SITE_URL}/giang-sinh`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Đố Vui Giáng Sinh 2026 — Hành Trình Sao Bê-lem | VERIDU',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Đố Vui Giáng Sinh 2026 — Hành Trình Sao Bê-lem | VERIDU',
    description:
      'Trả lời 5 câu đố Kinh Thánh & Giáo Lý nhận 6 phần quà lưu niệm Công giáo — Hạn chót 27/12/2026.',
    images: [OG_IMAGE],
  },
};

export default function ChristmasQuizLayout({ children }: { children: React.ReactNode }) {
  return children;
}
