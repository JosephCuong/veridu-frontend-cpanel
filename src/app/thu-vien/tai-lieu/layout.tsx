import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Kho Tài Liệu Giáo Lý, Văn Kiện & Phụng Vụ Công Giáo',
  description:
    'Tổng hợp Văn kiện Công đồng Vatican II, Thông điệp Giáo Hoàng, Giáo án Giáo lý Khai tâm & Thêm sức kèm slide thuyết trình và tài liệu Phụng vụ chuẩn mực trên VERIDU.',
  alternates: {
    canonical: `${SITE_URL}/thu-vien/tai-lieu`,
  },
  openGraph: {
    title: 'Kho Tài Liệu Giáo Lý & Phụng Vụ Công Giáo | VERIDU',
    description: 'Tra cứu và tải giáo án Giáo lý, Văn kiện Hội Thánh và tài liệu Phụng vụ Công giáo.',
    url: `${SITE_URL}/thu-vien/tai-lieu`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function DocumentsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
