export interface ChristmasQuizQuestion {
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

export const CHRISTMAS_GIVEAWAY_CAMPAIGN_SLUG = 'noel-2026';
export const CHRISTMAS_GIVEAWAY_PASS_SCORE = 4;
export const CHRISTMAS_GIVEAWAY_DEADLINE_TEXT = '23:59 ngày 27/12/2026 (Lễ Thánh Gia Thất)';
export const CHRISTMAS_GIVEAWAY_ANNOUNCE_TEXT = '28/12/2026 trên Fanpage VERIDU';

export const CHRISTMAS_QUIZ_QUESTIONS: ChristmasQuizQuestion[] = [
  {
    id: 'noel-q1',
    order: 1,
    question: 'Trong tiếng Do Thái cổ (Beit Lechem), tên thị trấn Bê-lem — nơi Chúa Giêsu Giáng Sinh — mang ý nghĩa gì?',
    options: [
      'Thành Phố Hòa Bình',
      'Nhà Bánh',
      'Ngọn Núi Của Chúa',
      'Cánh Đồng Chiên',
    ],
    correctIndex: 1,
    scriptureRef: 'Lc 2,4-7 · Ga 6,51',
    cccRef: 'GLHTCG 525',
    explanation:
      '“Bê-lem” (Beit Lechem) có nghĩa là “Nhà Bánh”. Thật sâu sắc khi Đức Giêsu — Đấng sau này tự xưng là “Bánh Hằng Sống từ trời xuống” (Ga 6,51) — lại được đặt trong máng cỏ (nơi chứa lương thực) tại chính thành “Nhà Bánh”.',
    hintText: 'Hãy liên tưởng đến bí tích Thánh Thể và câu: “Ta là Bánh Hằng Sống từ trời xuống”.',
    readMoreHref: '/kinh-thanh/lu-ca/2',
    readMoreLabel: 'Đọc Tin Mừng Lc 2',
  },
  {
    id: 'noel-q2',
    order: 2,
    question: 'Danh xưng “Em-ma-nu-en” mà ngôn sứ Isaia tiên báo và Tin Mừng Mát-thêu nhắc lại về Hài Nhi Giêsu có nghĩa là gì?',
    options: [
      'Thiên Chúa Đấng Cứu Thế',
      'Thiên Chúa ở cùng chúng ta',
      'Vua muôn vua, Chúa các chúa',
      'Ánh Sáng chiếu soi muôn dân',
    ],
    correctIndex: 1,
    scriptureRef: 'Is 7,14 · Mt 1,23',
    cccRef: 'GLHTCG 456–460',
    explanation:
      'Theo Mt 1,23, Em-ma-nu-en nghĩa là “Thiên Chúa ở cùng chúng ta” (Immanu-El). Đây là mầu nhiệm Nhập Thể: Thiên Chúa không đứng xa nhìn nhân loại, nhưng trực tiếp đến chia sẻ thân phận phàm nhân để cứu độ chúng ta.',
    hintText: 'Từ này xuất hiện trực tiếp trong Mt 1,23 và bài suy niệm “Ngài Đến Thế Gian”.',
    readMoreHref: '/ngai-den-the-gian-thien-chua-o-cung-chung-ta',
    readMoreLabel: 'Đọc bài: Thiên Chúa Ở Cùng Chúng Ta',
  },
  {
    id: 'noel-q3',
    order: 3,
    question: 'Theo Tin Mừng Thánh Lu-ca, nhóm người nào đầu tiên được thiên thần loan báo Tin Mừng Đêm Chúa Giáng Sinh?',
    options: [
      'Các kinh sư và thượng tế tại Giê-ru-sa-lem',
      'Các nhà chiêm tinh đến từ phương Đông',
      'Những người chăn chiên (các mục đồng) ngoài đồng',
      'Các quan chức tổng đốc vùng Giu-đê',
    ],
    correctIndex: 2,
    scriptureRef: 'Lc 2,8-20',
    cccRef: 'GLHTCG 525',
    explanation:
      'Thánh Lu-ca thuật lại rằng thiên thần Chúa hiện ra trước tiên với các mục đồng nghèo khó đang canh giữ đàn chiên trong đêm, khẳng định Thiên Chúa chọn những người khiêm nhu và bé mọn để đón nhận Tin Mừng trước hết (GLHTCG 525).',
    hintText: 'Họ là những người sống đơn sơ, canh giữ đàn chiên giữa cánh đồng gần Bê-lem.',
    readMoreHref: '/kinh-thanh/lu-ca/2',
    readMoreLabel: 'Đọc Lc 2,8-20',
  },
  {
    id: 'noel-q4',
    order: 4,
    question: 'Ba lễ vật Vàng, Nhũ hương và Mộc dược mà các nhà chiêm tinh dâng cho Hài Nhi Giêsu lần lượt tượng trưng cho điều gì?',
    options: [
      'Sự giàu sang – Tuổi thọ – Quyền lực trần thế',
      'Vương quyền – Thần tính – Cuộc Khổ Nạn và nhân tính chịu chết',
      'Đức Tin – Đức Cậy – Đức Mến',
      'Khôn ngoan – Công chính – Can đảm',
    ],
    correctIndex: 1,
    scriptureRef: 'Mt 2,11',
    cccRef: 'GLHTCG 528',
    explanation:
      'Truyền thống Hội Thánh giải thích: Vàng tuyên xưng Vương quyền của Đức Kitô Vua; Nhũ hương (dùng trong phụng tự) tuyên xưng Thần tính của Người; và Mộc dược (hương liệu ướp xác) tiên báo cuộc Khổ Nạn và sự chết cứu chuộc của Đấng Mêsia.',
    hintText: 'Nhũ hương thường dùng khi xông hương phụng vụ, còn Mộc dược dùng để ướp thi hài.',
    readMoreHref: '/ngai-den-the-gian-vua-muon-dan-va-da-goc-tuong',
    readMoreLabel: 'Đọc bài: Vua Muôn Dân',
  },
  {
    id: 'noel-q5',
    order: 5,
    question: 'Theo Niên Lịch Phụng Vụ Công Giáo, Mùa Giáng Sinh kết thúc vào ngày lễ nào?',
    options: [
      'Lễ Thánh Gia Thất (Chúa Nhật trong Tuần Bát Nhật)',
      'Lễ Đức Maria, Mẹ Thiên Chúa (01/01)',
      'Lễ Chúa Hiển Linh',
      'Lễ Chúa Giêsu Chịu Phép Rửa',
    ],
    correctIndex: 3,
    scriptureRef: 'Mt 3,13-17 · Quy Chế Năm Phụng Vụ số 33',
    cccRef: 'GLHTCG 535',
    explanation:
      'Nhiều người tưởng Mùa Giáng Sinh kết thúc sau Lễ Hiển Linh, nhưng theo Quy Chế Tổng Quát về Năm Phụng Vụ (số 33), Mùa Giáng Sinh kéo dài từ Kinh Chiều I Lễ Giáng Sinh cho đến hết Chúa Nhật sau Lễ Hiển Linh — tức là Lễ Chúa Giêsu Chịu Phép Rửa (năm nay là 10/01/2027).',
    hintText: 'Đây là lễ kính biến cố diễn ra bên dòng sông Gio-đan, trước khi Chúa bắt đầu sứ vụ công khai.',
    readMoreHref: '/ngai-den-the-gian-vang-dong-chieu-soi-dem-toi',
    readMoreLabel: 'Đọc bài: Vầng Đông Chiếu Soi',
  },
];

export interface ChristmasPrizeItem {
  rank: string;
  quantity: string;
  reward: string;
  accent: 'gold' | 'silver' | 'bronze' | 'emerald';
}

export const CHRISTMAS_PRIZES: ChristmasPrizeItem[] = [
  {
    rank: 'Giải Nhất',
    quantity: '01 giải',
    reward: 'Quà lưu niệm Công giáo đặc biệt Mùa Giáng Sinh',
    accent: 'gold',
  },
  {
    rank: 'Giải Nhì',
    quantity: '01 giải',
    reward: 'Quà lưu niệm Công giáo tuyển chọn',
    accent: 'silver',
  },
  {
    rank: 'Giải Ba',
    quantity: '01 giải',
    reward: 'Quà lưu niệm Công giáo ý nghĩa',
    accent: 'bronze',
  },
  {
    rank: 'Giải Khuyến Khích',
    quantity: '03 giải',
    reward: 'Quà lưu niệm Công giáo tri ân cộng đoàn',
    accent: 'emerald',
  },
];

export interface ChristmasBlessingVerse {
  text: string;
  ref: string;
}

export const CHRISTMAS_BLESSING_VERSES: ChristmasBlessingVerse[] = [
  {
    text: 'Vinh danh Thiên Chúa trên trời, bình an dưới thế cho loài người Chúa thương.',
    ref: 'Lc 2,14',
  },
  {
    text: 'Ngôi Lời đã trở nên người phàm và cư ngụ giữa chúng ta.',
    ref: 'Ga 1,14',
  },
  {
    text: 'Ánh sáng chiếu soi trong bóng tối, và bóng tối đã không diệt được ánh sáng.',
    ref: 'Ga 1,5',
  },
  {
    text: 'Này đây, Trinh Nữ sẽ thụ thai, sinh hạ một con trai, và gọi tên con trẻ là Em-ma-nu-en.',
    ref: 'Mt 1,23',
  },
  {
    text: 'Hôm nay, một Đấng Cứu Độ đã sinh ra cho anh em trong thành vua Đa-vít.',
    ref: 'Lc 2,11',
  },
  {
    text: 'Vì Thiên Chúa yêu thế gian đến nỗi đã ban Con Một của Người.',
    ref: 'Ga 3,16',
  },
  {
    text: 'Người dân đang lần bước giữa tối tăm đã thấy một ánh sáng huy hoàng.',
    ref: 'Is 9,1',
  },
  {
    text: 'Đừng sợ! Này tôi báo cho anh em một tin mừng trọng đại, cũng là tin mừng cho toàn dân.',
    ref: 'Lc 2,10',
  },
];

export interface ChristmasFacebookScript {
  id: string;
  title: string;
  schedule: string;
  content: string;
}

export const CHRISTMAS_FACEBOOK_POSTS: ChristmasFacebookScript[] = [
  {
    id: 'launch-post-24',
    title: '1. Bài Phát Động Chính (Đăng tối 24/12)',
    schedule: 'Tối 24/12/2026 (19:30 – 21:00)',
    content: `✨ [MINIGAME GIÁNG SINH 2026] HÀNH TRÌNH SAO BÊ-LEM — ĐỐ VUI NHẬN QUÀ LƯU NIỆM CÔNG GIÁO ✨

Trong ánh sáng thánh thiêng của Đêm Cực Thánh, VERIDU trân trọng mời gọi quý cộng đoàn, anh chị em và các bạn trẻ cùng bước vào hành trình khám phá Lời Chúa Mùa Giáng Sinh qua 5 câu đố Kinh Thánh & Giáo Lý ngắn gọn (chỉ mất khoảng 60 giây)!

🎁 CƠ CẤU GIẢI THƯỞNG (6 phần quà lưu niệm Công giáo):
🥇 01 Giải Nhất — Quà lưu niệm Công giáo đặc biệt
🥈 01 Giải Nhì — Quà lưu niệm Công giáo tuyển chọn
🥉 01 Giải Ba — Quà lưu niệm Công giáo ý nghĩa
🎗️ 03 Giải Khuyến Khích — Quà lưu niệm Công giáo tri ân cộng đoàn

🌟 QUÀ TẶNG TỨC THÌ cho mọi người hoàn thành:
Tự động tạo & tải về Thiệp Giáng Sinh VERIDU in Tên Thánh + Họ tên của riêng bạn kèm 1 câu Lời Chúa may mắn để chia sẻ bình an đêm Noel!

📌 THỂ LỆ 3 BƯỚC RẤT ĐƠN GIẢN:
• Bước 1: LIKE bài viết này và SHARE về trang cá nhân ở chế độ Công khai.
• Bước 2: Vào đường link tham gia dưới phần BÌNH LUẬN ĐẦU TIÊN (đã ghim) để trả lời đúng từ 4/5 câu và nhận MÃ DỰ THƯỞNG (dạng NOEL-XXXX).
• Bước 3: Quay lại bài viết này, bình luận Mã Dự Thưởng của bạn + tag 2 người bạn cùng chung vui Mùa Giáng Sinh!

⏰ Hạn chót tham gia: 23:59 ngày 27/12/2026 (Lễ Thánh Gia Thất).
📣 Công bố danh sách trúng giải minh bạch từ hệ thống mã dự thưởng: ngày 28/12/2026 tại Fanpage VERIDU.

Nguyện chúc quý cộng đoàn một Đêm Giáng Sinh an lành, ấm áp tình Chúa và thấm đẫm bình an của Hài Nhi Giêsu!

#VERIDU #CruxVeritatis #GiangSinh2026 #MinigameGiangSinh #KinhThanhCongGiao #HanhTrinhSaoBelem #NoelBinhAn`,
  },
  {
    id: 'pinned-comment',
    title: '2. Bình Luận Đầu Tiên Ghim Link (Tránh bị Facebook bóp tương tác)',
    schedule: 'Đăng & Ghim ngay sau khi đăng bài 24/12',
    content: `👉 Tham gia Đố Vui Hành Trình Sao Bê-lem & nhận Mã Dự Thưởng (NOEL-XXXX) + Thiệp Giáng Sinh in Tên Thánh riêng ngay tại đây:
https://www.cruxveritatis.org/giang-sinh?utm_source=facebook&utm_medium=minigame&utm_campaign=noel2026

(Mỗi câu đều có nút gợi ý trích dẫn Kinh Thánh — chơi cực nhanh trên điện thoại, không cần cài ứng dụng! Nhớ quay lại đây bình luận mã NOEL-XXXX và tag 2 người bạn nhé!)`,
  },
  {
    id: 'hint-post-25',
    title: '3. Bài Nhắc & Gợi Ý Câu Khó (Đăng trưa/tối 25/12)',
    schedule: 'Trưa 25/12/2026 (11:30 – 13:00) hoặc Tối 25/12',
    content: `✝️ CHÚC MỪNG ĐẠI LỄ CHÚA GIÁNG SINH 2026 — GLORIA IN EXCELSIS DEO!

“Ngôi Lời đã trở nên người phàm và cư ngụ giữa chúng ta.” (Ga 1,14)

Nhiều bạn đã nhận được Mã Dự Thưởng NOEL-XXXX và Thiệp Giáng Sinh mang Tên Thánh riêng rồi! Nhưng có 1 câu hỏi làm không ít người phân vân nhất trong Minigame:

❓ “Mùa Giáng Sinh trong Niên Lịch Phụng Vụ Công Giáo kết thúc vào ngày lễ nào?”
A. Lễ Thánh Gia Thất
B. Lễ Đức Maria, Mẹ Thiên Chúa (01/01)
C. Lễ Chúa Hiển Linh
D. Lễ Chúa Giêsu Chịu Phép Rửa

🎁 Vẫn còn thời gian đến 23:59 ngày 27/12/2026 để rinh 1 trong 6 phần Quà lưu niệm Công giáo (1 Nhất – 1 Nhì – 1 Ba – 3 Khuyến Khích)!
Đọc gợi ý & làm bài lấy mã ngay dưới bình luận đầu tiên nhé! 👇

#VERIDU #GiangSinh2026 #GloriaInExcelsisDeo #MinigameCongGiao #GiaoLy`,
  },
  {
    id: 'winner-post-28',
    title: '4. Mẫu Công Bố 6 Giải Thưởng (Đăng ngày 28/12)',
    schedule: 'Ngày 28/12/2026',
    content: `🎉 [CÔNG BỐ KẾT QUẢ] MINIGAME GIÁNG SINH 2026 — HÀNH TRÌNH SAO BÊ-LEM 🎉

Ban Tổ Chức VERIDU xin chân thành cảm ơn quý cộng đoàn và anh chị em đã nhiệt tình tham gia, chia sẻ ánh sáng Lời Chúa và gửi gắm những lời chúc Giáng Sinh đầy yêu thương!

Từ danh sách mã dự thưởng hợp lệ (đã hoàn thành ≥ 4/5 câu đúng + Like/Share công khai + Bình luận mã & tag bạn bè trước 23:59 ngày 27/12/2026), VERIDU xin chúc mừng 6 thành viên may mắn nhận Quà lưu niệm Công giáo:

🥇 GIẢI NHẤT: [Tên Facebook] — Mã [NOEL-XXXX]
🥈 GIẢI NHÌ: [Tên Facebook] — Mã [NOEL-XXXX]
🥉 GIẢI BA: [Tên Facebook] — Mã [NOEL-XXXX]
🎗️ 03 GIẢI KHUYẾN KHÍCH:
1. [Tên Facebook] — Mã [NOEL-XXXX]
2. [Tên Facebook] — Mã [NOEL-XXXX]
3. [Tên Facebook] — Mã [NOEL-XXXX]

📩 Quý anh chị có tên vui lòng nhắn tin (Inbox) cho Fanpage VERIDU trong vòng 72 giờ để xác nhận thông tin nhận quà lưu niệm.

Kính mời quý cộng đoàn tiếp tục đồng hành đọc suy niệm Mùa Giáng Sinh & tải học liệu miễn phí tại: https://www.cruxveritatis.org

#VERIDU #CongBoKetQua #GiangSinh2026 #HanhTrinhSaoBelem`,
  },
];
