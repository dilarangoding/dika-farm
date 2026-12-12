# Page Inventory

Paths relative to `ui/final-desain/`. Desktop = 1440 px wide; mobile = 360 px wide. Only visual inventory: routes, data, and business behavior are **not** defined. Pages are sliced only on explicit request (Phases 5–8).

## Public

| Page                     | Desktop                                                                                   | Mobile                                                                | Notes                                                                                                |
| ------------------------ | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Beranda                  | `public/desktop/Beranda · Desktop.png`                                                    | `public/mobile/Beranda.png`                                           | Hero, category/stats/process sections, CTA band                                                      |
| Katalog                  | `Katalog · Desktop.png`                                                                   | `Katalog.png`                                                         | Search, category chips, filter "Urutkan", product grid, "Butuh rekomendasi?" callout                 |
| Detail Produk            | `Detail Produk · Desktop.png`                                                             | `Detail Produk.png`                                                   | Gallery, price, availability, spec table, description, related products                              |
| Formulir Pemesanan       | `Formulir Pemesanan · Ambil di Lokasi · Desktop.png`, `… · Kirim ke Alamat · Desktop.png` | `Formulir Pemesanan · Ambil di Lokasi.png`, `… · Kirim ke Alamat.png` | One page, two states driven by RadioCard (Cara Terima); uses Dropdown Jenis Bibit, Stepper, Calendar |
| Profil & Alur Pembibitan | `Profil & Alur Pembibitan · Desktop.png`                                                  | `Profil & Alur Pembibitan.png`                                        | Stats, numbered process steps                                                                        |
| Galeri & Testimoni       | `Galeri & Testimoni · Desktop.png`                                                        | `Galeri & Testimoni.png`                                              | Filter chips, photo grid, testimonials                                                               |
| Daftar Artikel           | `Daftar Artikel · Desktop.png`                                                            | `Daftar Artikel.png`                                                  | Search, chips, ArticleCards                                                                          |
| Baca Artikel             | `Baca Artikel · Desktop.png`                                                              | `Baca Artikel.png`                                                    | Article body, callout, product CTA                                                                   |
| Lokasi & Kontak          | `Lokasi & Kontak · Desktop.png`                                                           | `Lokasi & Kontak.png`                                                 | Map placeholder, contacts, pickup/delivery info                                                      |
| Menu overlay             | – (desktop uses inline nav)                                                               | `Overlay · Menu Mobile.png` (300×852)                                 | Component state, not a page                                                                          |

## Admin

