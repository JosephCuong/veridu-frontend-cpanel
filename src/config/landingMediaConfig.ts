/**
 * ============================================================================
 * CẤU HÌNH HÌNH ẢNH & NỘI DUNG THƯƠNG HIỆU VERIDU BRAND 2.0
 * Toàn bộ tài sản đồ họa chính thức lưu trữ tại Cloudflare R2 CDN:
 * https://cdn.cruxveritatis.org/brand/v2/<slug>.webp
 * ============================================================================
 */

import type { RealmItem } from '@/components/editorial/ArchRealmStrip';
import type { SanctuaryCardItem } from '@/components/editorial/SanctuaryFeatureCard';

const BRAND_CDN_BASE = 'https://cdn.cruxveritatis.org/brand/v2';

export interface PillarCardConfig {
  id: string;
  pillarName: string;
  subtitle: string;
  description: string;
  href: string;
  ctaText: string;
  imageUrl: string;
  iconName: 'book' | 'graduation' | 'shield' | 'library';
}

export interface FaithBadgeConfig {
  id: string;
  title: string;
  subtitle: string;
  iconName: 'cross' | 'book' | 'award' | 'church' | 'user';
}

export interface TrainingTrackConfig {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  levelTag: string;
  features: string[];
  href: string;
  ctaText: string;
  imageUrl: string;
}

export interface OculusPillarConfig {
  number: string;
  latin: string;
  title: string;
  description: string;
  href: string;
}

