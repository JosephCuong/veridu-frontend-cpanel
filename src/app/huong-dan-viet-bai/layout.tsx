import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

export const metadata: Metadata = {
  title: 'Quy Chuẩn Soạn Thảo & Hướng Dẫn Viết Bài Học Thuật',
  description:
    'Hướng dẫn cấu trúc bài nghiên cứu, trích dẫn Kinh Thánh, trích nguồn Huấn Quyền và Sách Giáo Lý Hội Thánh Công Giáo dành cho tác giả trên VERIDU.',
  alternates: {
    canonical: `${SITE_URL}/huong-dan-viet-bai`,
  },
  openGraph: {
    title: 'Quy Chuẩn Soạn Thảo & Hướng Dẫn Viết Bài | VERIDU',
    description: 'Cẩm nang biên soạn và đăng bài học thuật Công giáo chuẩn mực trên VERIDU.',
    url: `${SITE_URL}/huong-dan-viet-bai`,
    siteName: 'VERIDU',
    locale: 'vi_VN',
    type: 'article',
  },
};

export default function WritingGuideLayout({ children }: { children: React.ReactNode }) {
  return children;
}
