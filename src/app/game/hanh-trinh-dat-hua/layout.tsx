import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Hành Trình Đất Hứa — Trò Chơi Khám Phá Kinh Thánh',
  description:
    'Trải nghiệm Hành Trình Đất Hứa: vượt chặng thử thách Kinh Thánh Cựu Ước và Tân Ước qua những câu hỏi sinh động dành cho thiếu nhi và giáo lý viên.',
  alternates: {
    canonical: `${SITE_URL}/game/hanh-trinh-dat-hua`,
  },
  openGraph: {
    title: 'Hành Trình Đất Hứa — Trò Chơi Kinh Thánh | VERIDU',
    description: 'Chinh phục Hành Trình Đất Hứa cùng các thử thách Kinh Thánh & Giáo Lý Công Giáo.',
    url: `${SITE_URL}/game/hanh-trinh-dat-hua`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function HanhTrinhDatHuaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
