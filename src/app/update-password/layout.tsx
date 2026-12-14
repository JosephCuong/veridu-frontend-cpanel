import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cập Nhật Mật Khẩu',
  robots: {
    index: false,
    follow: false,
  },
};

export default function UpdatePasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
