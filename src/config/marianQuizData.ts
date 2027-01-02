export interface MarianQuizQuestion {
  id: string;
  order: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  scriptureRef: string;
  cccRef: string;
  explanation: string;
  hintText: string;
  readMoreHref: string;
  readMoreLabel: string;
}

export const MARIAN_CAMPAIGN_SLUG = 'me-thien-chua-2027';
export const MARIAN_PASS_SCORE = 4;
/** 2027-01-01 00:00:00 UTC+7 (Vietnam Midnight - Feast of Mary, Mother of God) */
export const MARIAN_TARGET_ISO_UTC = '2026-12-31T17:00:00.000Z';
/** 2027-01-01 23:59:59 UTC+7 (Giveaway entry deadline) */
export const MARIAN_DEADLINE_ISO_UTC = '2027-01-01T16:59:59.000Z';
/** 2027-01-02 20:00:00 UTC+7 (Public winner board reveal, synced with Facebook post) */
export const MARIAN_RESULTS_PUBLISH_ISO_UTC = '2027-01-02T13:00:00.000Z';
export const MARIAN_DEADLINE_TEXT = '23:59 ngày 01/01/2027 (Lễ Đức Maria, Mẹ Thiên Chúa)';
export const MARIAN_ANNOUNCE_TEXT = '02/01/2027 trên Fanpage & Website VERIDU';