export const LANDING_MEDIA_CONFIG = {
  // ── 1. HERO: THÀNH ĐÔ CHÂN LÝ (CIVITAS VERITATIS) ──────────────────────────
  hero: {
    eyebrow: 'KHÁM PHÁ DI SẢN ĐỨC TIN',
    titleLead: 'Hành Trình',
    titleAccent: 'Chân Lý',
    subtitle:
      'Không gian Kinh Thánh, Giáo Lý, Thần Học và Thánh Nhạc Công Giáo dành cho hành trình đào sâu đức tin mỗi ngày.',
    giantWord: 'VERIDU',
    subMottoLeft: [
      'LỜI CHÚA LÀ ÁNH SÁNG.',
      'ĐỨC TIN LÀ NỀN TẢNG.',
      'CHÂN LÝ LÀ SỰ SỐNG.',
    ],
    primaryCta: {
      text: 'Khám Phá Kinh Thánh',
      href: '/kinh-thanh',
    },
    secondaryCta: {
      text: 'Lộ Trình Học Tập',
      href: '/khoa-hoc',
    },
    editionTag: 'VERIDU · CIVITAS VERITATIS',
    lightArtworkUrl: `${BRAND_CDN_BASE}/hero-civitas-light.webp`,
    darkArtworkUrl: `${BRAND_CDN_BASE}/hero-civitas-dark.webp`,
    mobileLightArtworkUrl: `${BRAND_CDN_BASE}/hero-civitas-light-sm.webp`,
    mobileDarkArtworkUrl: `${BRAND_CDN_BASE}/hero-civitas-dark-sm.webp`,
    // Legacy compatibility aliases
    foregroundCutoutUrl: `${BRAND_CDN_BASE}/hero-civitas-light.webp`,
    backgroundAtmosphereUrl: `${BRAND_CDN_BASE}/hero-civitas-dark.webp`,
  },

  // ── 2. CÁC MIỀN TRI THỨC (THE 4 REALMS — KHUNG VÒM THANH MẢNH) ────────────
  realms: [
    {
      id: 'scripture',
      title: 'Kinh Thánh',
      subtitle: '73 Sách Cựu & Tân Ước',
      href: '/kinh-thanh',
      iconName: 'scripture',
    },
    {
      id: 'courses',
      title: 'Khóa Học',
      subtitle: 'Lộ Trình Đào Tạo Đức Tin',
      href: '/khoa-hoc',
      iconName: 'courses',
    },
    {
      id: 'catechism',
      title: 'Giáo Lý',
      subtitle: 'Toàn Thư CCC & Đấu Trường',
      href: '/giao-ly',
      iconName: 'catechism',
    },
    {
      id: 'library',
      title: 'Thư Viện',
      subtitle: 'Chuyên Khảo & Tủ Sách',
      href: '/thu-vien',
      iconName: 'library',
    },
  ] as RealmItem[],

  // ── 3. KHÔNG GIAN NỔI BẬT (FEATURED SANCTUARIES — 3 THẺ TRANH BO TRÒN) ────
  featuredSanctuaries: [
    {
      id: 'holy-land',
      title: 'Bản Đồ 3D Thánh Địa',
      subtitle: 'Hành hương qua Giêrusalem, Galilê và những địa danh Thánh Kinh.',
      href: '/ban-do',
      imageUrl: `${BRAND_CDN_BASE}/sanctuary-holy-land-card.webp`,
      imageAlt: 'Thành Giêrusalem và Biển Hồ Galilê trong nắng bình minh',
    },
    {
      id: 'salvation-history',
      title: 'Lịch Sử Cứu Độ',
      subtitle: 'Theo dõi dòng chảy Giao Ước từ Khởi Nguyên đến thời Hội Thánh.',
      href: '/lich-su',
      imageUrl: `${BRAND_CDN_BASE}/sanctuary-salvation-card.webp`,
      imageAlt: 'Vườn ô-liu cổ thụ Giu-đê dọc con đường đá vôi buổi sớm',
    },
    {
      id: 'sacred-music',
      title: 'Thánh Nhạc & Đáp Ca',
      subtitle: 'Nghe hát mẫu theo mùa phụng vụ kèm bản nhạc PDF cho ca đoàn.',
      href: '/thanh-nhac',
      imageUrl: `${BRAND_CDN_BASE}/sanctuary-sacred-music-card.webp`,
      imageAlt: 'Đại phong cầm gỗ sồi dát vàng trong vòm đá thánh đường ngập nắng',
    },
  ] as SanctuaryCardItem[],

  // ── 4. BẢN SẮC: VIA · VERITAS · VITA (OCULUS SHOWCASE) ─────────────────────
  story: {
    categoryTag: 'BẢN SẮC & SỨ MẠNG VERIDU',
    threeWords: ['VIA', 'VERITAS', 'VITA'],
    translationText: 'CON ĐƯỜNG · SỰ THẬT · SỰ SỐNG',
    scriptureQuote:
      '“Thầy là Con Đường, là Sự Thật và là Sự Sống. Chẳng ai đến được với Chúa Cha mà không qua Thầy.”',
    scriptureRef: '— Phúc Âm theo Thánh Gioan 14, 6',
    narrativeParagraph:
      'Từ thuở tạo thiên lập địa, qua các giao ước thời các Tổ Phụ và tiếng kêu của các Ngôn sứ, cho đến tột đỉnh tình yêu nơi Thập Giá và vinh quang Phục Sinh — VERIDU đồng hành cùng mọi tín hữu khám phá chiều sâu mầu nhiệm cứu độ.',
    cta: {
      text: 'Khám Phá Lịch Sử Cứu Độ',
      href: '/lich-su',
    },
    secondaryCta: {
      text: 'Khảo Cứu Giáo Lý CCC',
      href: '/giao-ly',
    },
    oculusImageUrl: `${BRAND_CDN_BASE}/oculus-via-veritas-vita-opt.webp`,
    imageUrl: `${BRAND_CDN_BASE}/oculus-via-veritas-vita-opt.webp`,
    imageAlt: 'Mái vòm Oculus thánh đường ánh sáng vàng kim — VERIDU',
    pillars: [
      {
        number: '01',
        latin: 'VIA',
        title: 'Khởi Hành & Lắng Nghe',
        description: 'Mở lòng đón nhận Lời Chúa và đặt bước đầu tiên trên hành trình đức tin.',
        href: '/kinh-thanh',
      },
      {
        number: '02',
        latin: 'VERITAS',
        title: 'Khám Phá Chân Lý',
        description: 'Đào sâu Thánh Kinh, Giáo Lý Hội Thánh và gia sản thần học ngàn năm.',
        href: '/giao-ly',
      },
      {
        number: '03',
        latin: 'VITA',
        title: 'Sống Đạo Mỗi Ngày',
        description: 'Biến tri thức thành đời sống cầu nguyện, phụng vụ và bác ái thiết thực.',
        href: '/khoa-hoc',
      },
      {
        number: '04',
        latin: 'COMMUNIO',
        title: 'Hiệp Thông Hội Thánh',
        description: 'Học hỏi cùng cộng đoàn trong sự hiệp nhất với Huấn Quyền Công Giáo.',
        href: '/thu-vien',
      },
    ] as OculusPillarConfig[],
  },

  // ── 5. LEGACY 4 TRỤ CỘT (GIỮ ĐỂ TƯƠNG THÍCH NẾU CÒN THAM CHIẾU) ────────────
  pillars: [
    {
      id: 'scripture',
      pillarName: 'Kinh Thánh',
      subtitle: '73 Sách Thánh Kinh',
      description: 'Nghiên cứu trọn bộ Cựu & Tân Ước cùng bản dịch chú giải Cố LM. Nguyễn Thế Thuấn.',
      href: '/kinh-thanh',
      ctaText: 'ĐỌC BẢN VĂN',
      imageUrl: `${BRAND_CDN_BASE}/track-scripture.webp`,
      iconName: 'book',
    },
    {
      id: 'courses',
      pillarName: 'Khóa Học',
      subtitle: 'Đào Tạo Đức Tin',
      description: 'Lộ trình học tập trực tuyến từ Giáo lý Khai tâm đến Thần học Phụng vụ và Kinh viện.',
      href: '/khoa-hoc',
      ctaText: 'XEM CÁC LỚP',
      imageUrl: `${BRAND_CDN_BASE}/track-liturgy.webp`,
      iconName: 'graduation',
    },
    {
      id: 'catechism',
      pillarName: 'Giáo Lý',
      subtitle: 'Hội Thánh Công Giáo',
      description: 'Khảo cứu 4 Trụ Cột Đức Tin, 2.865 số CCC và hệ thống thẻ lật tương tác.',
      href: '/giao-ly',
      ctaText: 'KHẢO CỨU GIÁO LÝ',
      imageUrl: `${BRAND_CDN_BASE}/track-catechism.webp`,
      iconName: 'shield',
    },
    {
      id: 'library',
      pillarName: 'Thư Viện',
      subtitle: 'Kho Tàng Học Thuật',
      description: 'Các bài khảo cứu Thần học, văn kiện Huấn Quyền và tủ sách kinh điển Công giáo.',
      href: '/thu-vien',
      ctaText: 'VÀO THƯ VIỆN',
      imageUrl: `${BRAND_CDN_BASE}/track-theology.webp`,
      iconName: 'library',
    },
  ] as PillarCardConfig[],

  // ── 6. DẢI 5 DẤU ẤN ĐỨC TIN ────────────────────────────────────────────────
  faithBadges: [
    {
      id: 'daily-verse',
      title: 'Lời Chúa Mỗi Ngày',
      subtitle: 'Suy niệm Tin Mừng & phụng vụ hôm nay',
      iconName: 'cross',
    },
    {
      id: 'scholarly-library',
      title: 'Thư Viện Chuyên Khảo',
      subtitle: 'Bài viết Thần học & Lịch sử Cứu độ',
      iconName: 'book',
    },
    {
      id: 'quiz-arena',
      title: 'Đấu Trường Giáo Lý',
      subtitle: 'Ôn tập trắc nghiệm cùng cộng đoàn',
      iconName: 'award',
    },
    {
      id: 'orthodoxy',
      title: 'Tín Lý Chuẩn Xác',
      subtitle: 'Hiệp thông trọn vẹn cùng Huấn Quyền',
      iconName: 'church',
    },
    {
      id: 'faith-account',
      title: 'Hành Trình Cá Nhân',
      subtitle: 'Lưu tiến trình & chuỗi chuyên cần',
      iconName: 'user',
    },
  ] as FaithBadgeConfig[],

  // ── 7. LỘ TRÌNH ĐÀO TẠO ĐỨC TIN (4 THẺ EDITORIAL) ─────────────────────────
  trainingTracks: [
    {
      id: 'track-catechism',
      title: 'Giáo Lý Dự Tòng & Hôn Nhân',
      subtitle: 'Khai tâm đức tin và nền tảng gia đình Kitô giáo.',
      levelTag: 'VIA · KHỞI ĐẦU',
      features: [
        'Lộ trình 24 bài học nền tảng đức tin',
        'Bám sát Sách Giáo Lý Hội Thánh Công Giáo',
        'Thẻ ghi nhớ & bài tập trắc nghiệm ngắn',
      ],
      href: '/khoa-hoc?category=giao-ly',
      ctaText: 'Bắt Đầu Hành Trình',
      imageUrl: `${BRAND_CDN_BASE}/track-catechism-card.webp`,
    },
    {
      id: 'track-scripture',
      title: 'Khảo Cứu Cựu Ước & Tân Ước',
      subtitle: 'Nghiên cứu 73 sách Thánh Kinh cùng chú giải học thuật.',
      badge: 'Đặc Tuyển',
      levelTag: 'VERITAS · TOÀN DIỆN',
      features: [
        'Đối chiếu song song hai bản dịch Việt ngữ',
        'Bản đồ 3D địa lý & khảo cổ Thánh Kinh',
        'Phân tích bối cảnh lịch sử & mạch văn',
      ],
      href: '/khoa-hoc?category=cuu-uoc',
      ctaText: 'Vào Học Ngay',
      imageUrl: `${BRAND_CDN_BASE}/track-scripture-card.webp`,
    },
    {
      id: 'track-liturgy',
      title: 'Thần Học Phụng Vụ & Bí Tích',
      subtitle: 'Mầu nhiệm Thánh Thể, Năm Phụng Vụ và 7 Bí Tích.',
      levelTag: 'VITA · THIÊNG LIÊNG',
      features: [
        'Nhiệm cục Bí Tích & nhịp sống Năm Phụng Vụ',
        'Giải nghĩa biểu tượng & nghi thức phụng vụ',
        'Thực hành đời sống cầu nguyện mỗi ngày',
      ],
      href: '/khoa-hoc?category=phung-vu',
      ctaText: 'Khám Phá',
      imageUrl: `${BRAND_CDN_BASE}/track-liturgy-card.webp`,
    },
    {
      id: 'track-theology',
      title: 'Triết Học & Giáo Phụ Học',
      subtitle: 'Tư tưởng các Thánh Tiến sĩ và di sản Giáo Phụ tiên khởi.',
      levelTag: 'VERITAS · CHUYÊN SÂU',
      features: [
        'Tương quan giữa Đức tin và Lý trí',
        'Di sản các Giáo Phụ thời Hội Thánh sơ khai',
        'Đọc hiểu văn kiện thần học kinh điển',
      ],
      href: '/khoa-hoc?category=triet-hoc',
      ctaText: 'Nghiên Cứu',
      imageUrl: `${BRAND_CDN_BASE}/track-theology-card.webp`,
    },
  ] as TrainingTrackConfig[],
};

// ── 8. BANNER HERO CHO CÁC TRANG ARCHIVE (GIAI ĐOẠN 2) ──────────────────────
export const ARCHIVE_HERO_BANNERS = {
  courses: `${BRAND_CDN_BASE}/banner-khoa-hoc.webp`,
  library: `${BRAND_CDN_BASE}/banner-thu-vien.webp`,
  storybooks: `${BRAND_CDN_BASE}/banner-sach-tranh.webp`,
  scripture: `${BRAND_CDN_BASE}/track-scripture.webp`,
  catechism: `${BRAND_CDN_BASE}/track-catechism.webp`,
  sacredMusic: `${BRAND_CDN_BASE}/sanctuary-sacred-music.webp`,
  english: `${BRAND_CDN_BASE}/track-theology.webp`,
  holyLand: `${BRAND_CDN_BASE}/sanctuary-holy-land.webp`,
  salvationHistory: `${BRAND_CDN_BASE}/sanctuary-salvation.webp`,
} as const;
