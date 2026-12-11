---
title: "Quy Chuẩn Biểu Tượng Công Giáo VERIDU & Văn Phong Học Viên LMS"
scope: "veridu-frontend-cpanel"
trigger: "ui, icons, svg, lms, course, design, copywriting"
---

# Quy Chuẩn Biểu Tượng Công Giáo & Văn Phong Sản Phẩm VERIDU

## 1. Tuyệt Đối Không Dùng Icon / Emoji / SVG Mang Tính AI
- **Cấm dùng** trong mọi giao diện người dùng: `Sparkles`, `Wand2`, `Bot`, `BrainCircuit` (từ `lucide-react` hoặc thư viện khác) và các emoji trang trí (`✨`, `🤖`, `🪄`, `🕯️`, `📖`, `🔒`, `❓`, `🧭`, `🏅`, `📄`...).
- **Không tự vẽ mới SVG minh họa/icon mang phong cách AI** khi chưa có sự phê duyệt rõ ràng từ chủ dự án VERIDU.

## 2. Ưu Tiên Tuyệt Đối Bộ Icon Công Giáo Chuẩn VERIDU
Luôn sử dụng trực tiếp các biểu tượng phụng vụ & học thuật đã được duyệt trong:
- `src/components/icons/VeriduIcons.tsx`: `VeriduEmblemIcon`, `VeriduCrossIcon`, `VeriduStarIcon`, `VeriduCandleIcon`, `VeriduCrownIcon`, `VeriduMangerIcon`, `VeriduScriptureIcon`, `VeriduChaliceIcon`, `VeriduLyreIcon`, `VeriduScrollIcon`, `VeriduChiRhoIcon`, `VeriduKeysIcon`.
- `src/components/icons/LiturgicalIcons.tsx`: `ChiRhoIcon`, `JerusalemCrossIcon`, `ScriptureScrollIcon`, `AncientLampIcon`, `PillarIonicIcon`, `SacredChaliceIcon`, `IchthusIcon`, `DoveSpiritIcon`.
- Chỉ kết hợp với các icon điều khiển thao tác tối giản (`Play`, `Pause`, `Check`, `Lock`, `Clock`, `Volume2`, `Download`, `ChevronLeft`, `ChevronRight`).

## 3. Motip Chặng LMS & Văn Phong Học Viên
- Cấu trúc chặng chuẩn của VERIDU LMS bám theo khẩu hiệu **`VIA · VERITAS · VITA`**:
  1. `VIA · Khởi Hành` (`VeriduCandleIcon`)
  2. `VIA · Lắng Nghe` (`VeriduScriptureIcon`)
  3. `VERITAS · Khám Phá` (`VeriduKeysIcon`)
  4. `VERITAS · Chinh Phục` (`VeriduCrownIcon`)
  5. `VITA · Sống Đạo` (`VeriduCrossIcon`)
  6. `VITA · Sai Đi` (`VeriduStarIcon`)
- Tiêu đề chặng phải ngắn gọn (tối đa 4–7 chữ), trang trọng, không trùng lặp hoặc kéo dài.
- **Không hiển thị văn bản quản trị/giáo án nội bộ cho học viên** (không đưa các thuật ngữ *COS*, *UDL*, *DFC 2020*, *Safe Environment*, *Sanctuary Mode*, *Blended Learning*, *Rubric Huynh trưởng*, *YouTube Unlisted*, *LMS 2.0* vào giao diện học tập).
