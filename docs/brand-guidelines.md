# VERIDU Brand Guidelines 2.0 — *Civitas Veritatis* (Thành Đô Chân Lý)

Tài liệu này là **nguồn chuẩn duy nhất (Single Source of Truth)** cho bản sắc thị giác, bảng màu 2 chế độ, hệ thống Typography, quy chuẩn biểu tượng Công giáo và tài sản đồ họa trên toàn hệ sinh thái **VERIDU** (`https://www.cruxveritatis.org`).

---

## 1. Visual DNA — Tỷ Lệ Hòa Quyện Thẩm Mỹ

Bản sắc VERIDU 2.0 kết hợp ánh sáng thanh khiết, trang trọng và giàu chiều sâu thần học từ 4 nguồn cảm hứng:

| Nguồn cảm hứng | Tỷ trọng | Yếu tố ứng dụng trong VERIDU |
|---|---|---|
| **Fantasy Kingdom (Chủ đạo)** | **65%** | Nền **Ngà Alabaster (`#FAF8F3`)**, Header 1 tầng thoáng rộng với pill active cát mềm (`#EFE6DA`), Hero bất đối xứng hòa vào tranh ánh sáng, dải sóng chuyển tiếp hữu cơ gắn huy hiệu VERIDU, hàng **4 Miền Tri Thức** với icon khung vòm thanh mảnh chia bởi vạch dọc, và lưới **3 Thẻ Không Gian Nổi Bật** bo tròn phủ mờ đáy kem. |
| **Maison d'Aurelle** | **15%** | Ngôn ngữ **Dark Mode ("Thánh Đường Đêm" `#0E0D0B` & Vàng Champagne `#D6B26E`)**, khung **Mái Vòm Oculus đánh số `01–04`** cho khối bản sắc **VIA · VERITAS · VITA** và hài hòa khối Mùa Phụng Vụ. |
| **Nestora** | **12%** | Hệ thống thẻ bo tròn mềm (`20px–24px`), pill thông tin nổi kính mờ (Lịch Phụng Vụ hôm nay / đếm ngược đại lễ), banner ngang nền tối sang trọng cho **VERIDU Desktop Studio v1.2.0**. |
| **House of Worship** | **8%** | Huy chương vòng tròn đếm ngược đại lễ phụng vụ viền vàng mảnh, đường nét kiến trúc vòm bán nguyệt mang hồn Công giáo cổ điển. |

---

## 2. Hệ Thống Design Tokens 3 Tầng (Primitive → Semantic → Component)

### 2.1. Tầng Primitive (Raw Palette)

```css
/* Neutrals — Warm Alabaster & Cathedral Obsidian */
--veridu-alabaster-50:  #FAF8F3;
--veridu-alabaster-100: #F4EFE6;
--veridu-sand-200:      #EFE6DA;
--veridu-sandstone-300: #E6DEC9;
--veridu-ivory-0:       #FFFFFF;

--veridu-stone-600:     #635B52;
--veridu-sepia-900:     #231F1B;

--veridu-obsidian-950:  #0E0D0B;
--veridu-basalt-900:    #161411;
--veridu-charcoal-850:  #1B1814;
--veridu-parchment-300: #A89F91;
--veridu-cream-100:     #F4EFE6;

/* Brand Accents — Antique Gold & Olive Bronze */
--veridu-gold-500:      #B58E4E; /* Brushed Antique Gold (Light) */
--veridu-gold-300:      #D6B26E; /* Champagne Gold (Dark) */
--veridu-olive-700:     #5A533E; /* Olive Bronze CTA (Light) */
```

### 2.2. Tầng Semantic (Light vs. Dark Mode — Đạt Chuẩn WCAG AA >= 4.5:1)

