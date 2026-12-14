import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Mạng Lưới Tác Giả & Học Giả Công Giáo',
  description:
    'Giới thiệu đội ngũ tác giả, giáo lý viên và cộng tác viên nghiên cứu Kinh Thánh, Thần học và Phụng vụ đóng góp cho hệ sinh thái học thuật VERIDU.',
  alternates: {
    canonical: `${SITE_URL}/tac-gia`,
  },
  openGraph: {
    title: 'Mạng Lưới Tác Giả & Học Giả | VERIDU',
    description: 'Khám phá hồ sơ và tác phẩm của các tác giả, học giả Công giáo trên VERIDU.',
    url: `${SITE_URL}/tac-gia`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function AuthorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
