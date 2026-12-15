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

Vendora is a multi-vendor e-commerce marketplace spanning consumer tech and everyday apparel, transacting in VND with bilingual Vietnamese and English (`vi` / `en`) support.

Version `v2.2.0` synthesizes practical retail design patterns from four flagship brands with a **Nike-calibrated warm graphite Dark Mode (`#202022`)**, a full-bleed stacked editorial hero, and flat studio-grey product frames:
- **Nike (Storefront, Dark Mode & PDP):** Borderless product cards on `#FFFFFF` (Light) / `#202022` (Dark) paired with flat studio frames (`#F5F5F5` / `#BBBBBB` with no dark border or vignette), a full-bleed campaign hero above a centered bold headline and high-contrast monochrome pill CTA, a collapsible accordion filter rail ("Hide Filters") built from clean text-rail buttons instead of native radios, real thumbnail colorway pickers, and thin diagonal strike-through lines for out-of-stock options.
- **Farfetch (Multi-Vendor Commerce):** Neutral shop attribution on catalog cards and product detail pages, shop-grouped carts, and a 4-step horizontal order milestone bar.
- **Apple Store (Hardware Configurator & Links):** Inline price deltas directly inside storage/configuration tiles (`+6.000.000 ₫`), `--link` (`#0066CC` / `#66B2FF`) for text links and keyboard focus rings, and technical specifications tucked into a clean accordion.
- **Uniqlo (Fast Color Scanning):** Compact variant color dots directly beneath catalog thumbnails and crisp product imagery on uniform studio-grey surfaces.

## Colors

An intentionally minimal palette keeps real product photography at the center of attention:

| Token (`src/styles/tokens.css`) | Light | Dark (`.dark` / `data-theme="dark"`) | Semantic Role |
| --- | --- | --- | --- |
| `--bg` | `#FFFFFF` | `#202022` | Primary page canvas (Nike warm graphite in Dark Mode) and flat order lists |
| `--surface` | `#F5F5F5` | `#2B2B2E` | Secondary surfaces, control bars, input fields |
| `--surface-elevated` | `#FFFFFF` | `#323236` | Drawers, modals, popovers |
| `--ink` | `#111111` | `#FFFFFF` | Primary text, headings, `1.5px` active selection borders |
| `--ink-muted` | `#707072` | `#B8B8BE` | Shop names, brands, strikethrough original prices, secondary labels |
| `--border` | `#E5E5E5` | `rgba(255, 255, 255, 0.14)` (`#3D3D42`) | Hairline `1px` dividers, selector and input borders |
| `--border-strong` | `#CCCCCC` | `rgba(255, 255, 255, 0.28)` (`#5C5C62`) | Hover state for selector tiles and emphasis dividers |
| `--primary` | `#111111` | `#FFFFFF` | Primary pill CTA fill (`Add to Cart`, `Checkout`) |
| `--primary-hover` | `#2E2E30` | `#E2E2E5` | Primary pill CTA hover state |
| `--on-primary` | `#FFFFFF` | `#111111` | Text on primary pill CTA |
| `--link` | `#0066CC` | `#66B2FF` | Apple-style text links and keyboard focus rings |
| `--sale` | `#D30005` | `#FF6961` | Reserved strictly for labeled flash-sale campaigns; standard retail prices stay monochrome `--ink` with strikethrough `--ink-muted` compare-at price |
| `--success` | `#007D48` | `#4CD964` | Payment confirmation and delivered status accents |
| `--warning` | `#B45309` | `#FBBF24` | Low-stock warning copy (`Only X left`) |
| `--danger` | `#D30005` | `#FF6961` | Final destructive confirmation in modals and validation errors |

