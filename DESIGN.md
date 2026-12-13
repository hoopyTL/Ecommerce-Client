---
version: 2.2.0
name: Vendora — Curated Flagship Retail (Nike x Farfetch x Apple x Uniqlo)
description: Single source of truth for Vendora Retail v2.2 design tokens, Nike-calibrated #202022 warm graphite Dark Mode, flat #BBBBBB studio product tiles, full-bleed stacked editorial hero banner, borderless product cards, colorway thumbnail tiles, diagonal-slash out-of-stock treatment, text-rail filters, monochrome pill CTAs, and Farfetch multi-shop UX.
colors:
  bg: "#FFFFFF"
  surface: "#F5F5F5"
  surface-elevated: "#FFFFFF"
  ink: "#111111"
  ink-muted: "#707072"
  border: "#E5E5E5"
  border-strong: "#CCCCCC"
  primary: "#111111"
  primary-hover: "#2E2E30"
  on-primary: "#FFFFFF"
  link: "#0066CC"
  sale: "#D30005"
  success: "#007D48"
  warning: "#B45309"
  danger: "#D30005"
  bg-dark: "#202022"
  surface-dark: "#2B2B2E"
  surface-elevated-dark: "#323236"
  ink-dark: "#FFFFFF"
  ink-muted-dark: "#B8B8BE"
  border-dark: "#3D3D42"
  border-strong-dark: "#5C5C62"
  primary-dark: "#FFFFFF"
  primary-hover-dark: "#E2E2E5"
  on-primary-dark: "#111111"
  link-dark: "#66B2FF"
  sale-dark: "#FF6961"
  success-dark: "#4CD964"
  warning-dark: "#FBBF24"
  danger-dark: "#FF6961"
typography:
  headline-display:
    fontFamily: Be Vietnam Pro
    fontSize: 44px
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0em
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  label-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.005em
  label-md:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0em
  price-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.015em
    fontFeature: '"tnum" 1, "lnum" 1'
  price-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.01em
    fontFeature: '"tnum" 1, "lnum" 1'
  mono-code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0em
    fontFeature: '"tnum" 1'
rounded:
  none: 0px
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  2xs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.full}"
    padding: 16px
    height: 50px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
  button-secondary:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 14px
    height: 44px
  button-row-danger:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 8px
    height: 32px
  input-field:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  product-card:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: 0px
  sku-swatch-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 4px
    width: 68px
    height: 68px
  sku-size-tile:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 10px
    height: 48px
  cart-drawer:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: 24px
    width: 440px
---

# Vendora Retail Design System

## Overview

Vendora là sàn thương mại điện tử đa gian hàng (Multi-vendor Marketplace) kết hợp hai ngành hàng chủ lực là thiết bị công nghệ và thời trang ứng dụng, giao dịch bằng đơn vị tiền tệ VND và hỗ trợ song ngữ Việt - Anh (`vi` / `en`).

Bản `v2.2.0` tổng hợp trực tiếp ngôn ngữ thiết kế thực chiến của bốn thương hiệu bán lẻ lớn với hệ **Dark Mode xám than chì ấm chuẩn Nike (`#202022`)**, Hero toàn chiều ngang xếp tầng và khung ảnh sản phẩm xám studio phẳng:
- **Nike (Storefront, Dark Mode & PDP):** Thẻ sản phẩm không viền trên nền `#FFFFFF` (Light) / `#202022` (Dark) + khung ảnh studio phẳng (`#F5F5F5` / `#BBBBBB` không viền tối, không vignette), Hero ảnh chiến dịch toàn chiều ngang xếp trên khối tiêu đề căn giữa in đậm + nút Pill đơn sắc tương phản cao, thanh lọc accordion thu gọn được ("Ẩn bộ lọc") dùng danh sách chữ sạch không radio thô, ô chọn màu bằng ảnh thumbnail thật và ô hết hàng dùng đường gạch chéo mảnh thay vì chữ thừa.
- **Farfetch (Multi-Vendor Commerce):** Hiển thị tên Gian hàng trung tính trên thẻ và chi tiết sản phẩm, giỏ hàng gom theo gian hàng và theo dõi đơn hàng bằng thanh mốc tiến trình 4 bước.
- **Apple Store (Hardware Configurator & Links):** Hiển thị chênh lệch giá ngay trên ô chọn dung lượng/cấu hình (`+6.000.000 ₫`), dùng màu `--link` (`#0066CC` / `#66B2FF`) cho liên kết và focus ring, đặt thông số kỹ thuật vào accordion gọn gàng.
- **Uniqlo (Fast Color Scanning):** Chấm màu biến thể nhỏ đặt ngay dưới ảnh sản phẩm trên trang danh mục và bộ chọn hình ảnh rõ ràng trên nền xám studio đồng nhất.

