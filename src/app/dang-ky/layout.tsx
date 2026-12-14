import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đăng Ký Tài Khoản',
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