| Page                        | Desktop                                                                                               | Mobile                                                  | Notes                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------- |
| Dashboard / Ringkasan       | `admin/desktop/Admin · Dashboard.png`                                                                 | `admin/mobile/Admin Mobile · Ringkasan.png`             | Stat cards, recent, charts/lists         |
| Catat Penjualan             | `Admin · Buku Kas · Catat Penjualan Baru.png`                                                         | `Admin Mobile · Catat Penjualan.png`                    | Multi-section form                       |
| Riwayat Transaksi           | `Admin · Buku Kas · Riwayat Transaksi.png`                                                            | `Admin Mobile · Riwayat Transaksi.png`                  | Table (desktop) / card list (mobile)     |
| Tandai Lunas                | `… · Tandai Lunas (modal).png`                                                                        | `… · Tandai Lunas (sheet).png`                          | Overlay on Riwayat: modal ↔ bottom sheet |
| Pengeluaran                 | `… · Pengeluaran Operasional.png`                                                                     | `Admin Mobile · Pengeluaran.png`                        |                                          |
| Laporan Keuangan · Harian   | `… · Laporan Keuangan · Harian.png`                                                                   | `… · Harian.png`                                        | Segmen Periode Laporan                   |
| Laporan Keuangan · Mingguan | **missing** (`admin/desktop/Utama.png`, 1192×1496, appears to be a report view; unconfirmed)          | `… · Mingguan.png`                                      | See conflicts                            |
| Laporan Keuangan · Bulanan  | `… · Bulanan.png`                                                                                     | `… · Bulanan.png`                                       | Month Dropdown                           |
| Laporan Keuangan · Tahunan  | `… · Tahunan.png`                                                                                     | `… · Tahunan.png`                                       |                                          |
| Laporan Keuangan · Kustom   | `… · Kustom.png`                                                                                      | `… · Kustom.png`                                        | Range popover                            |
| Katalog Bibit · Daftar      | `Admin · Katalog Bibit · Daftar.png`                                                                  | `Admin Mobile · Katalog Bibit.png`                      | List with Switch toggles + status badges |
| Konfirmasi Hapus            | `… · Konfirmasi Hapus (modal).png`                                                                    | `Admin Mobile · Katalog · Konfirmasi Hapus (sheet).png` | Overlay on Katalog                       |
| Ubah Bibit                  | `… · Ubah Bibit.png`                                                                                  | `Admin Mobile · Ubah Bibit.png`                         | Edit form with photo panel, switches     |
| Artikel (list)              | `Admin · Konten · Artikel.png`                                                                        | `Admin Mobile · Artikel.png`                            |                                          |
| Tulis Artikel               | `Admin · Konten · Tulis Artikel.png`                                                                  | `Admin Mobile · Tulis Artikel.png`                      | Rich-text editor                         |
| Galeri & Testimoni          | `Admin · Konten · Galeri & Testimoni.png`                                                             | `Admin Mobile · Galeri & Testimoni.png`                 |                                          |
| Pengaturan Kontak           | `Admin · Konten · Pengaturan Kontak.png`                                                              | `Admin Mobile · Pengaturan Kontak.png`                  | Switches per WhatsApp contact            |
| Login                       | **missing form**; `admin/desktop/Panel Foto.png` (640×900) looks like the photo panel of a login page | `Admin Mobile · Login.png`                              | See conflicts                            |

## Shared layout patterns

Public: SiteHeader + SiteFooter + FloatingWhatsApp on every page; page header with breadcrumb/overline; alternating White/Cream sections; Forest Deep CTA band.
Admin: sidebar 260 + content (desktop), top bar + AdminBottomNav (mobile); page header with title + primary action; tab/segment rows; cards.

## Phase 5B — Beranda desktop (implemented, awaiting manual verification)

Source `pages/public/home.tsx`, route `home` (`/`), reference `Beranda · Desktop.png` (1440 × 3117; header 0–81, hero 81–801, footer 2803–3117). Sections in order (y in the final; **V** = measured from the PNG, **E** = estimated):

| #                                                                         | Section           | Background                                                 | Layout                                                                                                                                                                                                                                                               | Notes                                   |
| ------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| –                                                                         | Hero              | photo + scrim (V: 720 px high)                             | content bottom-aligned in the 1200 container; H1 display-desktop (white + Harvest line), body-lg text max ≈ 544 px (E), buttons "Lihat Katalog" (accent) + "Tanya via WhatsApp" (outline white), white/20 divider, 3 highlights (Sprout/Check/Truck, 216 px pitch V) | scrim strength E; bottom padding 56 (E) |
| 01                                                                        | Kategori bibit    | white, top padding 40 (V)                                  | 4 columns, 12 px gap (V: 291 px cards), tile band 88 px + 48 px white icon circle, tints Light Leaf/Harvest Light/Cream/Sky Light                                                                                                                                    | 155 px cards (V)                        |
| 02                                                                        | Produk unggulan   | white, 48 px above (V), 40 below (V)                       | header row with "Lihat semua" outline button; 4 ProductCards (4 columns, 12 gap)                                                                                                                                                                                     |                                         |
| 03                                                                        | Alur pembibitan   | Cream, 40 top (V), 56 bottom (E)                           | 3 equal columns with Line top border, StepItem (16 px circle gap V)                                                                                                                                                                                                  |                                         |
| 04                                                                        | Panduan perawatan | white, 40 top                                              | 2 ArticleCards (594 px wide, 300 high V)                                                                                                                                                                                                                             |                                         |
| 05                                                                        | Kata pembeli      | white, 48 above (V)                                        | 2 TestimonialCards (170 px high V; component gives ≈ 158, E)                                                                                                                                                                                                         |                                         |
| –                                                                         | CTA band          | Forest Deep, radius 24, padding 24 (V), 40 above/below (V) | h2, text, "Isi Formulir Pemesanan" (accent) + "Chat WhatsApp" (green)                                                                                                                                                                                                |                                         |
| Section headers: SectionMarker, 8 px gap, h2 22 px, 20 px to content (V). |