Color discipline rules:
- **No pastel pill badges or glowing status dots (`•`)** on product pages, order rows, or QR screens.
- **Dark Mode studio image frames (Nike Flat Studio-Grey Tiles):** All studio media containers (`.card-media`, `.pdp-stage`, `.rail-thumb`, `.color-tile`, `.cart-thumb`, `.order-thumb`) in Dark Mode use `#B6B6BA` backgrounds with `filter: brightness(0.75) contrast(1.05) saturate(1.08)` to shift `#F5F5F5` studio backdrops to flat neutral `#BBBBBB` (matching `#ACACAC`–`#BCBCBC` on Nike Dark), with **no dark borders and no edge vignette overlays**.
- **Text selection (`::selection`):** `background-color: var(--ink); color: var(--bg)`.
- **Role shell scoping:** Storefront (`.role-buyer`) and operational portals (`.role-seller` and `.role-admin` in `PortalShell`) share the same neutral token system for consistent cross-workspace visual density.

## Typography

All fonts are self-hosted via `@fontsource/be-vietnam-pro` and `@fontsource/jetbrains-mono`:

- **Primary font (`--font-sans`):** `Be Vietnam Pro` — used for all headings, product names, descriptions, **and all VND retail prices** (`price-lg`, `price-md`) with `font-variant-numeric: tabular-nums`.
- **Technical font (`--font-mono`):** `JetBrains Mono` — restricted to machine identifiers inside technical details or payment flows: transfer codes (`DH2026`), order IDs (`#501`), SKU codes inside specification accordions, countdown timers (`23:58:42`), and 6-digit OTP/TOTP inputs.
- **Text presentation rules:**
  - Never concatenate metadata with middle-dot chains (`A · B · C`) in titles, card meta, or buy-boxes; separate fields with whitespace or clean line breaks.
  - Apply `text-wrap: balance` to display headings and cap prose width at `max-width: 65ch`.
  - Currency format: `28.990.000 ₫`.

## Layout

- **3-zone streamlined header (`64px`):**
  1. Left: crisp `VENDORA` wordmark (unboxed).
  2. Center: direct category links (`All`, `Electronics`, `Fashion`, `Accessories`).
  3. Right: borderless search trigger, `VI / EN` switcher, `Dark / Light` toggle, `Account`, `Cart (N)`.
- **Nike-style full-bleed editorial hero (Full-Bleed Banner + Centered Copy Band):** Wide full-bleed campaign imagery on top (bright, textured, preserved at full brightness in both themes without `mix-blend-mode` darkening), followed by a centered bold `H1` (`font-weight: 800`), concise subtitle, shop attribution + price, and exactly one `.btn-primary` pill CTA on `--hero-bg` (`#FFFFFF` Light / `#202022` Dark).
- **Catalog & collapsible filter rail (`S-02`):**
  - Left filter rail (`240px`) uses borderless text-rail buttons (no raw `<input type="radio">` controls) with a thin `14px` checkmark for active selections inside `1px`-bordered accordions; clicking **"Hide Filters"** smoothly expands the desktop grid (`1280px`) from 3 columns to 4 columns.
- **Product detail page (`S-04`):** `58%` left column with a vertical thumbnail strip and `#F5F5F5` main stage; `42%` right sticky buy-box (no outer card border) containing title, shop name, price, Nike/Apple variant matrix, primary pill CTA, and specification accordion.
- **Flat hierarchy for Checkout & Orders:** Never nest rounded cards inside rounded cards; separate shop-grouped order rows with `1px solid var(--border)` rules.

## Elevation & Depth

Visual hierarchy relies on studio backdrop contrast (`#F5F5F5` in Light Mode, flat `#BBBBBB` against `#202022` in Dark Mode), canvas/surface stepping (`#FFFFFF` / `#202022` vs `#F5F5F5` / `#2B2B2E`), and `1px solid var(--border)` hairlines instead of drop shadows on product cards or buy-boxes. Drop shadows are reserved for overlay layers (`CartDrawer`, `Modal`, `Toast`).

## Shapes

- Catalog product media (`4:5`): `4px` (`--radius-xs`), crisp Nike/Farfetch silhouette.
- Main PDP stage, modals, QR containers: `8px`–`12px` (`--radius-md` / `--radius-lg`).
- Colorway thumbnail tiles (`68px × 68px`), size/storage tiles, inline cancel actions: `6px` (`--radius-sm`).
- Primary and secondary CTAs (`Add to Cart`, `Explore Now`, `Place Order`): `9999px` (`--radius-full`).
- Catalog colorway swatch dots: `9999px` (`12px × 12px`).

