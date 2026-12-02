-- Clean Sponsor / Affiliate Redirect Links table for VERIDU (/go/[slug])
CREATE TABLE IF NOT EXISTS public.sponsor_links (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  target_url TEXT NOT NULL,
  placement TEXT NOT NULL DEFAULT 'general',
  badge_label TEXT NOT NULL DEFAULT 'Đồng Hành & Tài Trợ',
  is_active BOOLEAN NOT NULL DEFAULT true,
  click_count BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sponsor_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active sponsor_links" ON public.sponsor_links;
CREATE POLICY "Public read active sponsor_links"
  ON public.sponsor_links
  FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "Admin manage sponsor_links" ON public.sponsor_links;
CREATE POLICY "Admin manage sponsor_links"
  ON public.sponsor_links
  FOR ALL
  USING ((SELECT is_admin()))
  WITH CHECK ((SELECT is_admin()));

INSERT INTO public.sponsor_links (slug, title, description, target_url, placement, badge_label, is_active)
VALUES
  (
    'ung-ho-veridu',
    'Chung Tay Duy Trì Hạ Tầng & Sứ Vụ VERIDU',
    'Mọi đóng góp giúp duy trì máy chủ tốc độ cao, thư viện Thánh Nhạc PDF miễn phí và các dự án học liệu Công Giáo.',
    'https://www.cruxveritatis.org/dong-gop',
    'sacred_music',
    'Hiệp Thông & Sứ Vụ',
    true
  ),
  (
    'app-veridu-win64',
    'Tải Ứng Dụng VERIDU v1.1.0 Cho Windows 64-bit',
    'Đọc 73 sách Kinh Thánh song song, trọn văn Bài Đọc Phụng Vụ Offline và đồng bộ Giáo Lý ngay trên máy tính.',
    'https://drive.google.com/file/d/14hTf9Eaza4gdih51Ezkn42_PIWIccqIN/view?usp=drive_link',
    'sacred_music',
    'Phần Mềm Miễn Phí',
    true
  )
ON CONFLICT (slug) DO NOTHING;
