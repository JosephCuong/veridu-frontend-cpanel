import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent(
  'Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027)'
)}&category=${encodeURIComponent('Minigame · 06 Quà Lưu Niệm Công Giáo')}&author=VERIDU`;

export const metadata: Metadata = {
  title: 'Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027) — Nhận Quà',
  description:
    'Trả lời 5 câu đố về đặc ân, tín điều và Kinh Thánh xoay quanh Đức Maria để nhận Thiệp Chúc Mừng Năm Mới 2027 in Tên Thánh riêng và Mã Dự Thưởng 6 phần quà lưu niệm Công giáo (hạn chót 01/01/2027).',
  alternates: {
    canonical: `${SITE_URL}/me-thien-chua`,
  },
  openGraph: {
    title: 'Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027) | VERIDU',
    description:
      '5 câu đố về Đặc ân, Tín điều & Kinh Thánh về Đức Mẹ — Nhận ngay Thiệp Năm Mới 2027 cá nhân hóa & Mã Dự Thưởng 6 phần quà lưu niệm Công giáo (hạn chót 01/01/2027).',
    url: `${SITE_URL}/me-thien-chua`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027) | VERIDU',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027) | VERIDU',
    description:
      'Trả lời 5 câu đố về Đức Mẹ nhận 06 phần quà lưu niệm Công giáo — Hạn chót 23:59 ngày 01/01/2027.',
    images: [OG_IMAGE],
  },
};

export default function MarianQuizLayout({ children }: { children: React.ReactNode }) {
  return children;
}
