import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Xác Thực Tài Khoản',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthCallbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