export const MARIAN_QUIZ_QUESTIONS: MarianQuizQuestion[] = [
  {
    id: 'maria-q1',
    order: 1,
    question:
      'Công đồng nào đã long trọng tuyên tín Đức Maria là “Theotokos” (Đức Mẹ Sinh Chúa Trời — Mẹ Thiên Chúa)?',
    options: [
      'Công đồng Ni-xê-a (năm 325)',
      'Công đồng Ê-phê-xô (năm 431)',
      'Công đồng Chan-xê-đô-ni-a (năm 451)',
      'Công đồng Tri-đên-tô (năm 1545)',
    ],
    correctIndex: 1,
    scriptureRef: 'Gl 4,4 · Lc 1,43',
    cccRef: 'GLHTCG 466, 495',
    explanation:
      'Năm 431, Công đồng Ê-phê-xô tuyên tín Đức Maria thật sự là Theotokos — Mẹ Thiên Chúa, vì Đấng Người sinh ra theo nhân tính chính là Ngôi Hai Thiên Chúa làm người. Tín điều này bảo vệ trọn vẹn đức tin vào sự hiệp nhất ngôi vị nơi Đức Giêsu Kitô.',
    hintText: 'Công đồng thế kỷ V diễn ra tại thành phố Ê-phê-xô (nơi Thánh Gio-an đã sống cuối đời).',
    readMoreHref: '/cong-dong-epheso-va-tin-dieu-theotokos',
    readMoreLabel: 'Đọc bài: Công Đồng Êphêsô và Tín Điều Theotokos',
  },
  {
    id: 'maria-q2',
    order: 2,
    question:
      'Bốn tín điều chính thức của Hội Thánh Công Giáo về Đức Maria gồm những tín điều nào sau đây?',
    options: [
      'Mẹ Thiên Chúa – Trọn Đời Đồng Trinh – Vô Nhiễm Nguyên Tội – Hồn Xác Lên Trời',
      'Mẹ Thiên Chúa – Mẹ Hằng Cứu Giúp – Vô Nhiễm Nguyên Tội – Nữ Vương Hòa Bình',
      'Trọn Đời Đồng Trinh – Đồng Công Cứu Chuộc – Vô Nhiễm – Hồn Xác Lên Trời',
      'Mẹ Giáo Hội – Nữ Vương Mân Côi – Đầy Ơn Phúc – Hồn Xác Lên Trời',
    ],
    correctIndex: 0,
    scriptureRef: 'Lc 1,28 · Lc 1,34-35 · Kh 12,1',
    cccRef: 'GLHTCG 487–507, 966',
    explanation:
      'Bốn tín điều Thánh Mẫu được Hội Thánh Công Giáo chính thức tuyên tín gồm: (1) Mẹ Thiên Chúa, (2) Trọn Đời Đồng Trinh, (3) Vô Nhiễm Nguyên Tội (1854), và (4) Hồn Xác Lên Trời (1950). Tất cả đều quy hướng về Đức Kitô và ơn cứu độ Người ban.',
    hintText: 'Hai tín điều đầu liên quan đến việc hạ sinh Chúa Giêsu; hai tín điều sau nói về sự gìn giữ từ lúc đầu thai và cuối đời Mẹ.',
    readMoreHref: '/duc-maria-co-thuc-su-duoc-hon-xac-len-troi',
    readMoreLabel: 'Đọc bài: Đức Maria Có Thực Sự Được Hồn Xác Lên Trời?',
  },
  {
    id: 'maria-q3',
    order: 3,
    question:
      'Trong biến cố Truyền Tin (Lc 1,28), sứ thần Gáp-ri-en đã chào Đức Maria bằng lời nào?',
    options: [
      'Kính chào Nữ Vương trời đất, đầy vinh quang và quyền năng.',
      'Mừng vui lên, hỡi Đấng đầy ân sủng, Đức Chúa ở cùng bà.',
      'Phúc cho bà là người đã tin lời Chúa phán với bà.',
      'Chúc tụng bà hơn mọi phụ nữ trên khắp mặt đất.',
    ],
    correctIndex: 1,
    scriptureRef: 'Lc 1,28',
    cccRef: 'GLHTCG 490',
    explanation:
      'Sứ thần chào Mẹ: “Mừng vui lên, hỡi Đấng đầy ân sủng (Kecharitomene), Đức Chúa ở cùng bà.” Từ Hy Lạp này diễn tả một người được Thiên Chúa hoàn toàn biến đổi và gìn giữ đầy tràn ân sủng ngay từ đầu — nền tảng Kinh Thánh cho đặc ân Vô Nhiễm Nguyên Tội.',
    hintText: 'Đây chính là câu mở đầu quen thuộc trong Kinh Kính Mừng hằng ngày.',
    readMoreHref: '/kinh-thanh/lu-ca/1',
    readMoreLabel: 'Đọc Tin Mừng Lc 1',
  },
  {
    id: 'maria-q4',
    order: 4,
    question:
      'Bài thánh ca Đức Maria cất lên khi viếng thăm bà Ê-li-sa-bét (“Linh hồn tôi ngợi khen Đức Chúa”) có tên Latinh là gì?',
    options: [
      'Gloria in Excelsis',
      'Magnificat',
      'Benedictus',
      'Nunc Dimittis',
    ],
    correctIndex: 1,
    scriptureRef: 'Lc 1,46-55',
    cccRef: 'GLHTCG 2619',
    explanation:
      'Thánh ca ngợi khen của Đức Maria bắt đầu bằng chữ Latinh “Magnificat anima mea Dominum” (Linh hồn tôi ngợi khen Đức Chúa — Lc 1,46-55). Hội Thánh luôn hát bài ca này trong Giờ Kinh Chiều để tôn vinh lòng thương xót của Thiên Chúa qua mọi thế hệ.',
    hintText: 'Bắt đầu bằng chữ M trong tiếng Latinh; được hát trong Kinh Chiều Phụng Vụ.',
    readMoreHref: '/thanh-nhac/dap-ca-chua-nhat-3-mua-vong-nam-b-thanh-ca-duc-maria-luca-1',
    readMoreLabel: 'Nghe & tải sheet Thánh Ca Đức Maria (Lc 1)',
  },
  {
    id: 'maria-q5',
    order: 5,
    question:
      'Tại tiệc cưới Ca-na, lời dặn cuối cùng của Đức Maria được ghi lại trong Tin Mừng Thánh Gio-an (Ga 2,5) là gì?',
    options: [
      'Hãy xin thì sẽ được, hãy tìm thì sẽ thấy.',
      'Người bảo gì, các anh cứ việc làm theo.',
      'Phúc thay ai lắng nghe và tuân giữ lời Thiên Chúa.',
      'Hãy yêu thương nhau như Thầy đã yêu thương anh em.',
    ],
    correctIndex: 1,
    scriptureRef: 'Ga 2,5',
    cccRef: 'GLHTCG 2618',
    explanation:
      'Trước phép lạ đầu tiên của Chúa Giêsu tại tiệc cưới Ca-na, Đức Maria nói với các gia nhân: “Người bảo gì, các anh cứ việc làm theo” (Ga 2,5). Đây cũng là lời mời gọi Mẹ gửi tới mỗi Kitô hữu khi bước vào Năm Mới 2027: biết lắng nghe và sống theo Lời Chúa.',
    hintText: 'Lời dặn Mẹ nói với các người phục vụ trước khi nước hóa thành rượu.',
    readMoreHref: '/kinh-thanh/gio-an/2',
    readMoreLabel: 'Đọc Tin Mừng Ga 2',
  },
];

