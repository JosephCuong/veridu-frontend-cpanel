export type ActiveLiturgicalSeason = 'advent' | 'christmas' | 'lent' | 'easter' | 'ordinary';

/**
 * Toggle liturgical homepage highlight in 1 line when seasons change.
 */
export const ACTIVE_LITURGICAL_SEASON: ActiveLiturgicalSeason = 'christmas';

/**
 * Christmas Season Hero & Giveaway Configuration.
 * To swap in your own Nativity / Manger photo later, simply replace `foregroundCutoutUrl`
 * (and/or `backgroundAtmosphereUrl`) with a Google Drive share link or `/images/...` path.
 * To link directly to your published Facebook Giveaway post, update `facebookPostUrl`.
 */
export const CHRISTMAS_HERO_CONFIG = {
  foregroundCutoutUrl: '/images/stained_glass_christ.jpg', // Thay bằng link ảnh Hang Đá / Giáng Sinh (Google Drive hoặc /images/...)
  backgroundAtmosphereUrl: '/images/sacred_cathedral.jpg',
  cardBadge: 'GLORIA IN EXCELSIS DEO',
  /** 2026-12-25 00:00:00 UTC+7 (Vietnam Midnight - Christmas Day) */
  targetIsoUtc: '2026-12-24T17:00:00.000Z',
  /** 2027-01-10 23:59:59 UTC+7 (End of Christmas Season - Baptism of the Lord) */
  seasonEndIsoUtc: '2027-01-10T16:59:59.000Z',
  /** 2026-12-27 23:59:59 UTC+7 (Giveaway entry deadline - Feast of the Holy Family) */
  giveawayDeadlineIsoUtc: '2026-12-27T16:59:59.000Z',
  /** Replace with exact VERIDU Facebook giveaway post URL once posted */
  facebookPostUrl: 'https://www.facebook.com',
};

/**
 * Upcoming Feast of Mary, Mother of God & New Year 2027 Giveaway Config.
 * Live countdown automatically rolls from Christmas Eve (25/12) -> Jan 1, 2027!
 */
export const MARIAN_NEW_YEAR_CONFIG = {
  campaignSlug: 'me-thien-chua-2027',
  title: 'Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027)',
  shortLabel: 'Lễ Mẹ Thiên Chúa 01/01',
  /** 2027-01-01 00:00:00 UTC+7 (Vietnam Midnight) */
  targetIsoUtc: '2026-12-31T17:00:00.000Z',
  /** 2027-01-01 23:59:59 UTC+7 (Giveaway Deadline) */
  deadlineIsoUtc: '2027-01-01T16:59:59.000Z',
  giveawayHref: '/me-thien-chua',
};

export interface ChristmasFeastConfig {
  id: string;
  dateLabel: string;
  shortDate: string;
  month: number; // 1-12
  day: number;
  year: number;
  label: string;
  theme: string;
  latinTag: string;
  scriptureQuote: string;
  scriptureRef: string;
  scriptureHref: string;
  summary: string;
}

