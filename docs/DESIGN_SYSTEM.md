# Design System — Visual Foundations

Source: `ui/design-system/Sistem Visual — DikaFarm.pdf` (v1.0, Desember 2026) unless noted. Status: **V** Verified, **E** Estimated, **U** Unspecified, **C** Conflicting. Tokens are implemented in `resources/css/app.css` (Phase 2). Not yet visually or runtime verified (no build/dev server was run).

## Colors (V)
| Token (proposed) | Name | Hex | Documented use |
|---|---|---|---|
| forest-deep | Forest Deep | #0F3523 | Stats band, closing CTA, footer |
| forest | Forest | #174D32 | Primary button, headings, active icon |
| leaf | Leaf | #4F7440 | Overline, icons, decorative accents |
| light-leaf | Light Leaf | #E8EFE5 | Soft panels, Tersedia/Lunas badge |
| ink | Ink | #20312A | Primary text |
| muted | Muted | #57655C | Secondary text, captions |
| line | Line | #D8E0D7 | Input borders, dividers |
| cream | Cream | #F6F5EF | Alternating section background |
| white | White | #FFFFFF | Page background, cards |
| harvest | Harvest | #D6B35D | Accent button on dark backgrounds |
| harvest-light / harvest-ink | | #F7EDCF / #7A5A12 | Badge Terbatas / DP |
| sky / sky-light | | #2B6491 / #E1ECF5 | Badge Masa Semai, info |
| clay / clay-light | | #A4452F / #F6E1DA | Habis, Belum Dibayar, error |
| whatsapp | WhatsApp | #177E46 | WhatsApp button only |

