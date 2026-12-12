# Component Inventory

Status legend: V/E/U/C as in `DESIGN_SYSTEM.md`. Priority: P1 = needed by most pages/other components, P2 = several pages, P3 = single-area. Sources are in `ui/design-system/` (DS) unless marked "finals" (seen in `ui/final-desain/`, not specified in DS → specs E/U). Hover/pressed states are **U** for every component unless listed; focus: only dropdown/calendar/popover triggers show a Forest 2 px border (open state), treated as E for focus. Behavior: see `INTERACTIONS.md`.

## Implementation notes (approved Phase 2 decisions; nothing installed yet)
- Foundation per component: Radix primitives for Dropdown (Select/Popover), Popover, Modal/BottomSheet (Dialog), Switch, RadioGroup, Tabs; native HTML for Button, Input/Textarea, Chip (button), SegmentedControl (radio group or buttons), QuantityStepper (buttons + input); React DayPicker for DatePicker/DateRangePopover calendars; Lucide React for icons (map each of the 31 documented icons to a Lucide equivalent; flag any without a match); Recharts for admin charts (Phase 7).
- Variants via plain TS maps + `cn()`; styling only via tokens in `resources/css/app.css` (see `DESIGN_SYSTEM.md` §Implemented tokens).
- Generic props only: QuantityStepper takes `min`/`max`/`step` (the 10–200 step 10 in the PDF is page data, not a default); DatePicker takes configurable disabled-date matchers; no prices, quantities or availability rules inside `components/ui`.

