import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Triệu Phú Đức Tin — Đố Vui Giáo Lý Công Giáo',
  description:
    'Chinh phục 15 bậc câu hỏi Triệu Phú Đức Tin về Kinh Thánh, Phụng vụ, Bí tích và Lịch sử Hội Thánh Công giáo với quyền trợ giúp trực quan.',
  alternates: {
    canonical: `${SITE_URL}/game/trieu-phu-duc-tin`,
  },
  openGraph: {
    title: 'Triệu Phú Đức Tin — Đố Vui Giáo Lý | VERIDU',
    description: 'Thử tài kiến thức Kinh Thánh và Giáo Lý qua 15 mốc câu hỏi Triệu Phú Đức Tin.',
    url: `${SITE_URL}/game/trieu-phu-duc-tin`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function TrieuPhuDucTinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
