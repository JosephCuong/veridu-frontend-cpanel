import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Trình Đọc Tài Liệu Trực Tuyến',
  robots: {
    index: false,
    follow: true,
  },
};

export default function DocumentViewerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