export interface GiveawayPrizeSlot {
  prizeOrder: number;
  prizeRank: string;
  shortLabel: string;
  reward: string;
  accent: 'gold' | 'silver' | 'bronze' | 'emerald';
}

export const MARIAN_PRIZE_SLOTS: GiveawayPrizeSlot[] = [
  {
    prizeOrder: 1,
    prizeRank: 'Giải Nhất',
    shortLabel: 'Nhất',
    reward: 'Quà lưu niệm Công giáo đặc biệt đầu năm mới',
    accent: 'gold',
  },
  {
    prizeOrder: 2,
    prizeRank: 'Giải Nhì',
    shortLabel: 'Nhì',
    reward: 'Quà lưu niệm Công giáo tuyển chọn',
    accent: 'silver',
  },
  {
    prizeOrder: 3,
    prizeRank: 'Giải Ba',
    shortLabel: 'Ba',
    reward: 'Quà lưu niệm Công giáo ý nghĩa',
    accent: 'bronze',
  },
  {
    prizeOrder: 4,
    prizeRank: 'Giải Khuyến Khích 1',
    shortLabel: 'KK 1',
    reward: 'Quà lưu niệm Công giáo tri ân cộng đoàn',
    accent: 'emerald',
  },
  {
    prizeOrder: 5,
    prizeRank: 'Giải Khuyến Khích 2',
    shortLabel: 'KK 2',
    reward: 'Quà lưu niệm Công giáo tri ân cộng đoàn',
    accent: 'emerald',
  },
  {
    prizeOrder: 6,
    prizeRank: 'Giải Khuyến Khích 3',
    shortLabel: 'KK 3',
    reward: 'Quà lưu niệm Công giáo tri ân cộng đoàn',
    accent: 'emerald',
  },
];

export const MARIAN_PRIZES_SUMMARY = [
  {
    rank: 'Giải Nhất',
    quantity: '01 giải',
    reward: 'Quà lưu niệm Công giáo đặc biệt đầu năm mới',
    accent: 'gold' as const,
  },
  {
    rank: 'Giải Nhì',
    quantity: '01 giải',
    reward: 'Quà lưu niệm Công giáo tuyển chọn',
    accent: 'silver' as const,
  },
  {
    rank: 'Giải Ba',
    quantity: '01 giải',
    reward: 'Quà lưu niệm Công giáo ý nghĩa',
    accent: 'bronze' as const,
  },
  {
    rank: 'Giải Khuyến Khích',
    quantity: '03 giải',
    reward: 'Quà lưu niệm Công giáo tri ân cộng đoàn',
    accent: 'emerald' as const,
  },
];

export interface MarianBlessingVerse {
  text: string;
  ref: string;
}

export const MARIAN_BLESSING_VERSES: MarianBlessingVerse[] = [
  {
    text: 'Nguyện Đức Chúa chúc lành và gìn giữ anh em; nguyện Đức Chúa tươi nét mặt nhìn đến anh em và ban bình an cho anh em.',
    ref: 'Ds 6,24-26',
  },
  {
    text: 'Mừng vui lên, hỡi Đấng đầy ân sủng, Đức Chúa ở cùng bà.',
    ref: 'Lc 1,28',
  },
  {
    text: 'Vâng, tôi đây là nữ tỳ của Chúa, xin Chúa cứ làm cho tôi như lời sứ thần nói.',
    ref: 'Lc 1,38',
  },
  {
    text: 'Em thật có phúc, vì đã tin rằng Chúa sẽ thực hiện những gì Người đã nói với em.',
    ref: 'Lc 1,45',
  },
  {
    text: 'Linh hồn tôi ngợi khen Đức Chúa, thần trí tôi hớn hở vui mừng vì Thiên Chúa, Đấng cứu độ tôi.',
    ref: 'Lc 1,46-47',
  },
  {
    text: 'Còn bà Ma-ri-a thì hằng ghi nhớ mọi kỷ niệm ấy, và suy đi nghĩ lại trong lòng.',
    ref: 'Lc 2,19',
  },
  {
    text: 'Người bảo gì, các anh cứ việc làm theo.',
    ref: 'Ga 2,5',
  },
  {
    text: 'Khi thời gian tới hồi viên mãn, Thiên Chúa đã sai Con mình tới, sinh làm con một người phụ nữ.',
    ref: 'Gl 4,4',
  },
];