Status colors are for badges and messages only (V). Modal/sheet scrim (final designs): **Estimated** Forest Deep (#0F3523) at 70% (exact fit to sampled pixels over white and cream); used as `bg-forest-deep/70` in `DialogOverlay`, not a token. Chart colors (green/gold bars): **U** in system, seen in finals. Badge colors (read from the rendered sheet in C-01): Disiapkan = Sky Light/Sky, Selesai = Cream with Line border/Muted; all badges have a leading dot. Badge height: 24 px filled, 26 px neutral (bordered).

## Typography (V)
Font: **Plus Jakarta Sans**, single family; minimum size 12 px.
| Style | Size/Line | Weight | Tracking |
|---|---|---|---|
| Display Desktop (≥1024) | 56/64 | ExtraBold | −2% |
| Display (mobile) | 36/44 | ExtraBold | −2% |
| H1 | 28/36 | Bold | −1% |
| H2 | 22/30 | Bold | – |
| H3 | 18/26 | SemiBold | – |
| Body Besar | 16/26 | Regular | – |
| Body | 14/22 | Regular | – |
| Label | 14/20 | SemiBold | – |
| Caption | 12/18 | Regular | – |
| Badge | 12/16 | SemiBold | – |
| Overline | 12/16 | Bold, UPPERCASE | +1.2 |
**Public mobile headings (Phase 7A, measured on the mobile finals at 2× zoom against the desktop finals):** hero title ≈ 24 px, page titles ≈ 20 px, section headings ≈ 16 px, none of which matches Display (mobile) 36 / H1 28 / H2 22. Tokens `text-hero-mobile` (24/32 ExtraBold), `text-title-mobile` (20/28 Bold), `text-section-mobile` (16/24 Bold) were added to `app.css` (and to the `cn()` merge list) and are used below `lg` only; the desktop styles are unchanged. Line-heights are Estimated.

H2–Label tracking: **U** (assume none). Instrument Sans was replaced in Phase 2.

## Spacing, radius, shadow
- Spacing scale (V): 4, 8, 12, 16, 24, 32, 48, 64. Mobile screen margin 16, card padding 16, card gap 24, section gap 48 (mobile) – 64 (desktop). Touch target ≥44, buttons 48.
- Radius (V): 8 thumbnail/small · 12 button, input · 16 card · 24 hero/banner · full badge/chip. (Dropdown panels, modals, popovers: **E** 12–16.)
- Shadow (V): Card `0 4 16 · 10%`; Floating `0 8 24 · 20%`. Shadow color **U** (assume black/Ink).

## Grid & responsive (V)
| Range | Columns | Margin | Gutter |
|---|---|---|---|
| Mobile 360–767 | 4 | 16 | 12 |
| Tablet 768–1023 | 8 | 32 | 16 |
| Desktop ≥1024 | 12, container max 1200 | – | 24 |
Admin desktop: sidebar 248 (measured; the grid note says 260 — see Containers) + content. Admin mobile: bottom navigation (V). Admin tablet behavior: **U**.

## Icons (V)
24 px line icons, 1.75 px stroke, rounded caps/joins, Ink (White on dark buttons). Always paired with text in buttons/menus except floating WhatsApp. Set (31): WhatsApp, Instagram, Lokasi, Jam, Cari, Filter, Menu, Tutup, Panah Kanan, Kembali, Chevron Bawah, Bibit, Kirim, Ambil di Lokasi, Kalender, Bintang, Galeri, Artikel, Dashboard, Buku Kas, Laporan, Tambah, Ubah, Hapus, Unduh, Centang, Info, Pengaturan, Keluar, Buah, Pohon. Chevron Atas (dropdowns) and Panah Kiri/Kalender nav: used but not in the set (E). Logo: round green/orange "DIKAFARM" badge, available only as the 1024 px image embedded in the design PDFs (extracted unchanged to `resources/images/dikafarm-logo.jpg` in C-04; no standalone master file: **U**). Mark sizes 36 px (header) and 40 px (footer, admin sidebar): **V**.

## Voice
Plain Indonesian; badges always carry text, never color alone (V).

## Implemented tokens (Phase 2) — `resources/css/app.css`
Single stylesheet, Tailwind v4 `@theme`; no JS config. Naming: colors `--color-<source name>` (palette, kebab-case from the PDF names) plus a small semantic layer; type `--text-<style>`; radii `--radius-<role>`; shadows `--shadow-<role>`; containers `--container-<role>`.

| Group | Tokens → utilities | Status |
|---|---|---|
| Palette | `forest-deep forest leaf light-leaf ink muted line cream harvest harvest-light harvest-ink sky sky-light clay clay-light whatsapp` → `bg-forest`, `text-ink`, `border-line`… (`white` is Tailwind's) | **V** hex |
| Semantic roles | `primary`(forest) `surface`(#fff) `surface-alt`(cream) `surface-soft`(light-leaf) `content`(ink) `content-muted`(muted) `error`/`error-soft`(clay) `info`/`info-soft`(sky) | **V** mapping from documented usage; badge/status role colors beyond these not tokenized (**U**) |
| Font | `--font-sans` = Plus Jakarta Sans + system fallback; weights via Tailwind defaults 400/600/700/800 | **V** (500 not used) |
| Type scale | `text-display-desktop text-display text-h1 text-h2 text-h3 text-body-lg text-body text-label text-caption text-badge text-overline` (size, line-height, weight, tracking in one utility) | **V** sizes/line-heights/weights; tracking −2%/−1% **V**; overline tracking **provisional** (`+1,2` unit unspecified → 0.1em ≈ 1.2px); tracking for H2–Label **U** (none set); `uppercase` for overline must be added by the component |
| Spacing | Tailwind default 4 px unit; scale 4/8/12/16/24/32/48/64 = `1/2/3/4/6/8/12/16`; no custom tokens | **V** |
| Radius | `rounded-thumb`(8) `rounded-control`(12) `rounded-card`(16) `rounded-hero`(24); `rounded-full` | **V**; panel/modal radii **E**, not tokenized |
| Shadow | `shadow-card` (0 4 16 · 10%), `shadow-floating` (0 8 24 · 20%) | offsets/blur/alpha **V**; color **provisional** black; spread 0 assumed |
| Breakpoints | Tailwind defaults kept: `md` 768 (tablet), `lg` 1024 (desktop) | **V** — defaults equal the documented thresholds |
| Containers | `max-w-page` 1200, `w-sidebar` 248 | page **V**; sidebar **Conflicting**: `Sistem Visual` text says 260, `Komponen Admin.pdf` and all desktop finals measure 248 → 248 used since C-06 (token changed from 16.25rem to 15.5rem) |
| Grid | `--grid-columns/--grid-margin/--grid-gutter` on `:root` (4/16/12 → 8/32/16 → 12/–/24); utilities `layout-container`, `layout-grid` | columns/margin/gutter **V**; desktop page margin **U** (provisional 32, inherited from tablet); since C-05 `layout-container` gives a 1200 px *content* width (max-width = 1200 + 2 × margin), matching the references' logo position |
| Base | `body` background `surface`, color `content` | **V** (white page background, Ink text) |

Not tokenized (kept unresolved): focus ring (**E**, Forest 2 px from open dropdown), hover/pressed colors (**U**), disabled styling (**U**), modal scrim (**U**), chart colors (**U**), dark mode (**U**; no dark tokens), badge tone names stay component-level (`leaf/harvest/sky/clay/neutral`), not tokens, logo asset (**U**), transition/animation (**U**).

## Icon stroke
`.lucide { stroke-width: 1.75 }` in the base layer enforces the documented stroke for Lucide icons (added in C-01).

## Font loading
Plus Jakarta Sans is loaded by `laravel-vite-plugin`'s `fonts` option (Bunny Fonts provider, injected by `@fonts` in `resources/views/app.blade.php`), weights 400/500/600/700/800 (Regular, Medium, SemiBold, Bold, ExtraBold; Medium added after C-01 and used only for the unselected Chip, Estimated). Limitation: depends on an external provider (fonts.bunny.net) unless the plugin self-hosts at build — not verified; the system fallback stack renders if loading fails. Bunny's Plus Jakarta Sans availability/weights were not runtime-verified.

## Phase 8 addendum (admin mobile)
No token was added or changed. Responsive conventions used: mobile = below `lg` (1024), `AdminCard` padding 16 → 24, page side padding 16 → 40, mobile headings use the existing `text-section-mobile` (module/task titles, 16 px bold) and `text-title-mobile` (Ringkasan greeting). Estimated, read from the mobile finals: compact Rupiah formatting rule (`formatRupiahCompact`), chart plot height 150 px on mobile, bar widths 8/14 px by group count, 44 px touch targets for header actions and chips.

## Phase 8.1 addendum
Rules added to `AGENTS.md`: visual completeness, component consistency, date selection through the DikaFarm Calendar/DatePicker/DateRangePopover only, shared corrections instead of page workarounds. No token changed. Estimated (no reference): `--calendar-cell` shrinking below 360 px so the 320 px calendar fits a 288 px popover; compact date format "1 Sep 2026" taken from Popover · Rentang Kustom.