## Colors

Bảng màu tối giản tuyệt đối để ảnh sản phẩm thật giữ vị trí trung tâm:

| Token (`src/styles/tokens.css`) | Light | Dark (`.dark` / `data-theme="dark"`) | Vai trò ngữ nghĩa |
| --- | --- | --- | --- |
| `--bg` | `#FFFFFF` | `#202022` | Nền trang chính xám than chì ấm chuẩn Nike, danh sách đơn hàng phẳng |
| `--surface` | `#F5F5F5` | `#2B2B2E` | Nền phụ, thanh điều khiển, ô nhập liệu |
| `--surface-elevated` | `#FFFFFF` | `#323236` | Nền Drawer, Modal, Popover |
| `--ink` | `#111111` | `#FFFFFF` | Chữ chính, tiêu đề, viền chọn active `1.5px` |
| `--ink-muted` | `#707072` | `#B8B8BE` | Tên Gian hàng, thương hiệu, giá gốc bị gạch, nhãn phụ |
| `--border` | `#E5E5E5` | `rgba(255, 255, 255, 0.14)` (`#3D3D42`) | Đường kẻ phân cách mảnh `1px`, viền ô chọn và ô nhập |
| `--border-strong` | `#CCCCCC` | `rgba(255, 255, 255, 0.28)` (`#5C5C62`) | Trạng thái hover của ô chọn và đường kẻ |
| `--primary` | `#111111` | `#FFFFFF` | Nền nút Pill hành động chính (`Thêm vào giỏ hàng`, `Thanh toán`) |
| `--primary-hover` | `#2E2E30` | `#E2E2E5` | Hover nút Pill chính |
| `--on-primary` | `#FFFFFF` | `#111111` | Chữ trên nút Pill chính |
| `--link` | `#0066CC` | `#66B2FF` | Liên kết chữ kiểu Apple và focus ring bàn phím |
| `--sale` | `#D30005` | `#FF6961` | Giá trị dành riêng cho chiến dịch flash-sale có nhãn phụ; giá bán lẻ mặc định giữ đơn sắc `--ink` kèm giá gốc `--ink-muted` gạch ngang |
| `--success` | `#007D48` | `#4CD964` | Văn bản/icon xác nhận thanh toán thành công, đã giao |
| `--warning` | `#B45309` | `#FBBF24` | Nhãn chữ cảnh báo tồn kho thấp (`Chỉ còn X sản phẩm`) |
| `--danger` | `#D30005` | `#FF6961` | Xác nhận hủy/xóa cuối trong modal và lỗi validation |

Quy chuẩn kỷ luật màu sắc:
- **Cấm hoàn toàn badge viên thuốc nền pastel và chấm tròn phát sáng (`•`)** trên trang sản phẩm, đơn hàng hay QR.
- **Khung ảnh studio trong Dark Mode (Nike Flat Studio-Grey Tiles):** Mọi khung ảnh studio (`.card-media`, `.pdp-stage`, `.rail-thumb`, `.color-tile`, `.cart-thumb`, `.order-thumb`) trong Dark Mode dùng nền `#B6B6BA` và `filter: brightness(0.75) contrast(1.05) saturate(1.08)` để chuyển nền studio `#F5F5F5` về xám trung tính phẳng `#BBBBBB` (tương đương `#ACACAC`–`#BCBCBC` trên Nike Dark), **không viền tối, không lớp phủ vignette mờ rìa**.
- **Bề mặt trình duyệt (`::selection`):** `background-color: var(--ink); color: var(--bg)`.
- **Quy chuẩn vai trò trên Shell:** `.role-buyer` dùng bộ màu chuẩn trên; `.role-seller` và `.role-admin` dự trữ cho Giai đoạn 2.

## Typography

Toàn hệ thống tự host font qua `@fontsource/be-vietnam-pro` và `@fontsource/jetbrains-mono`:

- **Font chính (`--font-sans`):** `Be Vietnam Pro` — dùng cho toàn bộ tiêu đề, tên sản phẩm, mô tả **và toàn bộ giá tiền VND** (`price-lg`, `price-md`) kèm `font-variant-numeric: tabular-nums`.
- **Font kỹ thuật (`--font-mono`):** `JetBrains Mono` — chỉ dùng cho định danh máy bên trong chi tiết kỹ thuật hoặc luồng thanh toán: mã chuyển khoản `DH2026`, mã đơn `#501`, mã SKU trong accordion thông số, đồng hồ đếm ngược `23:58:42`, ô nhập OTP/TOTP 6 số.
- **Quy tắc hiển thị chữ:**
  - Cấm tuyệt đối chuỗi ghép dấu chấm giữa (`A · B · C`) ở tiêu đề, meta thẻ hay hộp mua hàng. Phân tách thông tin bằng khoảng trắng hoặc xuống dòng sạch.
  - Tiêu đề lớn áp dụng `text-wrap: balance`; mô tả giới hạn `max-width: 65ch`.
  - Định dạng tiền tệ: `28.990.000 ₫`.

