export interface SponsorLinkItem {
  slug: string;
  title: string;
  description: string;
  target_url: string;
  placement: string;
  badge_label: string;
  is_active: boolean;
}

export const BUILTIN_SPONSOR_LINKS: Record<string, SponsorLinkItem> = {
  'ung-ho-veridu': {
    slug: 'ung-ho-veridu',
    title: 'Chung Tay Duy Trì Hạ Tầng & Sứ Vụ VERIDU',
    description:
      'Mọi đóng góp giúp duy trì máy chủ tốc độ cao, thư viện Thánh Nhạc PDF miễn phí và các dự án học liệu Công Giáo.',
    target_url: 'https://www.cruxveritatis.org/dong-gop',
    placement: 'sacred_music',
    badge_label: 'Hiệp Thông & Sứ Vụ',
    is_active: true,
  },
  'app-veridu-win64': {
    slug: 'app-veridu-win64',
    title: 'Tải Ứng Dụng VERIDU v1.1.0 Cho Windows 64-bit',
    description:
      'Đọc 73 sách Kinh Thánh song song, trọn văn Bài Đọc Phụng Vụ Offline và đồng bộ Giáo Lý ngay trên máy tính.',
    target_url:
      'https://drive.google.com/file/d/14hTf9Eaza4gdih51Ezkn42_PIWIccqIN/view?usp=drive_link',
    placement: 'sacred_music',
    badge_label: 'Phần Mềm Miễn Phí',
    is_active: true,
  },
  'thu-vien-thanh-nhac': {
    slug: 'thu-vien-thanh-nhac',
    title: 'Khám Phá Kho Thánh Nhạc Phụng Vụ VERIDU',
    description:
      'Tổng hợp Thánh Vịnh Đáp Ca và bài hát theo Mùa Phụng Vụ kèm sheet PDF chuẩn in ấn A4.',
    target_url: 'https://www.cruxveritatis.org/thanh-nhac',
    placement: 'general',
    badge_label: 'Thư Viện VERIDU',
    is_active: true,
  },
};

export function isSafeRedirectTarget(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