## Components

1. **`ProductCard` (Borderless Retail):** Zero outer border or padding. Full-bleed `4:5` `#F5F5F5` image frame (cross-fading to the second angle/colorway on hover under `@media (hover: hover) and (pointer: fine)`). Below the media: variant color dots (when available), product name, shop name on its own line, and monochrome `--ink` VND price (with strikethrough `--ink-muted` compare-at price when discounted, avoiding noisy red across the grid).
2. **`ColorwayThumbnailPicker` (Nike Pattern):** Displays each `Color` option as a `68px × 68px` studio thumbnail tile (`border-radius: 6px`). Active selection uses `1.5px solid var(--ink)`. When the color + selected size/storage has `stock === 0`, the thumbnail dims to `0.42` opacity with a **thin diagonal slash from top-left to bottom-right**.
3. **`SizeStorageMatrixPicker` (Nike × Apple Pattern):** Uniform rectangular grid (`min-height: 48px`). When a SKU costs more than the lowest variant price, displays the inline price delta (`+6.000.000 ₫`) directly beneath the label. Out-of-stock tiles (`stock === 0`) preserve exact grid geometry with muted text and a **diagonal slash across the tile** rather than injecting `(Out of stock)` copy that breaks alignment.
4. **Restrained inventory messaging (no dots, no raw IDs):**
   - `stock > 6`: omitted from the buy-box to keep visual breathing room.
   - `1 <= stock <= 6`: subtle `--warning` label (`Only X left`).
   - `stock === 0`: muted `--ink-muted` copy (`This variant is currently out of stock`).
   - Raw SKU identifiers (`SKU-101`) live quietly inside the `Details & Specifications` accordion below the CTA.
5. **`OrderMilestoneRow` (Monochrome Nike × Farfetch Pattern):** Each order row shows shop name, order code, and synchronized monochrome text status (no glowing dots, pastel pills, or traffic-light badges): active/pending orders (`Pending Payment`, `Pending Pickup`, `In Delivery`) use `--ink`; completed states use `--ink-muted` with a thin `13px` checkmark for `Delivered` and plain text for `Returned`; `Cancelled` uses muted terracotta (`#A63A36` Light / `#D48A87` Dark). Underneath sits a **4-step horizontal progress bar** (*Placed -> Pending Pickup -> In Delivery -> Delivered*), a dark-mode-calibrated `.order-thumb`, and a text `Cancel Order` link while awaiting payment. Accent colors (`--success` / `--warning`) are reserved for immediate feedback (QR payment confirmation and PDP low-stock alerts).
6. **`<Gate>` & Motion:** Explicit `Loading` (skeleton), `Error` (retry CTA), `Empty` (reset filters CTA), and `403` states. Use `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` and `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`; never use `transition: all`.

## Do's and Don'ts

### Standard Bilingual Terminology (`vi` / `en`)
| Context | Vietnamese (`vi`) | English (`en`) |
| --- | --- | --- |
| Shopping cart | Giỏ hàng | Cart |
| Vendor group | Gian hàng | Shop |
| Color variant | Màu sắc | Color |
| Size / storage variant | Kích cỡ / Dung lượng | Size / Storage |
| Combined checkout | Thanh toán | Checkout |
| Bank transfer code | Mã thanh toán | Payment code |

### Required Guidelines
- **Do:** Use uniform neutral studio photography, borderless product cards, thin diagonal slashes for out-of-stock SKUs, and a 4-step horizontal order milestone bar.
- **Don't:**
  - Use glowing green/yellow status dots or pastel pill badges.
  - Chain metadata with middle dots (`A · B · C`) or expose raw database IDs (`SKU #501`) in customer-facing titles or stock banners.
  - Wrap product cards, the left filter rail, or the PDP buy-box in outer bordered boxes.
  - Render VND retail prices in `JetBrains Mono` or animate with `transition: all`.