- **Temporary presentation data:** all text, prices, product/category names, articles, testimonials and highlight claims are copied from the final into `home-content.ts` as design-reference samples, **not confirmed business data** (including prices, "sejak 2007", "se-Pulau Jawa", "Pak Sutaryo atau Wisnu Handika").
- **Assets:** `resources/images/hero.jpg` (735 × 490, supplied) is used for the hero and all product/article slots, like the single photo in the final; hero is upscaled ≈ 2× (soft). Distinct product/article photos still missing; replace by passing files from `resources/images/` (`HomeHero imageSrc`, `homePhotoPlaceholder` consumers).
- **Unavailable destinations:** Lihat Katalog, Lihat semua, 4 category tiles (→ Katalog; category filtering is not defined), Isi Formulir Pemesanan, 4 product cards (→ Detail Produk), 2 article cards (→ Baca Artikel).
- **Accepted/known deviations:** availability badges all "Tersedia" in Leaf (final shows Leaf/Harvest/Sky variants of the same label, see COMPONENTS C-04); stars use the accepted Lucide Star; disabled actions are dimmed; WhatsApp controls and footer content absent (see ARCHITECTURE § Phase 5B); photographs absent.

## Phase 5C — Katalog Bibit desktop (implemented, awaiting manual verification)

Source `pages/public/catalog.tsx`, route `catalog` (`/katalog-bibit`), reference `Katalog · Desktop.png` (1440 × 1234; header 0–81, footer ≈ 919–1234). Sections in order (V = measured, E = estimated):

| Section                | Background                           | Content                                                                                                                                                                                                                                                                               |
| ---------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intro band (81–345, V) | Cream                                | breadcrumb "Beranda / Katalog Bibit" (caption); h1 "Katalog Bibit" (28 px, Forest); supporting line; search field 560 × 48 (V) with Search icon and placeholder "Cari nama bibit, mis. aren"; chips Semua (selected), Perkebunan, Buah, Kayu, Lainnya; padding 24 top / 20 bottom (V) |
| Results                | white                                | "6 bibit ditemukan" (caption) left, "Status: Semua" pill (156 × 36, V) right; 20 px below the band, 16 px to the grid (V); 6 columns × 190 px, 12 px gaps (V), card 269 px high (V, ProductCard 270)                                                                                  |
| Callout                | white, 32 px above (E), 40 below (V) | Sky Light panel 1200 × 159 (V): "Butuh ratusan bibit?", text, "Tanya harga partai besar" (WhatsApp button)                                                                                                                                                                            |
| Floating WhatsApp      | –                                    | present in the final (absent here until a contact is configured)                                                                                                                                                                                                                      |

- **Temporary data:** 6 sample products in `sample-products.ts` (Kopi Arabika, Aren, Mahoni, Dukuh, Mangklid, Sengon), all "Tersedia". The final draws the same label in Leaf/Harvest/Sky/Clay; the design-system mapping (label → tone) is kept (documented conflict, COMPONENTS C-04).
- **Missing assets:** 6 product photographs (one shared photo in the final); `resources/images/hero.jpg` is used for all six.
- **Unavailable destinations:** product detail (cards are plain blocks).
- **Deviations:** photographs; badge tones; WhatsApp button and floating button absent without a configured contact; "Status" option list, empty-state message and category/status behavior are provisional; the callout is a local panel, not `Callout`.

## Phase 5D — Detail Produk desktop (implemented, awaiting manual verification)

