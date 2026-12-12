# Page Inventory

Paths relative to `ui/final-desain/`. Desktop = 1440 px wide; mobile = 360 px wide. Only visual inventory: routes, data, and business behavior are **not** defined. Pages are sliced only on explicit request (Phases 5–8).

## Public
| Page | Desktop | Mobile | Notes |
|---|---|---|---|
| Beranda | `public/desktop/Beranda · Desktop.png` | `public/mobile/Beranda.png` | Hero, category/stats/process sections, CTA band |
| Katalog | `Katalog · Desktop.png` | `Katalog.png` | Search, category chips, filter "Urutkan", product grid, "Butuh rekomendasi?" callout |
| Detail Produk | `Detail Produk · Desktop.png` | `Detail Produk.png` | Gallery, price, availability, spec table, description, related products |
| Formulir Pemesanan | `Formulir Pemesanan · Ambil di Lokasi · Desktop.png`, `… · Kirim ke Alamat · Desktop.png` | `Formulir Pemesanan · Ambil di Lokasi.png`, `… · Kirim ke Alamat.png` | One page, two states driven by RadioCard (Cara Terima); uses Dropdown Jenis Bibit, Stepper, Calendar |
| Profil & Alur Pembibitan | `Profil & Alur Pembibitan · Desktop.png` | `Profil & Alur Pembibitan.png` | Stats, numbered process steps |
| Galeri & Testimoni | `Galeri & Testimoni · Desktop.png` | `Galeri & Testimoni.png` | Filter chips, photo grid, testimonials |
| Daftar Artikel | `Daftar Artikel · Desktop.png` | `Daftar Artikel.png` | Search, chips, ArticleCards |
| Baca Artikel | `Baca Artikel · Desktop.png` | `Baca Artikel.png` | Article body, callout, product CTA |
| Lokasi & Kontak | `Lokasi & Kontak · Desktop.png` | `Lokasi & Kontak.png` | Map placeholder, contacts, pickup/delivery info |
| Menu overlay | – (desktop uses inline nav) | `Overlay · Menu Mobile.png` (300×852) | Component state, not a page |

## Admin
| Page | Desktop | Mobile | Notes |
|---|---|---|---|
| Dashboard / Ringkasan | `admin/desktop/Admin · Dashboard.png` | `admin/mobile/Admin Mobile · Ringkasan.png` | Stat cards, recent, charts/lists |
| Catat Penjualan | `Admin · Buku Kas · Catat Penjualan Baru.png` | `Admin Mobile · Catat Penjualan.png` | Multi-section form |
| Riwayat Transaksi | `Admin · Buku Kas · Riwayat Transaksi.png` | `Admin Mobile · Riwayat Transaksi.png` | Table (desktop) / card list (mobile) |
| Tandai Lunas | `… · Tandai Lunas (modal).png` | `… · Tandai Lunas (sheet).png` | Overlay on Riwayat: modal ↔ bottom sheet |
| Pengeluaran | `… · Pengeluaran Operasional.png` | `Admin Mobile · Pengeluaran.png` | |
| Laporan Keuangan · Harian | `… · Laporan Keuangan · Harian.png` | `… · Harian.png` | Segmen Periode Laporan |
| Laporan Keuangan · Mingguan | **missing** (`admin/desktop/Utama.png`, 1192×1496, appears to be a report view; unconfirmed) | `… · Mingguan.png` | See conflicts |
| Laporan Keuangan · Bulanan | `… · Bulanan.png` | `… · Bulanan.png` | Month Dropdown |
| Laporan Keuangan · Tahunan | `… · Tahunan.png` | `… · Tahunan.png` | |
| Laporan Keuangan · Kustom | `… · Kustom.png` | `… · Kustom.png` | Range popover |
| Katalog Bibit · Daftar | `Admin · Katalog Bibit · Daftar.png` | `Admin Mobile · Katalog Bibit.png` | List with Switch toggles + status badges |
| Konfirmasi Hapus | `… · Konfirmasi Hapus (modal).png` | `Admin Mobile · Katalog · Konfirmasi Hapus (sheet).png` | Overlay on Katalog |
| Ubah Bibit | `… · Ubah Bibit.png` | `Admin Mobile · Ubah Bibit.png` | Edit form with photo panel, switches |
| Artikel (list) | `Admin · Konten · Artikel.png` | `Admin Mobile · Artikel.png` | |
| Tulis Artikel | `Admin · Konten · Tulis Artikel.png` | `Admin Mobile · Tulis Artikel.png` | Rich-text editor |
| Galeri & Testimoni | `Admin · Konten · Galeri & Testimoni.png` | `Admin Mobile · Galeri & Testimoni.png` | |
| Pengaturan Kontak | `Admin · Konten · Pengaturan Kontak.png` | `Admin Mobile · Pengaturan Kontak.png` | Switches per WhatsApp contact |
| Login | **missing form**; `admin/desktop/Panel Foto.png` (640×900) looks like the photo panel of a login page | `Admin Mobile · Login.png` | See conflicts |

## Shared layout patterns
Public: SiteHeader + SiteFooter + FloatingWhatsApp on every page; page header with breadcrumb/overline; alternating White/Cream sections; Forest Deep CTA band.
Admin: sidebar 260 + content (desktop), top bar + AdminBottomNav (mobile); page header with title + primary action; tab/segment rows; cards.

## Phase 5A shell findings (desktop finals, 1440 px)
- Header (81 px, Logo + tagline, six links, green "Chat WhatsApp" button), footer (Cream with 4 columns + Forest Deep band) and 1200 px content edges are identical on all 10 finals; the active item is underlined and Forest-colored.
- Floating WhatsApp (56 px circle, 32 px from the right edge) is present on Baca Artikel, Beranda, Daftar Artikel, Detail Produk, Galeri & Testimoni, Katalog, Lokasi & Kontak, Profil & Alur; **absent on both Formulir Pemesanan finals**.
- Page backgrounds, full-width bands and section spacing differ per page and are owned by the pages, not the layout.
- Footer Menu uses "Galeri & Testimoni"; the header uses "Galeri".
- Navigation hrefs are connected per page task (`config/public-navigation.ts`).

## Missing or conflicting references
- Admin desktop: no Login form; no Laporan Mingguan (unless `Utama.png`, which is also 1192 px wide vs 1440 for all others and has a non-descriptive name).
- `Panel Foto.png` and `Utama.png` use no `Admin ·` naming; purpose unconfirmed.
- Admin mobile "Akun" tab destination has no design.
- No tablet (768–1023) designs for any page, though DS defines a tablet grid.
- No empty/loading/error/validation states in finals (E: none seen).
- Public nav label "Galeri" (header/menu) vs "Galeri & Testimoni" (footer/page title).