| Token Semantic | Light Mode (*Bình Minh Alabaster* — Mặc định) | Dark Mode (*Thánh Đường Đêm*) | Vai trò & Độ tương phản |
|---|---|---|---|
| `--bg-main` | `#FAF8F3` | `#0E0D0B` | Nền chính toàn trang |
| `--bg-surface` | `#F4EFE6` | `#161411` | Nền phân khu xen kẽ |
| `--bg-card` | `#FFFFFF` | `#1B1814` | Bề mặt thẻ nội dung |
| `--border-card` | `#E6DEC9` | `rgba(214, 178, 110, 0.20)` | Viền mảnh thanh lịch |
| `--text-main` | `#231F1B` | `#F4EFE6` | Văn bản chính (`> 12:1`) |
| `--text-muted` | `#635B52` | `#A89F91` | Chú thích, mô tả phụ (`>= 4.5:1`) |
| `--accent-gold` | `#B58E4E` | `#D6B26E` | Điểm nhấn vòm, đường kẻ, chữ nghiêng |
| `--cta-primary-bg` | `#5A533E` | `#D6B26E` | Nút hành động chính |
| `--cta-primary-fg` | `#FAF8F3` | `#12100C` | Chữ trên nút chính (`7.1:1` Light / `9.4:1` Dark) |
| `--nav-pill-active` | `#EFE6DA` | `rgba(214, 178, 110, 0.16)` | Nền mục menu đang chọn |

### 2.3. Tầng Component (Hình khối & Nhịp điệu)

- **Bo góc (Border Radius):** Thẻ nội dung `20px–24px` (`rounded-[20px]` / `rounded-3xl`), nút pill & chip `9999px` (`rounded-full`), khung vòm `rounded-t-full`.
- **Spacing Rhythm:** Theo bội số `4px / 8px`; khoảng cách dọc giữa các phân khu lớn `py-16 sm:py-20 lg:py-24`.
- **Motion:** Ưu tiên compositor (`opacity`, `transform`), tôn trọng tuyệt đối `@media (prefers-reduced-motion: reduce)`.
- **Vùng chạm tối thiểu:** `>= 44×44px` trên giao diện di động/máy tính bảng.

---

## 3. Kiến Trúc Typography (Tối Ưu Tiếng Việt & Latin)

| Vai trò | Font Family | CSS Variable | Quy tắc sử dụng |
|---|---|---|---|
| **Display & Editorial Serif** | `Lora` | `--font-display`, `--font-serif` | Tiêu đề chính toàn trang, tiêu đề Hero `H1`, từ nhấn nghiêng màu vàng cổ (*Italic*), tiêu đề thẻ nổi bật và chữ in hoa có dấu tiếng Việt (`tracking-[0.06em–0.08em]`). Hỗ trợ đầy đủ bảng mã dấu tiếng Việt (`vietnamese`), độ tương phản nét mềm mại và hiển thị sắc nét trên cả Desktop, iOS Safari và Android Chrome. |
| **Vietnamese Tracked Heading** | `Cormorant Garamond` | `--font-cormorant` | Tiêu đề section giãn chữ (`tracking-[0.16em] uppercase`), hỗ trợ trọn vẹn dấu tiếng Việt. |
| **Latin Motto & Roman Numerals** | `Cinzel` | `--font-cinzel` | **CHỈ** dùng cho khẩu hiệu Latin (`VIA · VERITAS · VITA`, `LUX CHRISTI`, `CIVITAS VERITATIS`) và số La Mã (`I, II, III, IV`) để tránh lỗi dấu tiếng Việt. |
| **Scripture Quotes & Subtitles** | `Lora` | `--font-lora` | Câu trích dẫn Lời Chúa, phụ đề nghiêng, nội dung chiêm niệm. |
| **UI & Body Text** | `Open Sans` | `--font-open-sans` | Văn bản giao diện, mô tả ngắn, menu điều hướng, biểu mẫu. |

- **Legacy Alias:** `--font-playfair` và `.font-playfair` được ánh xạ sang `var(--font-display)` (`EB Garamond`) trong `globals.css` để bảo đảm các bài viết lưu trữ cũ vẫn đồng bộ phông chữ mới.

### Fluid Responsive Scale (WCAG 1.4.4 — tỷ lệ `max / min <= 2.5`)

- **Hero H1:** `clamp(2.25rem, 1.5rem + 3.2vw, 4.75rem)` (`36px` → `76px`, tỷ lệ `2.11`).
- **Section H2:** `clamp(1.5rem, 1.15rem + 1.4vw, 2.5rem)` (`24px` → `40px`, tỷ lệ `1.67`).
- **Body / Description:** `clamp(0.9375rem, 0.9rem + 0.15vw, 1.0625rem)` (`15px` → `17px`).

---