Source `pages/public/product-detail.tsx`, route `product` (`/katalog-bibit/{slug}`), reference `Detail Produk · Desktop.png`. Sections: breadcrumb + gallery (left) / category, name, badge, price, "Pesan Sekarang", WhatsApp "Hubungi via WhatsApp untuk Harga Partai Besar", care-guide card, two fulfilment lines (right); Cream band "Spesifikasi" + "Deskripsi"; "Bibit lain yang mungkin cocok" (2 cards); footer; floating WhatsApp present in the final. Temporary data and deviations: `ARCHITECTURE.md` § Phase 5D. Missing: gallery photos 2–4, product photos, partner-supplied specifications and descriptions, article page for the care guide.

## Phase 5E — Formulir Pemesanan desktop (implemented, awaiting manual verification)

Source `pages/public/order.tsx`, route `order` (`/pemesanan`), references: both `Formulir Pemesanan · … · Desktop.png`. Order: cream intro band (breadcrumb "Katalog / {product} / Pesan", h1, text); Nama Pembeli; Jenis Bibit; Jumlah Bibit with estimate; Metode Penerimaan cards; pickup or delivery panel; Catatan Tambahan; Kirim pesan ke (recipients); "Kirim Pesanan via WhatsApp" with footnote. No floating WhatsApp on this page (both finals). Flow: Homepage → Katalog → Detail → Formulir; Homepage CTA → Formulir. Details, open rules and deviations: `ARCHITECTURE.md` § Phase 5E.

## Public Desktop Batch 2

- **Tentang Kami (5F)** — `pages/public/about.tsx`, route `about` (`/tentang-kami`), reference `Profil & Alur Pembibitan · Desktop.png`; sections: intro band with photo, highlights, "Alur pembibitan", service-hours panel. Missing: process photographs (labelled placeholders kept), owner-confirmed copy and figures, service hours (config).
- **Galeri & Testimoni (5G)** — `pages/public/gallery.tsx`, route `gallery` (`/galeri`), reference `Galeri & Testimoni · Desktop.png`; sections: intro with chips, photo grid, testimonials band. Missing: gallery photographs (4 of 6 tiles are empty as in the final), real testimonials, confirmed tile categories.
- **Lokasi & Kontak (5J)** — `pages/public/contact.tsx`, route `contact` (`/kontak`), reference `Lokasi & Kontak · Desktop.png`; sections: intro, map placeholder + location card, contact cards, fulfilment cards. Missing production content: WhatsApp numbers, Instagram handle/URL, address, hours, directions URL, map (all from `publicSite`, currently empty).

- **Daftar Artikel (5H)** — `pages/public/articles.tsx`, route `articles` (`/artikel`), reference `Daftar Artikel · Desktop.png`: intro with search and chips, four-card grid. **Baca Artikel (5I)** — `pages/public/article-detail.tsx`, route `article` (`/artikel/{slug}`), reference `Baca Artikel · Desktop.png`: reading column and product CTA band. Missing: published article content (only the first article has a body), article photography (one photo reused), dates/authors/reading times for the other three, a related-articles block (not in the final).

## Phase 6 — Public Mobile (implemented by static review, awaiting manual verification)