export interface MarianFacebookScript {
  id: string;
  title: string;
  schedule: string;
  content: string;
}

export const MARIAN_FACEBOOK_POSTS: MarianFacebookScript[] = [
  {
    id: 'marian-launch-post',
    title: '1. Bài Phát Động Chính (Đăng 26/12 – 30/12)',
    schedule: 'Tối 26/12 – 30/12/2026 (19:30 – 21:00)',
    content: `🌹 [MINIGAME ĐẦU NĂM MỚI 2027] ĐỐ VUI LỄ ĐỨC MARIA, MẸ THIÊN CHÚA — NHẬN QUÀ LƯU NIỆM CÔNG GIÁO 🌹

Trong niềm hân hoan Mùa Giáng Sinh và hướng về ngày đầu năm mới 01/01/2027 — Đại Lễ Đức Maria, Mẹ Thiên Chúa (Theotokos), VERIDU trân trọng mời gọi quý cộng đoàn cùng tham gia đố vui 5 câu ngắn gọn về các đặc ân, tín điều và Lời Chúa xoay quanh Đức Mẹ (chỉ mất khoảng 60 giây)!

🎁 CƠ CẤU GIẢI THƯỞNG (06 phần quà lưu niệm Công giáo):
🥇 01 Giải Nhất — Quà lưu niệm Công giáo đặc biệt
🥈 01 Giải Nhì — Quà lưu niệm Công giáo tuyển chọn
🥉 01 Giải Ba — Quà lưu niệm Công giáo ý nghĩa
🎗️ 03 Giải Khuyến Khích — Quà lưu niệm Công giáo tri ân cộng đoàn

🌟 QUÀ TẶNG TỨC THÌ cho mọi người hoàn thành:
Tự động tạo & tải về Thiệp Chúc Mừng Lễ Mẹ Thiên Chúa & Năm Mới 2027 in Tên Thánh + Họ tên riêng kèm 1 câu Lời Chúa chúc lành đầu năm!

📌 THỂ LỆ 3 BƯỚC RẤT ĐƠN GIẢN:
• Bước 1: LIKE bài viết này và SHARE về trang cá nhân ở chế độ Công khai.
• Bước 2: Bấm vào link ở phần BÌNH LUẬN ĐẦU TIÊN (đã ghim) để trả lời đúng từ 4/5 câu và nhận MÃ DỰ THƯỞNG (dạng MARIA-XXXX).
• Bước 3: Quay lại bài viết này, bình luận Mã Dự Thưởng của bạn + tag 2 người bạn cùng cầu chúc năm mới bình an!
• Lưu ý chống trùng mã: Mỗi mã MARIA-XXXX là duy nhất do hệ thống website cấp theo tên Facebook ghi danh; nếu có nhiều bình luận trùng mã số, BTC đối chiếu dữ liệu hệ thống và ưu tiên tính cho người bình luận hợp lệ sớm nhất (không chỉnh sửa).

⏰ Hạn chót tham gia: 23:59 ngày 01/01/2027 (Lễ Đức Maria, Mẹ Thiên Chúa).
📣 Quay số trực tiếp online & công bố công khai trên Fanpage và Website VERIDU vào ngày 02/01/2027!

“Nguyện Đức Chúa chúc lành và gìn giữ anh em; nguyện Đức Chúa tươi nét mặt nhìn đến anh em và ban bình an cho anh em.” (Ds 6,24-26)

#VERIDU #CruxVeritatis #DucMaria #MeThienChua #Theotokos #NamMoi2027 #MinigameCongGiao #GiaoLyCongGiao`,
  },
  {
    id: 'marian-pinned-comment',
    title: '2. Bình Luận Đầu Tiên Ghim Link (Tránh Facebook bóp tương tác)',
    schedule: 'Đăng & Ghim ngay sau khi đăng Bài 1',
    content: `👉 Tham gia Đố Vui Lễ Đức Maria, Mẹ Thiên Chúa (01/01/2027) & nhận Mã Dự Thưởng (MARIA-XXXX) + Thiệp Chúc Mừng Năm Mới in Tên Thánh riêng ngay tại đây:
https://www.cruxveritatis.org/me-thien-chua?utm_source=facebook&utm_medium=minigame&utm_campaign=methienchua2027

(Mỗi câu đều có nút gợi ý trích dẫn Kinh Thánh & Giáo Lý — chơi cực nhanh trên điện thoại! Nhớ quay lại đây bình luận mã MARIA-XXXX và tag 2 người bạn nhé!)`,
  },
  {
    id: 'marian-hint-post-31',
    title: '3. Bài Nhắc & Gợi Ý Giao Thừa (Đăng tối 31/12 hoặc sáng 01/01)',
    schedule: 'Tối 31/12/2026 hoặc sáng 01/01/2027',
    content: `✝️ KÍNH CHÚC NĂM MỚI 2027 BÌNH AN — ĐẠI LỄ ĐỨC MARIA, MẸ THIÊN CHÚA (01/01) ✝️

“Còn bà Ma-ri-a thì hằng ghi nhớ mọi kỷ niệm ấy, và suy đi nghĩ lại trong lòng.” (Lc 2,19)

Hôm nay là ngày cuối cùng để rinh 1 trong 06 phần Quà lưu niệm Công giáo từ Minigame Đố Vui VERIDU! Xin bật mí 1 câu hỏi thú vị nhiều bạn quan tâm nhất:

❓ “Công đồng nào đã long trọng tuyên tín Đức Maria là Theotokos — Mẹ Thiên Chúa?”
A. Công đồng Ni-xê-a (325)
B. Công đồng Ê-phê-xô (431)
C. Công đồng Chan-xê-đô-ni-a (451)
D. Công đồng Tri-đên-tô (1545)

⏰ Hạn chót chốt mã dự thưởng: 23:59 tối nay (01/01/2027).
👉 Link tham gia lấy mã MARIA-XXXX & tải Thiệp Chúc Mừng Năm Mới nằm ngay dưới bình luận đầu tiên!

#VERIDU #MeThienChua #Theotokos #ChucMungNamMoi2027 #MinigameCongGiao`,
  },
  {
    id: 'marian-winner-post',
    title: '4. Mẫu Công Bố 6 Giải Thưởng (Đăng ngày 02/01)',
    schedule: 'Ngày 02/01/2027 (sau khi quay số tại /admin/quay-so)',
    content: `🎉 [CÔNG BỐ KẾT QUẢ QUAY SỐ] ĐỐ VUI LỄ ĐỨC MARIA, MẸ THIÊN CHÚA (01/01/2027) 🎉

Ban Tổ Chức VERIDU xin chân thành cảm ơn quý cộng đoàn đã nhiệt tình tham gia, học hỏi các tín điều về Đức Mẹ và lan tỏa lời chúc bình an đầu năm mới 2027!

Từ hệ thống quay số ngẫu nhiên công khai trên Website VERIDU (xem lại bảng vàng tại https://www.cruxveritatis.org/me-thien-chua), xin chúc mừng 06 thành viên may mắn nhận Quà lưu niệm Công giáo:

🥇 GIẢI NHẤT: [Tên Facebook] — Mã [MARIA-XXXX]
🥈 GIẢI NHÌ: [Tên Facebook] — Mã [MARIA-XXXX]
🥉 GIẢI BA: [Tên Facebook] — Mã [MARIA-XXXX]
🎗️ 03 GIẢI KHUYẾN KHÍCH:
1. [Tên Facebook] — Mã [MARIA-XXXX]
2. [Tên Facebook] — Mã [MARIA-XXXX]
3. [Tên Facebook] — Mã [MARIA-XXXX]

📩 Quý anh chị có tên vui lòng nhắn tin (Inbox) cho Fanpage VERIDU trong vòng 72 giờ để xác nhận thông tin nhận quà lưu niệm.

Kính chúc toàn thể cộng đoàn một năm mới 2027 dồi dào ân sủng, vững đức tin và bình an trong vòng tay hiền mẫu của Đức Maria, Mẹ Thiên Chúa!

#VERIDU #CongBoKetQua #MeThienChua2027 #NamMoiBinhAn`,
  },
];