## ui/ (primitives)
| Component | Variants / states | Key props | Deps | Source | Pri |
|---|---|---|---|---|---|
| Button | primary (Forest), outline, accent (Harvest, dark bg), whatsapp (#177E46, icon), text-link ("Selengkapnya →"); h48 r12; disabled U; destructive "Hapus bibit" (Clay, finals) | `variant`, `iconStart`, `iconEnd`, `asChild/href`, `disabled` | Icon | Sistem Visual §04 | P1 |
| Badge | Tersedia, Terbatas, Masa Semai, Habis, Lunas, DP, Belum Dibayar, Disiapkan, Selesai; always text | `tone`, children | – | Sistem Visual §04 | P1 |
| Icon set | 31 icons, 24 px/1.75 stroke | `name`, `size` | decision #2 | Sistem Visual §05 | P1 |
| Input / Textarea | default, focus E, error (Clay text), helper text, placeholder, label above | `label`, `helper`, `error`, standard input props | – | Sistem Visual §04; finals | P1 |
| Chip | selected (Forest fill, white text), default (outline Line); full radius | `selected`, `onClick` | – | Chip · Interaktif | P1 |
| Dropdown (select) | closed, open (Forest border, chevron up, panel), item selected (Light Leaf + check); optional leading icon | `options`, `value`, `onChange`, `icon`, `placeholder` | Icon, Popover behavior | Dropdown · Bulan / Filter Bibit / Jenis Bibit | P1 |
| Switch | on (Forest), off (light grey-green), white knob | `checked`, `onChange`, `label` | – | Sakelar · Interaktif | P2 |
| RadioCard | selected (Light Leaf bg + Forest border + dot), unselected (Line border); title + caption | `value`, `title`, `description` in a `RadioGroup` | – | Radio · Cara Terima | P2 |
| QuantityStepper | −/+ round buttons (Light Leaf), centered value in bordered field, disabled at min/max; label + helper below | `value`, `min`, `max`, `step`, `onChange`, `label`, `helper` | – | Stepper · Jumlah Bibit | P2 |
| SegmentedControl | container Light Leaf, selected Forest fill white text | `options`, `value` | – | Segmen · Periode Laporan | P2 |
| Tabs | underline tabs: selected Forest semibold + Forest underline, others Muted, base Line | `tabs`, `value` | – | Tab · Buku Kas | P2 |
| DatePicker (calendar dropdown) | trigger placeholder/selected; month grid Mon–Sun; selected day Forest fill; unavailable days grey | `value`, `onChange`, `minDate`, `placeholder` | Dropdown trigger, Icon | Kalender · Tanggal Ambil | P2 |
| DateRangePopover | title, preset Chips, Dari/Sampai fields, Batal/Terapkan | `value`, `onApply`, `presets` | Chip, Input, Button | Popover · Rentang Kustom | P3 |
| Modal / BottomSheet | desktop centered modal, mobile bottom sheet with grab handle & close; dark scrim | `open`, `onClose`, title, children | Button | finals only (Tandai Lunas, Hapus) — U | P2 |
| Table, Pagination, Checkbox, Rich-text toolbar, Progress/stacked bar, Chart, Toast | seen in finals, no DS spec | – | – | finals — U | P3 (decide in Phase 3 scope) |

## shared/
| Component | Purpose | Notes | Source | Pri |
|---|---|---|---|---|
| Logo / BrandMark | Round logo + "DikaFarm" + tagline | Asset file U | Komponen Halaman Publik, Komponen Admin | P1 |
| WhatsAppButton | Button whatsapp variant bound to a contact | Two contacts: Pak Sutaryo 0813 2735 7697, Wisnu Handika 0882 1502 1518 (V, DS) | Sistem Visual §04 | P1 |
| StatusBadge mappings | Domain → Badge tone (availability, payment, order) | Mapping of Disiapkan/Selesai U | Sistem Visual §04 | P2 |
| PriceDisplay / date formatting | "Rp5.000 / polybag", "7 Des 2026" | Indonesian locale | DS; finals | P2 |

## public/
| Component | Anatomy | Responsive | Source | Pri |
|---|---|---|---|---|
| SiteHeader | Logo+tagline; mobile: hamburger → MobileMenu; desktop: nav (Beranda, Katalog Bibit, Profil & Alur, Galeri, Artikel, Lokasi & Kontak; active = Forest) + "Chat WhatsApp" button | mobile <1024? breakpoint U (E: lg) | Komponen Halaman Publik; Menu · Website Mobile | P1 |
| MobileMenu | full-width list, Line dividers, close icon; final overlay adds Chat WhatsApp button | mobile only | Menu · Website Mobile; finals Overlay | P1 |
| SiteFooter | Brand + blurb + Instagram/WhatsApp icon buttons, columns Kontak / Alamat kebun / Jam layanan / Menu, Forest Deep copyright band | mobile 2-col grid, desktop 4 cols + brand | Komponen Halaman Publik | P1 |
| FloatingWhatsApp | fixed bottom-right, 16 from edge, always visible on public pages; tap → choose contact | contact chooser UI U | Sistem Visual §04 | P1 |
| ProductCard | image, overline category, name, price/polybag, availability badge | mobile 2-col | Sistem Visual §04; finals | P1 |
| ArticleCard | image, overline category, title, excerpt, "Baca panduan →" | – | Komponen Halaman Publik | P2 |
| TestimonialCard | 5 stars (Harvest), quote, avatar initials, name, role · city | – | Komponen Halaman Publik | P2 |
| StepItem | numbered circle (Light Leaf), title, description | – | Komponen Halaman Publik | P2 |
| SectionMarker | Forest number tile "01" + Overline | – | Komponen Halaman Publik | P2 |
| Breadcrumb, stats band, CTA band, info callout, gallery tile, spec table | seen in finals; DS U | – | finals | P3 |

## admin/
| Component | Anatomy | Source | Pri |
|---|---|---|---|
| AdminSidebar | 260 px; logo + "Panel admin"; groups RINGKASAN (Dashboard), BUKU KAS USAHA (Catat penjualan, Riwayat transaksi, Pengeluaran, Laporan keuangan), KONTEN WEBSITE (Katalog bibit, Artikel, Galeri & testimoni, Pengaturan kontak); items: active = Light Leaf bg + Forest text; user card (initials avatar, name, role, logout) | Komponen Admin | P1 |
| AdminBottomNav | mobile; 4 items Ringkasan, Buku kas, Konten, Akun; selected = Light Leaf pill + Forest label | Navigasi Bawah · Admin Mobile | P1 |
| StatCard | label, icon tile, large amount, delta note; highlighted variant (Forest fill) in finals | Komponen Admin; finals | P1 |
| Page header, filter bar, data table/list rows, report chart cards, form sections, photo upload, rich-text editor | finals only, DS U | finals | P3 |

## Page-specific (not reusable)
Hero of Beranda, stats band content, Profil timeline copy, map placeholder on Lokasi & Kontak, login photo panel (`Panel Foto.png`) and tagline, Laporan chart compositions, Tulis Artikel editor layout, Ubah Bibit form sections.

## Dependency order (Phase 3 batches, proposed; see PROGRESS.md for the batch list)
1. Icons, Button, Badge, Input/Textarea, Chip → 2. Switch, RadioCard, QuantityStepper, SegmentedControl, Tabs → 3. Dropdown, DatePicker, DateRangePopover, Modal/BottomSheet → 4. shared (Logo, WhatsAppButton, StatusBadge) → 5. public (Header, MobileMenu, Footer, FloatingWhatsApp, cards) → 6. admin (Sidebar, BottomNav, StatCard). Batch contents need approval.