All nine public pages (ten finals; the order form's two states share one implementation) have responsive mobile layouts in the same components, reference files in `final-desain/public/mobile/`. Details, conflicts and provisional tablet behavior: `ARCHITECTURE.md` § Phase 6. Missing assets and production content are unchanged (photography, specs, article bodies, testimonials, contact/location data).

## Phase 7A — Admin desktop (implemented by static review, awaiting manual verification)

Implemented: Dashboard (`/admin`), Catat Penjualan (`/admin/penjualan/baru`), Riwayat Transaksi (`/admin/transaksi`), Tandai Lunas overlay (from the Dashboard rows). Not in this batch: Pengeluaran Operasional, Laporan Keuangan (4 variants), Katalog Bibit (Daftar, Ubah, Konfirmasi Hapus), Konten (Artikel, Tulis Artikel, Galeri & Testimoni, Pengaturan Kontak). Phase 7B adds Pengeluaran Operasional (`/admin/pengeluaran`) and Laporan Keuangan (`/admin/laporan-keuangan`; Harian, Bulanan, Tahunan, Kustom — **Mingguan still has no approved final**). **No design exists for a transaction detail**; `Panel Foto.png` and `Utama.png` remain unconfirmed. Details: `ARCHITECTURE.md` § Phase 7A.

## Phase 7C — Admin desktop complete (implemented by static review, awaiting manual verification)

All 18 admin desktop references are addressed except `Panel Foto.png` (login visual, no login design): see the reconciliation table in `ARCHITECTURE.md` § "Admin desktop reconciliation". `Utama.png` is the Mingguan report (identified by content; file name unconfirmed with the owner). The "missing Laporan Mingguan" and "ambiguous Utama.png" entries below are therefore resolved on that basis. Still missing/undrawn: Detail Transaksi, create/edit forms for several record types, desktop login, "Akun" destination.

## Phase 8 — Admin mobile (implemented by static review, awaiting manual verification)

All 18 admin mobile finals are addressed in the existing pages (`ARCHITECTURE.md` § Phase 8 holds the per-reference table). New route: `/admin/masuk` (login presentation, local only, submits nothing). Resolved from mobile references: the Laporan Mingguan figures (corroborating `Utama.png`), the pickup state of Catat penjualan (mobile only). Still undrawn: Detail Transaksi, create forms, article edit, the Akun destination, a desktop login, a mobile expense form (provisional sheet used).

## Phase 5C.1 update

Phase 5C accepted by the user. Inline WhatsApp buttons (header, mobile menu, Homepage hero/CTA, catalog callout) now stay visible as disabled buttons without a configured contact; they no longer count as deviations "absent". Only the floating button still hides. See `COMPONENTS.md` § Phase 5C.1.

## Phase 5A shell findings (desktop finals, 1440 px)

- Header (81 px, Logo + tagline, six links, green "Chat WhatsApp" button), footer (Cream with 4 columns + Forest Deep band) and 1200 px content edges are identical on all 10 finals; the active item is underlined and Forest-colored.
- Floating WhatsApp (56 px circle, 32 px from the right edge) is present on Baca Artikel, Beranda, Daftar Artikel, Detail Produk, Galeri & Testimoni, Katalog, Lokasi & Kontak, Profil & Alur; **absent on both Formulir Pemesanan finals**.
- Page backgrounds, full-width bands and section spacing differ per page and are owned by the pages, not the layout.
- Footer Menu uses "Galeri & Testimoni"; the header uses "Galeri".
- Navigation hrefs are connected per page task (`config/public-navigation.ts`).

## Missing or conflicting references

- Admin desktop: no Login form; no Laporan Mingguan (unless `Utama.png`, which is also 1192 px wide vs 1440 for all others and has a non-descriptive name).
- `Panel Foto.png` and `Utama.png` use no `Admin ·` naming; purpose unconfirmed.
- Admin mobile "Akun" tab destination has no design (kept inert in `AdminBottomNav`).
- Admin mobile: the Pengeluaran form, the Tandai lunas trigger and the pickup state on desktop have no approved composition (provisional or mobile-only implementations are listed in `ARCHITECTURE.md` § Phase 8).
- No tablet (768–1023) designs for any page, though DS defines a tablet grid.
- No empty/loading/error/validation states in finals (E: none seen).
- Public nav label "Galeri" (header/menu) vs "Galeri & Testimoni" (footer/page title).

## Phase 10 update

All listed public and administrative pages now receive Inertia props from controllers (see `docs/requirements/INERTIA_CONTRACTS.md` and `PHASE_10_CHECKPOINT.md`). New pages: Detail Transaksi (`admin/transaction-detail`), Ubah Transaksi (`admin/transaction-edit`), Akun (`admin/account`), error page (`error`). Presentation fixtures were removed; only the playground keeps `components/dev/fixtures.ts`. Remaining: manual verification (`COMPONENT_VERIFICATION.md` § Phase 10).
