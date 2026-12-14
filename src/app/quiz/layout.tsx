import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Đấu Trường Quiz Giáo Lý & Kinh Thánh Trực Tuyến',
  description:
    'Tham gia Đấu trường Quiz Giáo Lý Công giáo trực tuyến: tự luyện hàng nghìn câu hỏi Kinh Thánh, Phụng vụ, Lịch sử Hội Thánh và tổ chức phòng thi trực tiếp cho lớp Giáo lý.',
  alternates: {
    canonical: `${SITE_URL}/quiz`,
  },
  openGraph: {
    title: 'Đấu Trường Quiz Giáo Lý & Kinh Thánh | VERIDU',
    description: 'Tự luyện và thi đấu trực tuyến kiến thức Kinh Thánh & Giáo Lý Hội Thánh Công Giáo.',
    url: `${SITE_URL}/quiz`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return children;
}
