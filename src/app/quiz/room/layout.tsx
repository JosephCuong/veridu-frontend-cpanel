import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Phòng Thi Đấu Quiz',
  robots: {
    index: false,
    follow: false,
  },
};

export default function QuizRoomLayout({ children }: { children: React.ReactNode }) {
  return children;
}