## Layout

- **Header 3 vùng tinh gọn (`64px`):**
  1. Trái: Wordmark `VENDORA` sắc nét (không bọc khung chữ nhật).
  2. Giữa: Liên kết danh mục trực tiếp (`Tất cả`, `Thiết bị điện tử`, `Thời trang`, `Phụ kiện`).
  3. Phải: Ô tìm kiếm không viền nặng, chuyển đổi `VI / EN`, `Dark / Light`, `Tài khoản`, `Giỏ hàng (N)`.
- **Hero toàn chiều ngang kiểu Nike (Full-Bleed Editorial Banner + Centered Copy Band):** Ảnh chiến dịch tỷ lệ rộng toàn chiều ngang ở phía trên (sáng, giàu chất liệu, giữ nguyên sáng ở cả 2 chế độ, không áp `mix-blend-mode` hay làm tối ảnh), nối tiếp khối tiêu đề H1 căn giữa (`font-weight: 800`), mô tả ngắn, tên gian hàng + giá và đúng 1 nút Pill `.btn-primary` trên nền `--hero-bg` (`#FFFFFF` Light / `#202022` Dark).
- **Danh mục & Bộ lọc thu gọn (`S-02`):**
  - Thanh lọc trái (`240px`) dùng danh sách nút chữ sạch (borderless text-rail buttons, không nút `<input type="radio">` mặc định thô) kèm dấu tích mảnh `14px` cho mục đang chọn trong accordion kẻ mảnh `1px`; khi bấm **"Ẩn bộ lọc"**, lưới sản phẩm mở rộng mượt từ 3 cột lên 4 cột trên desktop (`1280px`).
- **Trang Chi tiết sản phẩm (`S-04`):** Cột trái `58%` gồm dải ảnh thu nhỏ dọc + khung ảnh chính `#F5F5F5`; cột phải `42%` (sticky, không bọc card viền) chứa tên, gian hàng, giá, ma trận biến thể kiểu Nike/Apple, nút Pill chính và accordion thông số kỹ thuật.
- **Cấu trúc phẳng cho Checkout & Đơn hàng:** Không lồng thẻ bo góc trong thẻ bo góc; mọi nhóm đơn theo Shop dùng các hàng phân cách bằng đường kẻ `1px solid var(--border)`.

## Elevation & Depth

Hệ thống retail dựa trên tương phản nền studio (`#F5F5F5` ở Light Mode, xám trung tính phẳng `#BBBBBB` trên nền `#202022` ở Dark Mode), nền trang (`#FFFFFF` / `#202022`), nền phụ (`#F5F5F5` / `#2B2B2E`) và đường kẻ `1px solid var(--border)` thay cho đổ bóng trên thẻ sản phẩm hoặc cột mua hàng. Shadow chỉ dùng cho lớp phủ (`CartDrawer`, `Modal`, `Toast`).

## Shapes

- Khung ảnh sản phẩm trên danh mục (`4:5`): `4px` (`--radius-xs`), kiểu Nike/Farfetch sắc nét.
- Khung ảnh chính PDP, modal, hộp mã QR: `8px`–`12px` (`--radius-md` / `--radius-lg`).
- Ô chọn ảnh màu sắc `68px × 68px`, ô chọn dung lượng/size, nút hủy trên hàng: `6px` (`--radius-sm`).
- Nút CTA chính và phụ (`Thêm vào giỏ hàng`, `Khám phá ngay`, `Tiến hành đặt hàng`): `9999px` (`--radius-full`) đặc trưng Nike/Apple.
- Chấm màu swatch dưới thẻ sản phẩm: `9999px` (`12px × 12px`).

## Components