export const CHRISTMAS_FEASTS: ChristmasFeastConfig[] = [
  {
    id: 'nativity',
    dateLabel: '25 Tháng 12, 2026',
    shortDate: '25/12',
    month: 12,
    day: 25,
    year: 2026,
    label: 'Đại Lễ Chúa Giáng Sinh',
    theme: 'Ngôi Lời Đã Làm Người',
    latinTag: 'INCARNATIO · NHẬP THỂ',
    scriptureQuote: '“Ngôi Lời đã trở nên người phàm và cư ngụ giữa chúng ta.”',
    scriptureRef: 'Ga 1,14',
    scriptureHref: '/kinh-thanh/gio-an/1',
    summary:
      'Thiên Chúa đi vào lịch sử nhân loại trong dáng hình Hài Nhi nhỏ bé nơi máng cỏ Bê-lem, mang ánh sáng ơn cứu độ đến cho muôn dân.',
  },
  {
    id: 'holy-family',
    dateLabel: '27 Tháng 12, 2026',
    shortDate: '27/12',
    month: 12,
    day: 27,
    year: 2026,
    label: 'Lễ Thánh Gia Thất',
    theme: 'Hiệp Thông & Vâng Phục',
    latinTag: 'SANCTA FAMILIA · THÁNH GIA',
    scriptureQuote: '“Hài Nhi ngày càng lớn lên, thêm vững mạnh, đầy khôn ngoan, và ân nghĩa Thiên Chúa ở cùng Người.”',
    scriptureRef: 'Lc 2,40',
    scriptureHref: '/kinh-thanh/lu-ca/2',
    summary:
      'Gương sáng của Chúa Giêsu, Đức Maria và Thánh Giuse chiếu soi mọi gia đình Công giáo sống yêu thương, nâng đỡ và vâng theo thánh ý Chúa.',
  },
  {
    id: 'mary-mother-of-god',
    dateLabel: '01 Tháng 01, 2027',
    shortDate: '01/01',
    month: 1,
    day: 1,
    year: 2027,
    label: 'Đức Maria, Mẹ Thiên Chúa',
    theme: 'Khởi Đầu Năm Mới Trong Bình An',
    latinTag: 'THEOTOKOS · MẸ THIÊN CHÚA',
    scriptureQuote: '“Còn bà Maria thì hằng ghi nhớ mọi kỷ niệm ấy, và suy đi nghĩ lại trong lòng.”',
    scriptureRef: 'Lc 2,19',
    scriptureHref: '/kinh-thanh/lu-ca/2',
    summary:
      'Bước vào năm mới dương lịch và Ngày Thế Giới Cầu Nguyện Cho Hòa Bình, Giáo Hội phó thác nhân loại dưới sự chuyển cầu hiền mẫu của Đức Maria.',
  },
  {
    id: 'epiphany',
    dateLabel: '03 Tháng 01, 2027',
    shortDate: '03/01',
    month: 1,
    day: 3,
    year: 2027,
    label: 'Lễ Chúa Hiển Linh',
    theme: 'Ánh Sáng Cho Muôn Dân',
    latinTag: 'EPIPHANIA · HIỂN LINH',
    scriptureQuote: '“Chúng tôi đã thấy ngôi sao của Người xuất hiện bên phương Đông, nên chúng tôi đến bái lạy Người.”',
    scriptureRef: 'Mt 2,2',
    scriptureHref: '/kinh-thanh/mat-theu/2',
    summary:
      'Các nhà chiêm tinh từ phương Đông tìm đến dâng Vàng, Nhũ hương và Mộc dược, loan báo Chúa Kitô là Đấng Cứu Độ của toàn thể nhân loại.',
  },
  {
    id: 'baptism-of-the-lord',
    dateLabel: '10 Tháng 01, 2027',
    shortDate: '10/01',
    month: 1,
    day: 10,
    year: 2027,
    label: 'Chúa Giêsu Chịu Phép Rửa',
    theme: 'Khởi Đầu Sứ Vụ Cứu Thế',
    latinTag: 'BAPTISMA DOMINI · PHÉP RỬA',
    scriptureQuote: '“Đây là Con yêu dấu của Ta, Ta hài lòng về Người.”',
    scriptureRef: 'Mt 3,17',
    scriptureHref: '/kinh-thanh/mat-theu/3',
    summary:
      'Ngày khép lại Mùa Giáng Sinh: bên dòng sông Gio-đan, Chúa Cha mặc khải căn tính của Con Một Yêu Dấu trước khi Người bước vào sứ vụ rao giảng Tin Mừng.',
  },
];

/**
 * Curated live Christmas / O-Antiphon articles on VERIDU.
 */
export const CHRISTMAS_CURATED_POST_SLUGS = [
  'ngai-den-the-gian-thien-chua-o-cung-chung-ta',
  'ngai-den-the-gian-vang-dong-chieu-soi-dem-toi',
  'ngai-den-the-gian-vua-muon-dan-va-da-goc-tuong',
  'ngai-den-the-gian-choi-non-tu-goc-to-giese',
  'ngai-den-the-gian-su-khon-ngoan-tu-troi-cao',
  'ngai-den-the-gian-dang-toan-nang-tren-doi-so',
  'bay-diep-ca-o-va-tuan-cuu-nhat-vong-giang-sinh',
];

/**
 * Returns the active Christmas Feast index (0..4) based on Vietnam time (UTC+7).
 */
export function getCurrentChristmasFeastIndex(now: Date = new Date()): number {
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const y = vnTime.getUTCFullYear();
  const m = vnTime.getUTCMonth() + 1;
  const d = vnTime.getUTCDate();
  const key = y * 10000 + m * 100 + d;

  if (key >= 20270110) return 4;
  if (key >= 20270103) return 3;
  if (key >= 20270101) return 2;
  if (key >= 20261227) return 1;
  return 0;
}

export interface AdventWeekConfig {
  week: 1 | 2 | 3 | 4;
  roman: string;
  label: string;
  theme: string;
  latinTag: string;
  candleColor: 'purple' | 'rose';
  candleLabel: string;
  scriptureQuote: string;
  scriptureRef: string;
  scriptureHref: string;
  summary: string;
}

