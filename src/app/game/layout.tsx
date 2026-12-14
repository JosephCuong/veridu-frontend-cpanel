import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Trò Chơi Học Giáo Lý & Kinh Thánh Công Giáo',
  description:
    'Kho trò chơi giáo dục Công giáo tương tác dành cho Thiếu Nhi Thánh Thể, giáo lý viên và gia đình: Hành Trình Đất Hứa và Triệu Phú Đức Tin trên VERIDU.',
  alternates: {
    canonical: `${SITE_URL}/game`,
  },
  openGraph: {
    title: 'Trò Chơi Học Giáo Lý & Kinh Thánh | VERIDU',
    description: 'Khám phá Lời Chúa và Giáo Lý qua các trò chơi tương tác bổ ích trên VERIDU.',
    url: `${SITE_URL}/game`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return children;
}