## 4. Quy Chuẩn Biểu Tượng Công Giáo & Văn Phong Sản Phẩm

1. **Cấm tuyệt đối icon/emoji phong cách AI:**
   - **KHÔNG** dùng `Sparkles`, `Wand2`, `Bot`, `BrainCircuit` hay emoji trang trí (`✨`, `🤖`, `🪄`, `🔥`, `🕯️`, `📖`, `🎓`...) trong giao diện.
   - **KHÔNG** tự vẽ SVG minh họa phức tạp khi chưa được người dùng duyệt trước.
2. **Bộ icon chuẩn bắt buộc:**
   - `src/components/icons/VeriduIcons.tsx`: `VeriduEmblemIcon`, `VeriduCrossIcon`, `VeriduStarIcon`, `VeriduCandleIcon`, `VeriduCrownIcon`, `VeriduMangerIcon`, `VeriduScriptureIcon`, `VeriduChaliceIcon`, `VeriduLyreIcon`, `VeriduScrollIcon`, `VeriduChiRhoIcon`, `VeriduKeysIcon`.
   - `src/components/icons/LiturgicalIcons.tsx`: `ChiRhoIcon`, `JerusalemCrossIcon`, `ScriptureScrollIcon`, `AncientLampIcon`, `PillarIonicIcon`, `SacredChaliceIcon`, `IchthusIcon`, `DoveSpiritIcon`.
   - Các khung kiến trúc hình học mảnh (`VeriduArchOrnaments.tsx` — nét `strokeWidth={1.25}`): `VeriduArchMedallion`, `VeriduCloudWaveDivider`, `VeriduEditorialFlourish`, `VeriduOculusRing`.
3. **Văn phong hướng học viên (Learner-First):**
   - Sử dụng motip **`VIA` (Khởi Hành · Lắng Nghe) → `VERITAS` (Khám Phá · Chinh Phục) → `VITA` (Sống Đạo · Sai Đi)**.
   - Tuyệt đối không để lộ thuật ngữ kỹ thuật/quản trị (*COS*, *UDL*, *DFC 2020*, *Safe Environment*, *Sanctuary Mode*, *Blended Learning*, *Rubric Huynh trưởng*, *YouTube Unlisted*, *LMS 2.0*).

---

## 5. Quy Ước Đặt Tên & Lưu Trữ Tài Sản Đồ Họa (Cloudflare R2 CDN)

- **CDN Public Endpoint:** `https://cdn.cruxveritatis.org/brand/v2/<slug>.webp`
- **Bucket R2:** `veridu-public-cdn` (vùng `APAC`, `Cache-Control: public, max-age=31536000, immutable`).
- **Danh mục 10 tác phẩm chuẩn (VERIDU Brand 2.0):**
  1. `hero-civitas-light.webp` (`1920×1080`, 16:9) — Hero Trang Chủ (Light Mode)
  2. `hero-civitas-dark.webp` (`1920×1080`, 16:9) — Hero Trang Chủ (Dark Mode)
  3. `sanctuary-holy-land.webp` (`960×600`, 16:10) — Không Gian Nổi Bật 1 & `/ban-do`
  4. `sanctuary-salvation.webp` (`960×600`, 16:10) — Không Gian Nổi Bật 2 & `/lich-su`
  5. `sanctuary-sacred-music.webp` (`960×600`, 16:10) — Không Gian Nổi Bật 3 & `/thanh-nhac`
  6. `oculus-via-veritas-vita.webp` (`1200×1200`, 1:1) — Khối Chiêm Niệm *VIA · VERITAS · VITA*
  7. `track-catechism.webp` (`800×520`, 16:10) — Lộ Trình Giáo Lý & `/giao-ly`
  8. `track-scripture.webp` (`800×520`, 16:10) — Lộ Trình Kinh Thánh & `/kinh-thanh`
  9. `track-liturgy.webp` (`800×520`, 16:10) — Lộ Trình Phụng Vụ & `/khoa-hoc`
  10. `track-theology.webp` (`800×520`, 16:10) — Lộ Trình Triết Học / Giáo Phụ & `/thu-vien`

- **Quy tắc hình ảnh:** Không chứa chữ/số/watermark/rồng/vũ khí/hiệu ứng lấp lánh AI; đảm bảo 100% tính chính thống biểu tượng học Công giáo.