1. **`ProductCard` (Borderless Retail):** Không viền, không padding bao quanh thẻ. Khối ảnh `4:5` nền `#F5F5F5` phủ đầy chiều rộng cột (hover đổi mượt sang colorway/góc ảnh thứ 2 khi `@media (hover: hover) and (pointer: fine)`). Dưới ảnh gồm: chấm màu biến thể (nếu có), tên sản phẩm, tên Gian hàng riêng dòng, và giá VND đơn sắc `--ink` (kèm giá gốc gạch ngang `--ink-muted` khi có giảm giá, chuẩn Nike/Apple/Farfetch không tô đỏ toàn lưới).
2. **`ColorwayThumbnailPicker` (Chuẩn Nike):** Hiển thị từng tùy chọn `Màu sắc` bằng ô ảnh studio `68px × 68px` (`border-radius: 6px`). Ô đang chọn có viền `1.5px solid var(--ink)`. Nếu màu đó kết hợp size/dung lượng hiện tại bị `stock === 0`, ảnh mờ `0.42` kèm **đường gạch chéo mảnh từ góc trên trái xuống góc dưới phải**.
3. **`SizeStorageMatrixPicker` (Chuẩn Nike × Apple):** Lưới ô chữ nhật đồng kích thước (`min-height: 48px`). Khi giá SKU cao hơn giá gốc thấp nhất, hiển thị thêm chênh lệch giá (`+6.000.000 ₫`) ngay dưới nhãn. Ô hết hàng (`stock === 0`) giữ nguyên kích thước, làm mờ chữ và vẽ **đường gạch chéo mảnh qua ô** — không nhét chữ `(Hết hàng)` làm lệch lưới.
4. **Thông điệp tồn kho tiết chế (Không dot, không ID thô):**
   - `stock > 6`: ẩn hoàn toàn khỏi buy-box để giữ nhịp thở sạch.
   - `1 <= stock <= 6`: hiển thị chữ mảnh màu `--warning` (`Chỉ còn X sản phẩm`).
   - `stock === 0`: hiển thị chữ `--ink-muted` (`Phiên bản này hiện đã hết hàng`).
   - Mã SKU thật (`SKU-101`) đặt lặng lẽ trong accordion `Chi tiết & Thông số` bên dưới nút CTA.
5. **`OrderMilestoneRow` (Chuẩn Nike x Farfetch Đơn sắc):** Mỗi đơn hàng hiển thị tên Gian hàng, mã đơn và trạng thái chữ đơn sắc đồng bộ (không dot phát sáng, không pill pastel, không tô màu "đèn giao thông"): đơn đang chạy/chờ thanh toán (`Chờ thanh toán`, `Chờ lấy hàng`, `Đang giao`) dùng `--ink`; đơn kết thúc dùng `--ink-muted` kèm dấu tích mảnh `13px` cho `Đã giao` và chữ thường cho `Đã trả hàng`; `Đã hủy` dùng đỏ đất trầm (`#A63A36` Light / `#D48A87` Dark). Bên dưới là thanh tiến trình **4 mốc ngang** (*Đặt hàng -> Chờ lấy hàng -> Đang giao -> Đã giao*), ảnh `.order-thumb` đồng bộ xám studio ở Dark Mode và liên kết chữ `Hủy đơn hàng` ở trạng thái chờ thanh toán. Các màu nhấn `--success` / `--warning` chỉ dùng cho phản hồi tức thời (như xác nhận vừa thanh toán QR xong và cảnh báo tồn kho thấp trên PDP).
6. **`<Gate>` & Motion:** Đủ `Loading` (Skeleton), `Error` (nút Thử lại), `Empty` (CTA đặt lại bộ lọc), `403`. Dùng `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` và `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`; cấm `transition: all`.

## Do's and Don'ts

### Thuật ngữ chuẩn
| Ngữ cảnh | Tiếng Việt | Tiếng Anh |
| --- | --- | --- |
| Giỏ hàng | Giỏ hàng | Cart |
| Nhóm gian hàng | Gian hàng | Shop |
| Biến thể màu | Màu sắc | Color |
| Biến thể kích cỡ / dung lượng | Kích cỡ / Dung lượng | Size / Storage |
| Thanh toán gộp | Thanh toán | Checkout |
| Mã chuyển khoản | Mã thanh toán | Payment code |

### Quy tắc bắt buộc
- **Nên:** Dùng ảnh studio nền trung tính đồng bộ, thẻ sản phẩm không viền, gạch chéo mảnh cho SKU hết hàng và timeline 4 bước cho đơn hàng.
- **Không nên:**
  - Dùng chấm tròn xanh/vàng phát sáng hoặc badge viên thuốc pastel.
  - Dùng chuỗi dấu chấm giữa (`A · B · C`) hoặc đưa mã ID database (`SKU #501`) lên vùng tiêu đề/tồn kho của người mua.
  - Đóng khung hộp viền quanh thẻ sản phẩm, bộ lọc trái hay hộp mua hàng PDP.
  - Dùng `JetBrains Mono` cho giá bán lẻ VND hoặc `transition: all`.
