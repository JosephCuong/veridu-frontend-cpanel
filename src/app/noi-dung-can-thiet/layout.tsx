import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Đề Tài Cần Nghiên Cứu & Cộng Tác Biên Soạn',
  description:
    'Danh sách các chuyên đề Kinh Thánh, Thần học, Giáo phụ học và Phụng vụ đang kêu gọi học giả và giáo lý viên cộng tác biên soạn trên VERIDU.',
  alternates: {
    canonical: `${SITE_URL}/noi-dung-can-thiet`,
  },
  openGraph: {
    title: 'Đề Tài Cần Nghiên Cứu | VERIDU',
    description: 'Danh sách các đề tài Thần học và Kinh Thánh ưu tiên cộng tác biên soạn tại VERIDU.',
    url: `${SITE_URL}/noi-dung-can-thiet`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function NeededTopicsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