export const ADVENT_WEEKS: AdventWeekConfig[] = [
  {
    week: 1,
    roman: 'I',
    label: 'Chúa Nhật I Mùa Vọng',
    theme: 'Tỉnh Thức & Hy Vọng',
    latinTag: 'SPES · HY VỌNG',
    candleColor: 'purple',
    candleLabel: 'Nến Tím — Nến Tiên Tri',
    scriptureQuote: '“Lạy Chúa, xin tỏ nhan Thánh Chúa, xin cứu độ chúng con.”',
    scriptureRef: 'Tv 79,4',
    scriptureHref: '/kinh-thanh/thanh-vinh/79',
    summary:
      'Khởi đầu Năm Phụng Vụ mới bằng lời mời gọi tỉnh thức, hướng tâm hồn về Đức Kitô – Ánh Sáng đang đến chiếu soi nhân loại.',
  },
  {
    week: 2,
    roman: 'II',
    label: 'Chúa Nhật II Mùa Vọng',
    theme: 'Dọn Đường & Bình An',
    latinTag: 'PAX · BÌNH AN',
    candleColor: 'purple',
    candleLabel: 'Nến Tím — Nến Bê-lem',
    scriptureQuote: '“Hãy dọn sẵn con đường của Đức Chúa, sửa lối cho thẳng để Người đi.”',
    scriptureRef: 'Is 40,3',
    scriptureHref: '/kinh-thanh/i-sai-a/40',
    summary:
      'Tiếng hô của ngôn sứ Isaia và Thánh Gioan Tẩy Giả mời gọi hoán cải nội tâm, san bằng mọi đồi núi kiêu căng để đón Đấng Cứu Độ.',
  },
  {
    week: 3,
    roman: 'III',
    label: 'Chúa Nhật III — Gaudete',
    theme: 'Hoan Lạc Trong Chúa',
    latinTag: 'GAUDETE · HOAN LẠC',
    candleColor: 'rose',
    candleLabel: 'Nến Hồng — Nến Mục Đồng',
    scriptureQuote: '“Anh em hãy vui luôn trong niềm vui của Chúa, vì Chúa đã gần đến.”',
    scriptureRef: 'Pl 4,4-5',
    scriptureHref: '/kinh-thanh/phi-lip-phe/4',
    summary:
      'Ngọn nến hồng Gaudete bừng sáng giữa Mùa Vọng, loan báo niềm vui cứu độ cận kề cho những tâm hồn khiêm nhu và trông đợi.',
  },
  {
    week: 4,
    roman: 'IV',
    label: 'Chúa Nhật IV Mùa Vọng',
    theme: 'Tình Yêu & Nhập Thể',
    latinTag: 'CARITAS · TÌNH YÊU',
    candleColor: 'purple',
    candleLabel: 'Nến Tím — Nến Thiên Thần',
    scriptureQuote: '“Vâng, tôi đây là nữ tỳ của Chúa, xin Chúa cứ làm cho tôi như lời sứ thần nói.”',
    scriptureRef: 'Lc 1,38',
    scriptureHref: '/kinh-thanh/lu-ca/1',
    summary:
      'Cùng Đức Trinh Nữ Maria chiêm ngắm mầu nhiệm Ngôi Lời Nhập Thể, chuẩn bị tâm hồn thành máng cỏ đơn sơ đón Chúa Giáng Sinh.',
  },
];

export const ADVENT_CURATED_POST_SLUGS = [
  'bay-diep-ca-o-va-tuan-cuu-nhat-vong-giang-sinh',
  'ngai-den-the-gian-dang-toan-nang-tren-doi-so',
  'tin-mung-cuu-chuoc-hay-luat-phong-ngua',
  'hom-bia-giao-uoc-diem-hen-than-linh-trong-kinh-thanh',
];

export interface AdventShowcaseItem {
  id: string;
  kind: 'article' | 'music';
  badge: string;
  title: string;
  excerpt: string;
  href: string;
  thumbnailUrl?: string | null;
  meta?: string;
  publishedAt?: string | null;
}

export function getCurrentAdventWeekIndex(now: Date = new Date()): number {
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const year = vnTime.getUTCFullYear();
  const month = vnTime.getUTCMonth();
  const day = vnTime.getUTCDate();

  const todayUtcMidnight = Date.UTC(year, month, day);
  const dec25 = new Date(Date.UTC(year, 11, 25));
  const dec25Dow = dec25.getUTCDay();
  const daysBackTo4thSunday = dec25Dow === 0 ? 7 : dec25Dow;

  const dayMs = 24 * 60 * 60 * 1000;
  const sunday4 = Date.UTC(year, 11, 25 - daysBackTo4thSunday);
  const sunday3 = sunday4 - 7 * dayMs;
  const sunday2 = sunday4 - 14 * dayMs;
  const sunday1 = sunday4 - 21 * dayMs;

  if (todayUtcMidnight >= sunday4) return 3;
  if (todayUtcMidnight >= sunday3) return 2;
  if (todayUtcMidnight >= sunday2) return 1;
  if (todayUtcMidnight >= sunday1) return 0;
  return 0;
}
