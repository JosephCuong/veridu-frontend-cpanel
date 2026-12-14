import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Tủ Sách Công Giáo — Kinh Thánh, Thần Học & Linh Đạo',
  description:
    'Kho sách điện tử Công giáo chọn lọc: Kinh Thánh trọn bộ, Giáo Lý Hội Thánh, Tổng Luận Thần Học, Tự Thuật Thánh Augustinô, Gương Chúa Giêsu và Hạnh Các Thánh trên VERIDU.',
  alternates: {
    canonical: `${SITE_URL}/thu-vien/sach`,
  },
  openGraph: {
    title: 'Tủ Sách Công Giáo | VERIDU',
    description: 'Đọc trực tuyến và tải sách Công giáo chọn lọc về Kinh Thánh, Thần học và Linh đạo.',
    url: `${SITE_URL}/thu-vien/sach`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function BookshelfLayout({ children }: { children: React.ReactNode }) {
  return children;
}
