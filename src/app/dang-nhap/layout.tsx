import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đăng Nhập',
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