export function buildMarianWinnerAnnouncement(
  winners: Array<{ prize_order: number; prize_rank: string; winner_facebook_name: string; entry_code: string }>
): string {
  const byOrder = new Map<number, { winner_facebook_name: string; entry_code: string }>();
  for (const w of winners) {
    byOrder.set(w.prize_order, w);
  }
  const fmt = (order: number) => {
    const w = byOrder.get(order);
    return w ? `${w.winner_facebook_name} — Mã ${w.entry_code}` : '[Chưa quay]';
  };

  const countLabel = String(winners.length > 0 ? winners.length : 6).padStart(2, '0');
  const drawnConsolations = [4, 5, 6]
    .map((order) => byOrder.get(order))
    .filter((w): w is { winner_facebook_name: string; entry_code: string } => Boolean(w));

  let consolationBlock = '';
  let unusedNote = '';

  if (winners.length === 0) {
    consolationBlock = `🎗️ 03 GIẢI KHUYẾN KHÍCH:\n1. ${fmt(4)}\n2. ${fmt(5)}\n3. ${fmt(6)}`;
  } else if (drawnConsolations.length === 1) {
    const c = drawnConsolations[0];
    consolationBlock = `🎗️ GIẢI KHUYẾN KHÍCH: ${c.winner_facebook_name} — Mã ${c.entry_code}`;
    unusedNote =
      '\n\n(02 suất Quà Khuyến Khích còn lại được VERIDU bảo lưu để gửi tặng cộng đoàn trong chương trình đố vui tiếp theo.)';
  } else if (drawnConsolations.length > 1) {
    const numLabel = String(drawnConsolations.length).padStart(2, '0');
    const lines = drawnConsolations.map(
      (c, idx) => `${idx + 1}. ${c.winner_facebook_name} — Mã ${c.entry_code}`
    );
    consolationBlock = `🎗️ ${numLabel} GIẢI KHUYẾN KHÍCH:\n${lines.join('\n')}`;
    const leftover = 3 - drawnConsolations.length;
    if (leftover > 0) {
      unusedNote = `\n\n(${String(leftover).padStart(2, '0')} suất Quà Khuyến Khích còn lại được VERIDU bảo lưu để gửi tặng cộng đoàn trong chương trình đố vui tiếp theo.)`;
    }
  } else {
    unusedNote =
      '\n\n(03 suất Quà Khuyến Khích còn lại được VERIDU bảo lưu để gửi tặng cộng đoàn trong chương trình đố vui tiếp theo.)';
  }

  return `🎉 [CÔNG BỐ KẾT QUẢ QUAY SỐ] ĐỐ VUI LỄ ĐỨC MARIA, MẸ THIÊN CHÚA (01/01/2027) 🎉

Ban Tổ Chức VERIDU xin chân thành cảm ơn quý cộng đoàn đã nhiệt tình tham gia, học hỏi các tín điều về Đức Mẹ và lan tỏa lời chúc bình an đầu năm mới 2027!

Từ hệ thống quay số ngẫu nhiên công khai trên Website VERIDU (kiểm chứng bảng vàng tại https://www.cruxveritatis.org/me-thien-chua), xin chúc mừng ${countLabel} thành viên may mắn nhận Quà lưu niệm Công giáo:

🥇 GIẢI NHẤT: ${fmt(1)}
🥈 GIẢI NHÌ: ${fmt(2)}
🥉 GIẢI BA: ${fmt(3)}${consolationBlock ? `\n${consolationBlock}` : ''}${unusedNote}

📩 Quý anh chị có tên vui lòng nhắn tin (Inbox) cho Fanpage VERIDU trong vòng 72 giờ để xác nhận thông tin nhận quà lưu niệm.

Kính chúc toàn thể cộng đoàn một năm mới 2027 dồi dào ân sủng, vững đức tin và bình an trong vòng tay hiền mẫu của Đức Maria, Mẹ Thiên Chúa!

#VERIDU #CongBoKetQua #MeThienChua2027 #NamMoiBinhAn`;
}
