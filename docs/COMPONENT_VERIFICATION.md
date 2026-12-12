# Component Verification Checklist

The single editable manual verification record for Phase 4. `docs/PROGRESS.md` links here instead of keeping its own copy. Record outcomes and observations directly in the tables below.

## Verification status summary (read this first)
| Category | State |
|---|---|
| User-confirmed overall manual inspection | The user opened the playground, inspected components C-01 to C-06 and confirmed the overall implementation works satisfactorily; no runtime failures were reported. This is a **general confirmation only**. |
| Phase 4C manual reinspection | The user manually reinspected the Phase 4C corrections and confirmed they work satisfactorily. Recorded as a general confirmation; the 4C rows below were not individually marked `Passed`. |
| Phase 5A manual inspection | The user manually inspected PublicLayout and confirmed it works satisfactorily (general confirmation; rows L-01–L-08 remain `Not checked`). |
| Phase 5B manual inspection | The user manually inspected the Homepage and confirmed it works satisfactorily (general confirmation; rows H-01–H-13 remain `Not checked`). |
| Phase 5C manual inspection | The user manually inspected the Katalog Bibit page and accepted it (general confirmation; rows K-01–K-14 remain `Not checked`). |
| Individually verified procedures | **None recorded.** All 45 numbered checks below remain `Not checked` (the table statuses were deliberately not changed by the overall confirmation). Mark a row `Passed` only after performing its procedure. |
| Previously known defects, now corrected in Phase 4C | B-04 Badge height, B-06 Chip touch target, S-01 Select chevron, S-06 preset-chip target, H-02/P-02/P-04 WhatsApp invalid input. **Corrected, awaiting manual reinspection** (section "Phase 4C corrections" below). Phase 4C changes were made by static review only. |
| Accepted visual deviations | DateRangePopover native date-field format differs from the PDF's "1 Sep 2026" (see below). Other documented deviations stay as listed in `COMPONENTS.md`. |
| Deferred requirements | DatePicker clearing · Calendar disabled-date business rules · QuantityStepper limits · tablet layouts · desktop login and weekly-report designs · `Panel Foto`/`Utama` ambiguity · Akun page · missing product/customer imagery · hover and animation specs · loading/empty/error designs. Not invented in Phase 4C. |
| Unperformed technical and accessibility checks | Type check, lint, format, build, tests, browser/automated runs, screen-reader checks, touch-device/safe-area checks, `route:cache` behavior in a non-local environment. |

**Statuses:** `Not checked` · `Passed` · `Failed` · `Blocked` · `Accepted deviation`.

## How to open the playground
1. `docker compose up -d --wait` (MySQL; sessions use the `database` driver).
2. `composer run dev` — or, in two terminals, `php artisan serve` and `npm run dev`.
3. Open `http://localhost:8000/dev/components` (the route is registered only when `APP_ENV=local` and refuses requests with 404 in any other environment; `.env` currently uses `local`).
4. Cache routes only in the target environment's own deployment, never copy a locally built route cache, and run `php artisan route:clear` after changing `APP_ENV` on a machine with cached routes (see `ARCHITECTURE.md`).

## Inspecting viewport-dependent behavior
Tailwind `sm:/md:/lg:` utilities respond to the **browser viewport**, not to the width of a container. A narrow `div` therefore does not behave like a phone. Use either the browser's responsive mode (DevTools device toolbar) or the iframe *Frame width* controls in the C-05/C-06 sections (320/375/390/768/1024/1440 px; these are inspection targets, not design breakpoints). Safe-area behavior needs a real device or a simulator that reports `env(safe-area-inset-*)`.

## 0. Setup and visual foundation
Playground section: *Design foundation*.

| ID | Item | Reference | Procedure | Expected | Viewport | Status | Known limitation | Observations |
|---|---|---|---|---|---|---|---|---|
| F-01 | Plus Jakarta Sans loading | Sistem Visual §02; vite.config.ts fonts | Open the playground; inspect the typography rows and the weight rows (DevTools → Network/Computed font). | Family renders as Plus Jakarta Sans; weights 400/500/600/700/800 all visibly different; no fallback font; no console font errors. | Desktop | Not checked | External provider (Bunny); weight 500 Estimated for the unselected Chip only |  |
| F-02 | Tailwind utility generation for custom tokens | resources/css/app.css | Check swatches, type scale, radius, shadow and layout examples; look for unstyled elements. | Every `text-*`, `bg-*`, `rounded-*`, `shadow-*`, `w-sidebar`, `max-w-page`, `layout-*` class has an effect; palette values show real hex (no '(not defined)'). | Desktop | Not checked | — |  |
| F-03 | Custom tailwind-merge behavior | lib/utils.ts | Button/Chip/Input with `className` overrides (e.g. DateRangePopover chips `h-8`, Input `h-10`, StatCard `lg:text-h1`): confirm `text-label` is not dropped when combined with `text-white`/`text-forest`, and overrides win. | Font size/weight of labels preserved; overrides applied as intended. | Desktop | Not checked | — |  |
| F-04 | Typography scale values | DESIGN_SYSTEM.md | Compare each row's *computed* line with its *spec* line. | Size/line-height/weight/letter-spacing match; overline tracking differs only in the documented provisional way. | Desktop | Not checked | Overline tracking provisional (0.1em) |  |
| F-05 | Palette and semantic colors | Sistem Visual §01 | Compare swatch values with the PDF. | All hex values match. | Desktop | Not checked | — |  |
| F-06 | Spacing, radius, shadow | Sistem Visual §03 | Compare visual examples with the PDF sheet. | Spacing steps 4–64, radii 8/12/16/24/full, shadows as documented. | Desktop | Not checked | Shadow color provisional (black) |  |
| F-07 | Container width and grid | Sistem Visual §03; app.css | Read the live `layout-container` measurement at ≥1264 px and at 1024–1263 px; check grid columns at 360/768/1024. | Content width 1200 px on wide viewports; columns 4/8/12; margins 16/32; gutters 12/16/24; desktop margin 32 is provisional. | 360, 768, 1024, 1440 | Not checked | Desktop margin provisional; 1200 px content correction pending this check |  |
| F-08 | Sidebar width token | Komponen Admin.pdf; finals | Read `w-sidebar` measurement. | 248 px. | Desktop | Not checked | Sistem Visual text says 260 (conflict, 248 chosen) |  |
| F-09 | Icon inventory (31) | Sistem Visual §05 | Compare each rendered icon with the icon sheet; check 24 px size and 1.75 stroke for Lucide icons. | Each icon is recognizably the documented one; stroke weight uniform; brand glyphs filled. | Desktop | Not checked | Brand glyphs are filled vs line style in the sheet; 'close' Lucide matches not compared side by side |  |

## 1. C-01 Foundational components
Playground section: *C-01 Foundational*.

| ID | Item | Reference | Procedure | Expected | Viewport | Status | Known limitation | Observations |
|---|---|---|---|---|---|---|---|---|
| B-01 | Button variants fidelity | Sistem Visual §04 Tombol | Compare the five variants with the PDF at 100%. | Height 48, radius 12; primary Forest/white; outline 2 px Forest border; accent Harvest with Forest Deep text; whatsapp #177E46/white; link Forest text. | Desktop | Not checked | Outline border width and accent text color Estimated |  |
| B-02 | Button keyboard focus and disabled | provisional | Tab through the buttons; look at disabled ones. | Visible 2 px outline on focus; disabled not focusable/clickable, 50% opacity. | Desktop | Not checked | Focus/disabled provisional; hover Unspecified |  |
| B-03 | Anchor styled as button | button-styles.ts | Click/keyboard-activate the anchor example (blocked navigation is expected only in guarded previews). | Anchor looks identical to a primary Button; keyboard activation works. | Desktop | Not checked | — |  |
| B-04 | Badge tones and height | Sistem Visual §04 | Read the measured heights next to each badge. | Dot + text, correct colors; filled tones measure 24 px, neutral 26 px. | Desktop | Not checked | Corrected in 4C, awaiting reinspection (see 4C-03) |  |
| B-05 | Input/Textarea states | Sistem Visual §04 | Tab/click into each field; view invalid/disabled ones; type in them. | Forest 2 px focus; Clay 2 px invalid; Cream disabled; typing works; textarea resizes vertically. | Desktop | Not checked | `aria-invalid:` variants and focus styles unverified; Textarea height Unspecified |  |
| B-06 | Chip selection, disabled, hit area | Chip · Interaktif.pdf | Click chips; tick 'Show hit areas'; check adjacent rows. | Selected = Forest fill; unselected weight 500; pill 36 px inside a 44 px button box; boxes never overlap. | Desktop, 375 | Not checked | Corrected in 4C, awaiting reinspection (see 4C-04) |  |
| B-07 | Brand icon appearance in buttons | brand-icons.tsx | View WhatsApp/Instagram glyphs on green/Forest backgrounds. | Glyphs crisp, centered, white on brand colors. | Desktop | Not checked | Ink-on-light usage pending brand confirmation |  |
| B-08 | Callout | Order form / delete confirmation finals | View the four examples; check wrapping of the long unbroken text. | Sky Light panel, Sky text; icon aligned to the first line; no role on static ones; `role=status` present on the dynamic example (DevTools). | Desktop, 375 | Not checked | Padding/radius/type sizes Estimated |  |

## 2. C-02 Interactive controls
Playground section: *C-02*.

| ID | Item | Reference | Procedure | Expected | Viewport | Status | Known limitation | Observations |
|---|---|---|---|---|---|---|---|---|
| I-01 | Switch | Sakelar · Interaktif.pdf | Click/Space toggle; Tab focus; disabled ones. | 36×20 track, 16 knob; on Forest / off Line; focus ring visible; disabled inert. | Desktop | Not checked | No transition (Unspecified) |  |
| I-02 | RadioCard keyboard and states | Radio · Cara Terima.pdf | Arrow keys within the group; Tab out; click; disabled card. | Single selection; arrows move/select; selected = Light Leaf + Forest border; disabled inert; icon slot visible. | Desktop, 375 | Not checked | Icon slot Estimated; padding Estimated |  |
| I-03 | QuantityStepper boundaries | Stepper · Jumlah Bibit.pdf | Press −/+ at min/max; ArrowUp/Down in the field; out-of-range and invalid-config examples; disabled. | Buttons disable at boundaries; steps clamp; out-of-range shown unchanged until pressed; invalid config disables buttons; 44 px buttons. | Desktop, 375 | Not checked | Typing unsupported; min-1 vs 10–200 business conflict unresolved |  |
| I-04 | SegmentedControl behavior and narrow overflow | Segmen · Periode Laporan.pdf | Arrow keys; click; 220 px container; disabled option. | Selection moves with arrows; Forest selected segment; behavior of overflow in the narrow container recorded. | Desktop, 320 | Not checked | Overflow behavior Unspecified (no scrolling implemented) |  |
| I-05 | Tabs behavior and narrow overflow | Tab · Buku Kas.pdf | Arrows/Home/End; Tab into panel; disabled tab; 224 px container. | Roving focus, automatic activation, panels switch, Forest underline; overflow recorded. | Desktop, 320 | Not checked | Overflow Unspecified |  |

## 3. C-03 Selection and overlays
Playground section: *C-03*.

| ID | Item | Reference | Procedure | Expected | Viewport | Status | Known limitation | Observations |
|---|---|---|---|---|---|---|---|---|
| S-01 | Select open/close, keyboard, chevron | Dropdown · Bulan / Filter Bibit / Jenis Bibit | Open with click/Enter/Space/arrows; typeahead; Escape; outside click; focus return. | Panel same width as trigger, selected row Light Leaf + check; Escape/outside close; focus returns to the trigger. | Desktop, 375 | Not checked | Chevron rotation corrected in 4C, awaiting reinspection (see 4C-02) |  |
| S-02 | Select small viewport and long list | same | Open the 30-item list near the viewport bottom, in the narrow box, and at 320 px. | Panel stays within the viewport (collision padding), scrolls, never clipped. | Desktop, 320 | Not checked | Not exercised before |  |
| S-03 | Popover placement and dismissal | popover.tsx | Open each side example near viewport edges; Escape; outside click. | Flips/shifts at edges; focus enters content and returns to trigger. | Desktop, 375 | Not checked | — |  |
| S-04 | Calendar rendering and keyboard | Kalender · Tanggal Ambil.pdf | Compare with the PDF; arrow/Page/Home/End keys; enabled vs disabled navigation. | 320 px panel, 40×34 cells, Forest selected day, Line-colored disabled days, Monday-first Indonesian labels; month keys disabled when navigation is off. | Desktop | Not checked | DayPicker v10 class names unverified; range-middle and nav styling provisional |  |
| S-05 | DatePicker flow | same | Open, pick, reopen; keyboard open/close; disabled trigger. | Selecting closes and returns focus; value shown in Indonesian long format; cannot be cleared. | Desktop, 375 | Not checked | No clearing (requirement open) |  |
| S-06 | DateRangePopover draft/commit | Popover · Rentang Kustom.pdf | Pick presets; edit fields; Apply, Cancel, Escape, outside click; clear a field; set from after to. | Only Terapkan commits (complete range, from ≤ to; otherwise disabled); other dismissals discard; onApply log matches. | Desktop, 375 | Not checked | Native date-field format differs from the PDF (accepted deviation, 4C-05); no arbitrary disabled dates; preset chip targets corrected in 4C-04 |  |
| S-07 | Modal behavior | Tandai Lunas / Konfirmasi Hapus (modal) finals | Open each modal; Tab cycling; Escape; outside click; locked variant; long content. | Focus trapped and restored; scroll locked; locked variant ignores Escape/outside; 480 px max width; content scrolls. | Desktop, 375 | Not checked | Scrim color Estimated |  |
| S-08 | BottomSheet behavior | Tandai Lunas (sheet) / Konfirmasi Hapus (sheet) finals | Open both sheets at 375 px; scroll the long one; Escape; backdrop click. | Bottom-aligned, top radius 24, handle decorative, max 90dvh, safe-area padding; same focus behavior as Modal. | 375 (device preferred) | Not checked | No drag/swipe; 90dvh provisional |  |

## 4. C-04 Shared components
Playground section: *C-04*.

| ID | Item | Reference | Procedure | Expected | Viewport | Status | Known limitation | Observations |
|---|---|---|---|---|---|---|---|---|
| H-01 | Logo rendering | Komponen Halaman Publik / Admin | View sizes and the inverse tone; zoom 200%. | Circular crop of the approved JPEG, 36/40 px marks, readable name/tagline, no distortion. | Desktop | Not checked | Raster 1024 px JPEG; inverse tone Estimated |  |
| H-02 | WhatsAppButton and URL | Sistem Visual §04 | Read the printed URLs; try the guarded click. | `https://wa.me/<digits>?text=<encoded>`; invalid/missing destinations render the same button disabled (Phase 5C.1; was "nothing" in 4C-06); new-tab attributes present (DevTools). | Desktop | Not checked | URL format not re-checked against WhatsApp docs; icon size Estimated |  |
| H-03 | StatusBadge mappings | Sistem Visual §04; admin finals | Compare each label's color with the references; check the unknown example. | All 11 labels map as documented; unknown renders neutral. | Desktop | Not checked | Draf (one reference); Katalog badge inconsistency resolved in favor of DS |  |

## 5. C-05 Public components
Playground section: *C-05* (use the iframe frames for viewport behavior).

| ID | Item | Reference | Procedure | Expected | Viewport | Status | Known limitation | Observations |
|---|---|---|---|---|---|---|---|---|
| P-01 | SiteHeader presentation and navigation | Komponen Halaman Publik | At 1440/1024 and 768/390 frames compare with the PDF; Tab through links; check active underline and `aria-current`. | ≥1024 inline nav + WhatsApp button (81 px); below: logo + menu button (63 px); 1200 px content alignment. | 390, 768, 1024, 1440 | Not checked | Tablet uses mobile presentation (provisional); underline Estimated; not sticky |  |
| P-02 | MobileMenu interaction | Menu · Website Mobile.pdf | In the 390 px frame open/close; Tab cycling; Escape; choose a link; scroll in a short frame; invalid-phone variant. | Full-screen dialog; X in header position; focus trapped/restored; link closes; button hidden for invalid phone. | 390, 320 | Not checked | Menu PDF header lacks the logo mark (conflict); active style provisional |  |
| P-03 | SiteFooter responsive layout | Komponen Halaman Publik | Frames at 390 and 1440. | Mobile 2-column grid; desktop brand + 4 columns; Forest Deep 50 px band; link without href absent. | 390, 1024, 1440 | Not checked | Column proportions and paddings Estimated |  |
| P-04 | FloatingWhatsApp positioning and chooser | Sistem Visual §04 | Open the three floating frames at 375 and 1440; scroll; open the chooser. | 56 px circle 16 px from edges (32 px right at ≥1024); fixed on scroll; chooser lists valid contacts only; none renders nothing; safe-area offset on device. | 375, 1440 | Not checked | Desktop offset/chooser look Estimated; overlap with forms/overlays unresolved |  |
| P-05 | ProductCard fidelity and crops | Sistem Visual §04; Katalog finals | Check the tall/wide/4:3 placeholders, long text, 2-column vs 4-column. | 140 px image height with cover crop; border/radius 16; text wraps; badge matches the label; whole card is one link. | 320, 375, 1440 | Not checked | Typography sizes Estimated; no shadow |  |
| P-06 | ArticleCard fidelity and crops | Komponen Halaman Publik; Daftar Artikel final | Same as P-05 for the article cards. | 160 px image; overline/title/excerpt/arrow hierarchy; long text wraps. | 320, 375, 1440 | Not checked | Body padding Estimated; no date |  |
| P-07 | TestimonialCard, StepItem, SectionMarker | Komponen Halaman Publik | Compare with the sheet; check star rendering. | Cream card (white override works), 40 px avatar initials, stars Harvest Ink; 36 px step circle; 28×24 marker tile. | Desktop, 375 | Not checked | Lucide stars vs glyph Estimated |  |

## 6. C-06 Administrative components
Playground section: *C-06*.

| ID | Item | Reference | Procedure | Expected | Viewport | Status | Known limitation | Observations |
|---|---|---|---|---|---|---|---|---|
| A-01 | AdminSidebar dimensions and fidelity | Komponen Admin.pdf; Dashboard final | Compare at 100% with the PDF/final; measure the width. | 248 px, 215 px items 48 px high, overlines, active Light Leaf/Forest semibold, account card. | Desktop | Not checked | Item radius/icon size Estimated |  |
| A-02 | Admin navigation active states and icons | Komponen Admin; Navigasi Bawah PDFs | Compare active/inactive items in sidebar and bottom nav; compare icons with the references. | Active appearance matches the PDF; icon choices acceptable. | Desktop, 375 | Not checked | Sidebar pill vs bottom-nav pill conflict; icon matches judged, not compared side by side |  |
| A-03 | Sidebar scrolling | admin-sidebar.tsx | Use the long-groups sidebar (560 px high). | Nav area scrolls; logo and account card stay fixed. | Desktop | Not checked | — |  |
| A-04 | AdminBottomNav touch targets, safe area, narrow screens | Navigasi Bawah · Admin Mobile.pdf | Tap items on a device/simulator; widths 360/320/240 and 5 items. | Items ≥ 44 px tall and wide; pill 56×32; labels truncate; bottom padding respects the safe area. | 320, 375 (device) | Not checked | 91 px bar height Estimated; pill vs finals conflict |  |
| A-05 | StatCard fidelity and overflow | Komponen Admin.pdf; Dashboard/Ringkasan finals | Frames at 375 and 1440; long label/value cases. | Desktop 20 px padding, h1 value, icon tile; compact card on mobile without icon; highlight Forest; long text wraps without breaking the card. | 375, 1024, 1440 | Not checked | Mobile sizes Estimated; tablet Unspecified |  |

## Phase 4C corrections (implemented, **awaiting manual reinspection**)
Implemented by static review only; none of these has been run or measured in a browser. Statuses use the same vocabulary; all start as `Not checked`.

| ID | Original issue | Affected files | Implemented solution | Design reference | Remaining limitations | Manual reinspection procedure | Status |
|---|---|---|---|---|---|---|---|
| 4C-01a | Playground route guarded only at registration time (frozen by `route:cache`) | `routes/web.php`, `app/Http/Controllers/Dev/ComponentPlaygroundController.php`, `docs/ARCHITECTURE.md` | Route kept inside `environment('local')`; invokable controller also calls `abort_unless(app()->environment('local'), 404)` per request. Closure avoided so `route:cache` stays possible. | n/a | Behavior with a cached route list in a non-local environment not exercised. No automated test was added or run. | Locally: `/dev/components` loads. Optionally, in a scratch copy, run the app with `APP_ENV=production` and confirm 404 (do not cache routes in this working copy). | Not checked |
| 4C-01b | Floating-WhatsApp iframe previews had no navigation protection; guard ignored middle-click | `components/dev/showcase-section.tsx`, `embeds.tsx`, `showcases/public.tsx` | Guard now cancels `click` and `auxclick`, wraps the three floating embeds (report sticky at the top of the frame), and iframes get `sandbox="allow-scripts allow-same-origin"`. Dev code only. | n/a | Right-click "open in new tab" cannot be intercepted (iframe sandbox blocks popups as a backstop). | In the three floating frames: click the button/chooser entries, press Enter on a focused entry, Ctrl/Cmd-click, middle-click: nothing opens, the generated `wa.me` URL is printed at the top; the chooser popover still opens/closes. Repeat in the main-page header/menu/footer examples. | Not checked |
| 4C-02 | Select chevron did not flip when open | `components/ui/select.tsx` | `group` on the Radix trigger + `group-data-[state=open]:rotate-180` on the icon. No state, no animation. | Dropdown · Bulan / Filter Bibit / Jenis Bibit (up chevron when open) | Rotated down-chevron, not a separate `ChevronUp` glyph. | Open/close each Select (mouse, Enter, Space, arrows, Escape): chevron up while open, down when closed; trigger/panel dimensions unchanged. | Not checked |
| 4C-03 | Every badge measured 26 px (transparent border) | `components/ui/badge.tsx`, `showcases/foundational.tsx` | Border only on `neutral`; filled tones `py-1` without border. Tones, typography, dot and APIs unchanged (`StatusBadge` unaffected). | Sistem Visual §04 Badge status, re-measured at 288 dpi: filled 24 px, Selesai (neutral, bordered) 26 px | Exact neutral height depends on border rendering. | Badge example: measured labels read 24 px for leaf/harvest/sky/clay and 26 px for neutral; check ProductCard and StatusBadge rows for layout shifts. | Not checked |
| 4C-04 | Chip 44 px target via overlapping pseudo-element; DateRangePopover chips only ~40 px | `components/ui/chip.tsx`, `date-range-popover.tsx`, `showcase-section.tsx`, `showcases/foundational.tsx` | Button is a real 44 px box; the 36 px (or `size="compact"` 32 px) pill is inside it. No invisible overlapping regions. Additive `size` prop. | Chip · Interaktif.pdf (36 px); Popover · Rentang Kustom.pdf (32 px presets) | Chip groups occupy 44 px per row; wrapped rows use no vertical gap (pills 8 px apart; popover presets 12 px). 32 px compact visual retained, so no visual spec changed. | Tick 'Show hit areas': boxes tile without overlap in all rows; the pill looks identical to before (36/32 px); focus ring hugs the pill; disabled/selected states unchanged; DateRangePopover presets select and panel spacing looks unchanged. Tab/Space/Enter work. | Not checked |
| 4C-05 | Native date inputs show browser-locale format, not "1 Sep 2026" | `components/ui/date-range-popover.tsx` (unchanged), `COMPONENTS.md` | Evaluated; **no code change**. Exact formatting would need a text overlay on a native input or a custom segmented input. Native inputs retained (accessibility, keyboard, validation, draft/commit untouched). | Popover · Rentang Kustom.pdf | Visual deviation accepted. | Open the popover; confirm fields still work and Apply/Cancel/Escape behavior is unchanged. | Accepted deviation |
| 4C-06 | Invalid WhatsApp destinations: `WhatsAppButton` rendered an href-less anchor; validation only stripped non-digits ("abc1234567890" accepted) | `lib/whatsapp.ts`, `components/shared/whatsapp-button.tsx`, doc comments in `floating-whatsapp.tsx`, `site-header.tsx`, `mobile-menu.tsx`, `showcases/shared.tsx` | Contract: optional `+`, 8–15 digits, first 1–9, separators ` .-()`. `buildWhatsAppUrl` returns `undefined` when invalid; `WhatsAppButton` renders nothing. URL format, encoding, single/multi contact behavior and `rel` attributes unchanged. | Sistem Visual §04 | Syntax check only; registration with WhatsApp is not verified; no business contact data added. | WhatsAppButton examples: valid rows show a button and URL; every "Invalid:" row shows no button and `undefined`; grouping characters accepted. Header/menu with `abc` show no WhatsApp control; the multi-contact chooser lists only valid contacts. | Not checked |

## Phase 5A PublicLayout (implemented by static review, **awaiting manual verification**)
Playground section *Phase 5A PublicLayout*; full-size: `/dev/components?only=public-layout-short` and `?only=public-layout-long` (local only). Fixture content only; links are blocked.

| ID | Procedure | Expected | Viewport | Status |
|---|---|---|---|---|
| L-01 | Open the short preview at 1440 px. | Header 81 px, logo/tagline left, 6 labels in order, WhatsApp button; "Katalog Bibit" underlined/Forest with `aria-current`; content edges of header, contained section and footer align at 1200 px. | 1440 | Not checked |
| L-02 | Compare with `Beranda`/`Katalog` finals (header, footer, floating button). | Footer: Cream area, 4 columns (Kontak, Alamat kebun, Jam layanan, Menu with "Galeri & Testimoni"), Forest Deep band; floating button 56 px, 32 px from the right. | 1440 | Not checked |
| L-03 | Short page. | Footer sits at the bottom of the viewport; the full-width Cream band spans the viewport, the contained section does not. | 1440, 1024 | Not checked |
| L-04 | Long preview: scroll. | Header scrolls away; floating button stays fixed; footer after content; no horizontal scrollbar. | 1440, 390 | Not checked |
| L-05 | Floating button. | Opens a two-contact chooser; entries do not navigate (reported at the top). | 1440, 390 | Not checked |
| L-06 | Below 1024 px. | Logo + menu button (63 px); MobileMenu shows the same six items with Katalog Bibit active; footer in 2 columns. | 390, 768 | Not checked |
| L-07 | Keyboard: Tab through header, content, footer, floating button. | Logical order, visible focus rings, `main` is a landmark (inspect in the accessibility tree). | 1440 | Not checked |
| L-08 | Click any nav/footer link. | Blocked by the guard; the destination is reported. | 1440 | Not checked |

## Phase 5B Homepage desktop (implemented by static review, **awaiting manual verification**)
Open `/` (local) at a 1440 px-wide window, next to `docs/ui/final-desain/public/desktop/Beranda · Desktop.png`. Photographs, WhatsApp controls and footer content are expected to differ (see `PAGE_INVENTORY.md` § Phase 5B).

| ID | Check | Expected | Status |
|---|---|---|---|
| H-01 | Header alignment and active item | Same as the final; "Beranda" underlined; logo links to `/`. | Not checked |
| H-02 | Section order | Hero, 01 Kategori bibit, 02 Produk unggulan, 03 Alur pembibitan, 04 Panduan perawatan, 05 Kata pembeli, CTA band, footer. | Not checked |
| H-03 | Section spacing | Hero 720 px; 40 px above 01; 48 px between 01/02 and 04/05; 40 px around the CTA; Cream band 40 top / ≈56 bottom. | Not checked |
| H-04 | Typography | H1 56/64 with the second line in Harvest; section h2 22 px; overlines as in the final. | Not checked |
| H-05 | Backgrounds | White, Cream (03), Forest Deep (hero base, CTA). | Not checked |
| H-06 | Grids | 4 × 291 px (12 px gaps) categories and products; 3 steps; 2 × 594 px articles and testimonials; 1200 px edges aligned with the header. | Not checked |
| H-07 | Image slots | Product 140 px, article 160 px high, crop `object-cover`; flat placeholders expected; hero plain Forest Deep. | Not checked |
| H-08 | Cards | Category tile (88 px band, 48 px circle, arrow), ProductCard, ArticleCard, TestimonialCard match the final apart from photos/badge tones. | Not checked |
| H-09 | Buttons | "Lihat Katalog", "Lihat semua", "Isi Formulir Pemesanan" appear **dimmed and disabled** (no destination); WhatsApp buttons absent (no configured contact). | Not checked |
| H-10 | Navigation | Only "Beranda" in header/menu/footer; no link leads to a 404; no `#` links. | Not checked |
| H-11 | Footer / floating button | Footer shows an empty Cream area and an empty Forest Deep band; no floating button (no contacts). | Not checked |
| H-12 | Overflow and console | No horizontal scrollbar at 1440, 1280, 1024; no browser console errors; page title "Beranda - …". | Not checked |
| H-13 | Responsive sanity | Below 1024 px the header switches to the menu; the sections are not yet adapted (Phase 6). | Not checked |

## Phase 5C Katalog Bibit desktop (implemented by static review, **awaiting manual verification**)
Open `/katalog-bibit` at 1440 px beside `Katalog · Desktop.png`. If the page fails with a missing `catalog` export, refresh the Wayfinder helpers (restart `npm run dev` or run `php artisan wayfinder:generate`). Photographs, badge tones and WhatsApp controls are expected to differ.

| ID | Check | Expected | Status |
|---|---|---|---|
| K-01 | Header/footer alignment, active item | "Katalog Bibit" underlined, "Beranda" not; 1200 px edges aligned. | Not checked |
| K-02 | Page heading | Breadcrumb (Beranda is a link), Forest h1 28 px, supporting line; Cream band 81–345. | Not checked |
| K-03 | Search and chips | Field 560 × 48 with icon and placeholder; chips 36 px pills, "Semua" selected; Tab/Space/Enter work, visible focus. | Not checked |
| K-04 | Status filter | Pill "Status: Semua" with funnel icon, no chevron; opens a list of 5 options; keyboard works. | Not checked |
| K-05 | Product grid | 6 columns × 190 px, 12 px gaps, cards ≈ 269 px, image 140 px; cards are not links and not focusable. | Not checked |
| K-06 | Badge mapping | All six cards show "Tersedia" in Leaf (the final's other tones are a documented conflict). | Not checked |
| K-07 | Result count | "6 bibit ditemukan" updates for each of: typing "aren" (1), chip "Kayu" (3), chip "Lainnya" (0), Status ≠ Semua (0), combinations. | Not checked |
| K-08 | Empty results | A one-line message replaces the grid; count says 0; clearing restores 6. | Not checked |
| K-09 | No pagination | None shown (none in the final). | Not checked |
| K-10 | Callout | Sky Light panel, 159 px high, title/text as in the final; **no button** without a configured contact. | Not checked |
| K-11 | Homepage → catalog | On `/`: "Lihat Katalog", "Lihat semua", the four category tiles and the nav item open `/katalog-bibit`; product cards, articles and "Isi Formulir Pemesanan" stay inert/disabled. | Not checked |
| K-12 | Homepage regression | `/` still matches the accepted layout; the four product cards are unchanged (all "Tersedia" Leaf). | Not checked |
| K-13 | Overflow, console | No horizontal scrollbar at 1440/1280/1024; no console errors; title "Katalog Bibit - …". | Not checked |
| K-14 | Existing Selects | Playground Selects still show their chevron (`showChevron` default). | Not checked |

## Phase 5C.1 inline WhatsApp actions (implemented by static review, **awaiting manual verification**)
Supersedes the "WhatsApp absent" expectations in H-09, H-11 and K-10 (no contact is configured).

| ID | Check | Expected | Status |
|---|---|---|---|
| W-01 | Header (≥1024) and MobileMenu (open it below 1024) | "Chat WhatsApp" green button visible, 187 × 48, slightly dimmed; cursor not-allowed; not reachable with Tab; click does nothing. | Not checked |
| W-02 | Homepage hero and CTA | "Tanya via WhatsApp" (white outline, no icon) and "Chat WhatsApp" (green, icon) present at their design positions, dimmed ≈ 80 %; clicking opens nothing. | Not checked |
| W-03 | Catalog callout | "Tanya harga partai besar" green button with icon below the text, dimmed, inert. | Not checked |
| W-04 | Floating button | Still absent without a contact. | Not checked |
| W-05 | Playground, WhatsAppButton and MobileMenu examples | Valid rows still produce links; missing/invalid rows and the "phone missing" examples show the disabled button; no navigation, no new tab. | Not checked |
| W-06 | Accessibility | A disabled button is announced with "belum tersedia" (spot check with a screen reader, optional). | Not checked |

## Phase 5D Detail Produk desktop (implemented by static review, **awaiting manual verification**)
Open `/katalog-bibit/kopi-arabika` at 1440 px beside `Detail Produk · Desktop.png`. After pulling this commit refresh Wayfinder (`php artisan wayfinder:generate`, or restart `npm run dev`) so `product` exists in `@/routes`.

| ID | Check | Expected | Status |
|---|---|---|---|
| D-01 | Header/footer, active item | "Katalog Bibit" underlined; "Beranda" not. | Not checked |
| D-02 | Columns | Left/right 588 px, 24 px gap; breadcrumb "Katalog / Perkebunan / Kopi Arabika" (only "Katalog" is a link). | Not checked |
| D-03 | Gallery | 588 × 300 image, radius 24; 4 thumbnails 64 px high, first with Forest border, others empty. | Not checked |
| D-04 | Summary | Overline, h1, Tersedia badge (Leaf), "Rp5.000" with "/ polybag · harga satuan dasar", 48 px buttons. | Not checked |
| D-05 | Actions | "Pesan Sekarang" opens `/pemesanan?produk=<slug>` (disabled only if the order route is missing); WhatsApp button visible/disabled (no contact), icon at the left. | Not checked |
| D-06 | Care-guide card and notes | Light Leaf card (Kopi Arabika only), not clickable; two fulfilment lines with icons. | Not checked |
| D-07 | Spesifikasi / Deskripsi | Cream band; white card with 4 rows and dividers; description with two paragraphs. | Not checked |
| D-08 | Related products | Aren and Mahoni cards, 300 px wide; each opens its own detail. | Not checked |
| D-09 | Other slugs and 404 | `/katalog-bibit/aren` shows Aren with placeholder spec rows and no care card; `/katalog-bibit/unknown` gives 404. | Not checked |
| D-10 | Home/catalog links | Every product card on `/` and `/katalog-bibit` opens the matching product. | Not checked |
| D-11 | Overflow, console, title | No horizontal scroll at 1440/1280/1024; no console errors; title "Bibit Kopi Arabika - …". | Not checked |

## Phase 5E Formulir Pemesanan desktop (implemented by static review, **awaiting manual verification**)
Open `/pemesanan?produk=kopi-arabika` at 1440 px beside both Formulir finals. Refresh Wayfinder first if `order` is missing (`php artisan wayfinder:generate` or restart `npm run dev`). To see the recipient cards and a working WhatsApp button, temporarily add contacts to `publicSite.contacts` in `resources/js/config/public-site.ts` (do not commit real numbers). With this commit the detail page's "Pesan Sekarang" (D-05) and the Homepage CTA become active.

| ID | Check | Expected | Status |
|---|---|---|---|
| F-01 | Header, active item, no floating button | "Katalog Bibit" underlined; no floating WhatsApp even with contacts configured. | Not checked |
| F-02 | Intro band | 81–243 cream, centered 640 px column, breadcrumb "Katalog / Kopi Arabika / Pesan" (first two are links), h1, two-line text. | Not checked |
| F-03 | Fields | Nama (48 px, placeholder, helper), Jenis Bibit select showing "Bibit Kopi Arabika · Rp5.000/polybag", stepper 100 with helper "Perkiraan Rp500.000…". | Not checked |
| F-04 | Product handoff | From `/katalog-bibit/aren` → Pesan Sekarang: the select shows Aren, breadcrumb "Aren"; `/pemesanan` alone shows Kopi Arabika; changing the select updates estimate and breadcrumb. | Not checked |
| F-05 | Stepper | − / + move by 10 between 10 and 200 (provisional), disabled at the ends; helper recalculates (stepper buttons are 44 px round: known conflict with the final's 48 px squares). | Not checked |
| F-06 | Method cards | Stacked cards (radio top-left, store/truck icon top-right, title, description); selected = Light Leaf; arrow keys switch. | Not checked |
| F-07 | Pickup panel | Cream panel: pin, "Lokasi kebun", "Alamat belum tersedia" (from `publicSite`), disabled "Buka di Google Maps", date field with calendar icon at the right, one-line Sky callout. | Not checked |
| F-08 | Delivery panel | Cream panel: "Alamat lengkap pengiriman" 96 px textarea, two-line Sky callout. | Not checked |
| F-09 | State kept | Type an address and pick a date; switch methods back and forth: both values and all other fields are preserved. | Not checked |
| F-10 | Notes, recipients, submit | Notes textarea 96 px; without contacts: "Kirim pesan ke" with two disabled, unselected cards ("Kontak WhatsApp / Belum tersedia") and a disabled green button + footnote; with contacts: two recipient cards (first selected) and a working link whose `wa.me` text contains the filled fields. | Not checked |
| F-11 | Flow | Homepage → Katalog → Detail → Formulir; Homepage "Isi Formulir Pemesanan" opens `/pemesanan`; no dead links. | Not checked |
| F-12 | Existing components | Playground: RadioCard stacked and DatePicker `iconPosition="end"` examples render; existing RadioCard/DatePicker examples unchanged. | Not checked |
| F-13 | Overflow, console | No horizontal scroll at 1440/1280/1024; no console errors; title "Formulir Pemesanan - …". | Not checked |

## Phase 5F Tentang Kami desktop (implemented by static review, **awaiting manual verification**)
Open `/tentang-kami` at 1440 px beside `Profil & Alur Pembibitan · Desktop.png`. Refresh Wayfinder first (`php artisan wayfinder:generate`, or restart `npm run dev`).

| ID | Check | Expected | Status |
|---|---|---|---|
| A-01 | Header, nav | "Profil & Alur" underlined; footer Menu lists "Profil & Alur" as a link. | Not checked |
| A-02 | Intro band | Cream 81–357; text column vertically centered against the 588 × 220 photo; breadcrumb, marker 01, h1, three-line text. | Not checked |
| A-03 | Highlights | Three columns with a Forest left rule: 2007 / 3 tahap / Pulau Jawa. | Not checked |
| A-04 | Process | Marker 02, h2, subtitle, three 120 px labelled slots (no photos), a Line rule and a step under each (16 px circle gap). | Not checked |
| A-05 | Hours panel | Cream 88 px panel: clock, "Jam layanan", "Jam layanan belum tersedia" (no config), "Lihat lokasi kebun" opens `/kontak` (connected in the Kontak commit). | Not checked |
| A-06 | Overflow, console, title | No horizontal scroll; no console errors; title "Profil & Alur Pembibitan - …". | Not checked |

## Phase 5G Galeri & Testimoni desktop (implemented by static review, **awaiting manual verification**)
Open `/galeri` at 1440 px beside `Galeri & Testimoni · Desktop.png`.

| ID | Check | Expected | Status |
|---|---|---|---|
| G-01 | Header, nav | "Galeri" underlined in the header; footer Menu shows "Galeri & Testimoni" as a link. | Not checked |
| G-02 | Intro band | Cream 81–277; breadcrumb, h1, line, four chips with "Semua" selected. | Not checked |
| G-03 | Grid | Six 190 px columns (12 px gaps), 156 px tiles, captions 12 px muted; photos on tiles 1 and 4, others empty Light Leaf. | Not checked |
| G-04 | Filtering | Semai → 1 tile; Polybag → 3; Kegiatan kebun → 2; Semua → 6 (provisional categories). | Not checked |
| G-05 | Testimonials | Light Leaf band; marker 02, h2, three white cards 392 px wide with stars, quote, initials, name, line. | Not checked |
| G-06 | Homepage regression | `/` testimonials unchanged (first two records). | Not checked |
| G-07 | Playground | GalleryCard example renders (with/without photo, long caption). | Not checked |
| G-08 | Overflow, console, title | No horizontal scroll; no console errors; title "Galeri & Testimoni - …". | Not checked |

## Phase 5J Lokasi & Kontak desktop (implemented by static review, **awaiting manual verification**)
Open `/kontak` at 1440 px beside `Lokasi & Kontak · Desktop.png`. To see populated cards, temporarily fill `publicSite` (contacts, a `socialLinks` Instagram entry with `handle`/`href`, `locationName`, `address`, `hours`, `directionsUrl`) without committing real values.

| ID | Check | Expected | Status |
|---|---|---|---|
| C-01 | Header, nav, footer | "Lokasi & Kontak" underlined; footer Menu link works; all other entries except Artikel are links. | Not checked |
| C-02 | Intro and location row | Cream 81–221; map placeholder 592 × 220 with pin and label; Cream card with name, address and hours fallbacks and a disabled "Petunjuk Arah". | Not checked |
| C-03 | Contact cards | Three 78 px cards (WhatsApp ×2, Instagram), arrows, not clickable and showing "belum tersedia" without config. | Not checked |
| C-04 | With config | Cards become links (`wa.me` / Instagram URL, new tab); "Petunjuk Arah" links to `directionsUrl`; floating button appears with a valid contact. | Not checked |
| C-05 | Fulfilment band | Cream band, two white 594 px cards with icon, title, two-line text. | Not checked |
| C-06 | Cross-links | About "Lihat lokasi kebun" opens `/kontak`; order form pickup panel shows "Lokasi kebun / Alamat belum tersedia". | Not checked |
| C-07 | Overflow, console, title | No horizontal scroll; no console errors; title "Lokasi & Kontak - …". | Not checked |

## Phase 5H/5I Articles and Kontak diagnosis (implemented by static review, **awaiting manual verification**)
Required once: `php artisan wayfinder:generate` (or restart `npm run dev`). If `/kontak` still shows Not Found: `php artisan route:clear && php artisan optimize:clear`, restart `composer run dev`, hard-reload, and report the exact URL in the address bar (the static investigation found `/kontak` correct; see `ARCHITECTURE.md` § Kontak "Not Found" investigation).

| ID | Check | Expected | Status |
|---|---|---|---|
| R-01 | `/kontak` from header, mobile menu, footer Menu and About's "Lihat lokasi kebun" | All open the Lokasi & Kontak page; no Not Found; no React key warning in the console. | Not checked |
| R-02 | `/artikel` | Cream intro 81–345 (search + 4 chips), four 288 px cards with 16 px gaps (cards keep their own heights), "Artikel" underlined. | Not checked |
| R-03 | Listing filters | "kopi" → 2 cards; chip "Info aren" → 1; "Info kopi" → 1; no match → one-line message. | Not checked |
| R-04 | Card links | Every card (listing and Homepage) opens its own article. | Not checked |
| R-05 | `/artikel/cara-merawat-bibit-kopi-arabika` | 720 px column: breadcrumb, overline, h1, meta, 720 × 200 cover, lead, h2s, Light Leaf steps box (numbered list), Cream band with a 164 px card, "Lihat Detail Bibit" and disabled "Pesan via WA". "Artikel" underlined. | Not checked |
| R-06 | Other article slugs | e.g. `/artikel/jadwal-penyiraman-bibit-di-musim-kemarau`: heading and cover, "Isi lengkap artikel ini belum tersedia.", no meta, no product band. | Not checked |
| R-07 | `/artikel/unknown` | 404. | Not checked |
| R-08 | Care guide link | Product detail Kopi Arabika: the "Lihat Cara Perawatan Bibit" card opens the care article; other products have no such card. | Not checked |
| R-09 | Full public flow | Click through all six nav entries and the footer Menu; every link works; Katalog Bibit stays active on product detail and order form. | Not checked |
| R-10 | Overflow, console, titles | No horizontal scroll at 1440/1280/1024; no console errors; titles "Artikel & Panduan - …" and "{article title} - …". | Not checked |

## Phase 6 Public Mobile (implemented by static review, **awaiting manual verification**)
Use the browser's responsive mode or the playground frame widths (320/375/390/768/1024/1440). Compare each page at 360–390 px with its mobile final (`final-desain/public/mobile/`) and at 1440 px with the desktop final. Pages: `/`, `/katalog-bibit`, `/katalog-bibit/kopi-arabika`, `/pemesanan` (both methods), `/tentang-kami`, `/galeri`, `/artikel`, `/artikel/cara-merawat-bibit-kopi-arabika`, `/kontak`.

| ID | Check | Expected | Status |
|---|---|---|---|
| M-01 | Shell (every page) | 63 px header with logo + tagline and menu button; menu lists all six destinations with the active one in Forest, closes on link/X/Escape; footer 2 columns; floating button bottom-right (not on the order form). | Not checked |
| M-02 | No horizontal overflow | No horizontal scrollbar at 320, 360, 375, 390, 768, 1024, 1440 on any page (do not hide it with CSS). | Not checked |
| M-03 | Homepage | Hero 600 px with wrapped actions and 3 highlights; 2-column categories and products; stacked steps, article cards, testimonials; CTA buttons stacked. | Not checked |
| M-04 | Katalog | Chips wrap to a second row; "N bibit ditemukan" + Status pill; 2-column grid; callout with auto-width button (disabled). Filtering still works. | Not checked |
| M-05 | Detail Produk | One column; 328 × 300 image, four 76 px thumbnails; wrapped WhatsApp button; specification card then description; related cards 2-up. | Not checked |
| M-06 | Formulir (pickup, delivery) | Fields 48 px; two method cards side by side; panel full width; recipient cards (disabled without contacts); switching methods keeps name, quantity, address, date; date popover fits the viewport at 320. | Not checked |
| M-07 | Tentang Kami | Intro stacked (text then photo); highlights 2 columns; three labelled slots each with a step; hours panel with the button below. | Not checked |
| M-08 | Galeri | Chips wrap; 2-column tiles (156 px); testimonials stacked on Light Leaf; filtering works. | Not checked |
| M-09 | Daftar / Baca Artikel | Single-column cards; reading column with 22 px title, 14 px body, steps box; product CTA keeps the 164 px card beside stacked actions. | Not checked |
| M-10 | Kontak | Map placeholder, location card, three stacked contact cards, two stacked fulfilment cards. | Not checked |
| M-11 | Tablet (provisional) | At 768: 32 px margins, no layout breakage, 4-column product/gallery grids, 2-column article grid. | Not checked |
| M-12 | Desktop regression | Each page at 1440 and 1280 still matches its desktop final (see the lists in § Phase 5x checks and `ARCHITECTURE.md` § Phase 6 "Desktop regression risks"). | Not checked |
| M-13 | Console | No browser console errors or React warnings on any page and width. | Not checked |

## Phase 7A Admin (implemented by static review, **awaiting manual verification**)
Local environment only. Refresh Wayfinder first (`php artisan wayfinder:generate`, or restart `npm run dev`). Inspect at 1440 px beside `final-desain/admin/desktop/`. URLs: `/admin`, `/admin/penjualan/baru`, `/admin/transaksi`; with `APP_ENV` other than `local` all three must return 404.

| ID | Check | Expected | Status |
|---|---|---|---|
| AD-01 | Shell | 248 px sidebar (sticky, own scroll), Cream content with 40 px side padding; groups Ringkasan / Buku kas usaha / Konten website; account card "Pak Sutaryo / Pemilik" without logout; only Dashboard, Catat penjualan and Riwayat transaksi are links, other items look identical but are inert. | Not checked |
| AD-02 | Active state | Dashboard active on `/admin`; Catat penjualan and Riwayat transaksi active on their pages. | Not checked |
| AD-03 | Dashboard layout | Header with two actions (first disabled), four stat cards in a row, "Belum lunas" card (6 rows) beside the 380 px column with ranking bars and two stock rows. | Not checked |
| AD-04 | Dashboard data | Caption "6 transaksi · sisa tagihan Rp12.250.000"; badges DP (Harvest) / Belum Dibayar (Clay); Terbatas / Habis badges. | Not checked |
| AD-05 | Tandai lunas overlay | Click "Tandai lunas" on Bu Rina: 480 px modal over a dark scrim, amounts Rp2.500.000 / Rp1.000.000 / Rp1.500.000, date field (6 Desember 2026, popover works), note field, Batal closes, save disabled; Escape and X close; focus returns to the trigger. | Not checked |
| AD-07 | Catat penjualan | Four numbered cards + 360 px Ringkasan beside them; initial sample (Bu Rina, 300 × Rp5.000 + 100 × Rp8.000 + Rp200.000 = Rp2.500.000; DP Rp1.000.000 → sisa Rp1.500.000); changing a product reprices its row; add/remove rows (last row cannot be removed); switching Ambil/Kirim keeps values (pickup hides address and date); Lunas hides the Harvest box; "Simpan transaksi" disabled; "Batal" and the breadcrumb open Riwayat. | Not checked |
| AD-08 | Riwayat transaksi | Header, tabs (second/third unavailable), search 300 px, chips "Semua · 10 / Belum Dibayar · 2 / DP · 4 / Lunas · 4", month select, table with 8 rows on page 1 and 2 on page 2 (pagination 1–2), badges and "Dibayar …" captions, disabled edit icons; search "darto" → 1 row; chip filters; empty message. | Not checked |
| AD-09 | Navigation flow | Dashboard ↔ Riwayat ↔ Catat penjualan links work; no link leads to a 404; unavailable items are inert; no "Detail Transaksi" exists (no design). | Not checked |
| AD-10 | Non-local environment | With `APP_ENV=production` (scratch copy) the three admin URLs return 404 (do not cache routes in this working copy). | Not checked |
| AD-11 | Pengeluaran | `/admin/pengeluaran`: sidebar item active; tabs (middle active, Laporan inert until the reports commit); summary card with a six-segment bar and legend; six table rows with colored category dots; right panel with seven chips (Polybag selected), date "6 Desember 2026", nominal "Rp" placeholder; save disabled; edit icons disabled. | Not checked |
| AD-12 | Laporan keuangan | `/admin/laporan-keuangan` opens in Bulanan: header with two disabled export buttons; tabs (last active); segments (Mingguan disabled); "November 2026" date select; four stat cards (third Forest); chart with five week groups, week 2 tooltip showing Rp4.650.000 / Rp1.250.000; recap card total Rp16.470.000; weekly table with total row; hover/Tab over bars moves the tooltip. | Not checked |
| AD-13 | Report periods | Harian (7 days, only Sab 5 full color, tooltip), Tahunan (12 months, 0–20 jt axis, quarter table, total Rp149.470.000), Kustom (range button 1 Sep – 30 Nov 2026; popover with presets, Dari/Sampai, Batal/Terapkan; Terapkan changes the label only; chart with three months). | Not checked |
| AD-14 | Buku Kas navigation | Tabs and sidebar switch between Riwayat, Pengeluaran and Laporan; Dashboard "Catat pengeluaran" opens Pengeluaran; no link 404s. | Not checked |
| AD-15 | Sidebar active fix | On every admin page exactly one item is active (Dashboard only on `/admin`; nested pages such as `/admin/katalog-bibit/aren/ubah` keep Katalog bibit); all eight non-dashboard items are links. | Not checked |
| AD-16 | Katalog bibit | `/admin/katalog-bibit`: six rows (Aren Terbatas, Dukuh Masa Semai, Mangklid Habis badges), chips Semua · 6 / Perkebunan · 2 / Kayu · 3 / Buah · 1, status select filters, search, switches toggle, Sky note, "Tambah bibit" disabled; pencil opens the edit page. Public pages now show the same statuses. | Not checked |
| AD-17 | Ubah bibit + delete dialog | `/admin/katalog-bibit/aren/ubah`: filled form (Aren), counter "128 dari 300 karakter", Terbatas selected with its help text, "Tambah" photo opens a chooser and previews, switches, article select; "Hapus bibit ini dari katalog" opens the dialog (480 px, clay icon, Sky callout, disabled "Hapus bibit"); `/admin/katalog-bibit/unknown/ubah` is 404; other products show blank unknown fields. | Not checked |
| AD-18 | Artikel | `/admin/artikel`: six rows with 72 × 52 covers, chips Semua · 6 / Terbit · 4 / Draf · 2, search; "Tulis artikel" opens `/admin/artikel/baru`; pencils disabled. | Not checked |
| AD-19 | Editor | Title counter, toolbar B/I/H2/list/quote format the selection, image button disabled, word count updates, cover "Ganti" previews a chosen image, publish settings, save/publish disabled; no console warning from the editable region. | Not checked |
| AD-20 | Galeri & testimoni | `/admin/galeri`: six photos with captions, three testimonials with switches ("2 dari 3 tampil" updates), "Lihat halaman" opens the public gallery, "Unggah foto"/"Tambah" disabled. | Not checked |
| AD-21 | Pengaturan kontak | `/admin/pengaturan-kontak`: four cards with the sample values, switches work, fields editable, "Simpan perubahan" disabled; the public site is unchanged. | Not checked |
| AD-22 | Laporan Mingguan | Segment "Mingguan" is enabled: 7 day groups, tooltip on Kamis, recap total Rp11.100.000, daily table with negative balances and total Rp6.650.000. | Not checked |
| AD-06 | Console | No console errors or React warnings. | Not checked |

## Phase 8 — Admin mobile checklist (all `Not checked`; static review only)
Inspect at 320, 360, 375, 390, 768 (provisional), 1024 and 1440 px, local environment, base `/admin`. Also run the usual lint/type-check/build yourself (not run in this phase).
| ID | Area | Check | Status |
|---|---|---|---|
| AM-01 | Shell | Below 1024 px: no sidebar, sticky white header per page, bottom nav fixed with Ringkasan / Buku kas / Konten / Akun; content never hidden behind it (scroll to the end of every page); Akun inert. | Not checked |
| AM-02 | Active section | `/admin` → Ringkasan; sales/transaksi/pengeluaran/laporan → Buku kas; katalog (incl. `/ubah`), artikel (incl. `/baru`), galeri, kontak → Konten; sidebar active item unchanged at ≥ 1024. | Not checked |
| AM-03 | Dashboard | `/admin`: brand bar, greeting, 2×2 stats (third Forest), two buttons, three cards; tapping a "Belum lunas" row opens the Tandai lunas sheet (save disabled, Batal/X/Escape close, focus returns). | Not checked |
| AM-04 | Catat penjualan | `/admin/penjualan/baru`: back header, no bottom nav, three cards (Pembeli, Bibit, Penerimaan+Pembayaran), per-item editors, add/remove, Ambil/Kirim, DP field only for DP, sticky total/sisa/Simpan (disabled) never covering fields; resize 1440 ↔ 390 keeps entered values. | Not checked |
| AM-05 | Riwayat | `/admin/transaksi`: tabs, search, scrolling chips, cards with badges, filters/pagination work; unpaid/DP cards open the sheet, paid cards do not. | Not checked |
| AM-06 | Pengeluaran | `/admin/pengeluaran`: summary with stacked bar and vertical legend, "Catat pengeluaran" opens a bottom sheet (provisional) sharing values with the desktop panel; list of six records. | Not checked |
| AM-07 | Laporan | `/admin/laporan-keuangan`: five segments (Hari … Kustom), date text, filters, 2×2 stats with compact amounts, chart readable at 320 px for each period (12 months!), recap list, disabled CSV/PDF; Kustom shows Dari/Sampai pickers and "3 bulan · 91 hari". | Not checked |
| AM-08 | Katalog | `/admin/katalog-bibit`: Konten header + tabs, search, chips, six cards, switches, pencil opens the edit page, Sky note. | Not checked |
| AM-09 | Ubah bibit + sheet | `/admin/katalog-bibit/aren/ubah`: order Foto → Info dasar → Harga → Tampilan; "Hapus" opens the delete sheet; sticky Batal/Simpan; photo chooser previews. | Not checked |
| AM-10 | Artikel | `/admin/artikel`: cards, chips, search; `/admin/artikel/baru`: cover with "Ganti sampul", editor toolbar usable at 320 px, publish card, sticky Simpan draf/Terbitkan (disabled). | Not checked |
| AM-11 | Galeri, Kontak | `/admin/galeri` and `/admin/pengaturan-kontak`: layouts as the finals; long values wrap, no horizontal page scroll; save disabled. | Not checked |
| AM-12 | Login | `/admin/masuk`: composition as the final; Enter or click does nothing; "Masuk" disabled; no network request; "Kembali ke website" opens `/`. | Not checked |
| AM-13 | Desktop regression | At 1440 px every admin page looks as before Phase 8 (AD-01–AD-22), except 16 px card padding below 1024 only and the pickup state unchanged. | Not checked |
| AM-14 | Overflow | No horizontal scroll of the page at 320–1024 px (chips and toolbars scroll locally only). | Not checked |
| AM-15 | Safe area / keyboard | On a device or emulator with a notch/keyboard: bottom nav and action bars respect the safe area; focused inputs are not hidden by the sticky bars. | Not checked |
| AM-16 | Popovers | Date pickers open inside the viewport at 320 px, also inside sheets. | Not checked |
| AM-17 | Keyboard | Tab order, focus rings and Escape work in headers, tabs, chips, sheets. | Not checked |
| AM-18 | Non-local | With `APP_ENV=production` (scratch copy) `/admin/masuk` and all admin URLs return 404. | Not checked |
| AM-19 | Playground | `/dev/components`: "Admin mobile headers…" example renders at 375 px. | Not checked |
| AM-20 | Console | No console errors or React warnings (notably duplicate ids and `aria-*` on hidden markup). | Not checked |

## Phase 8.1 — Final corrections checklist (all `Not checked`; static review only)
| ID | Area | Check | Status |
|---|---|---|---|
| PC-01 | Header desktop | Any public page at 1440 px: circular logo, "DikaFarm" and "Pembibitan Cilongok sejak 2007" under it, nav aligned, "Chat WhatsApp" green but disabled (no contact verified). | Not checked |
| PC-02 | Header mobile | At 360–390 px: logo, name, tagline, menu button; the menu overlay shows the same tagline. | Not checked |
| PC-03 | Footer desktop | Five groups: logo/description/two social icons, Kontak (5 lines), Alamat kebun, Jam layanan, Menu (6 links, far right), Forest Deep band with "© 2026 DikaFarm · Cilongok, Banyumas". Compare with the finals (columns may sit up to ~28 px left of the reference). | Not checked |
| PC-04 | Footer mobile | 2 × 2 columns under the brand block as in the mobile final; text wraps, nothing overflows at 320 px. | Not checked |
| PC-05 | Footer icons | Instagram and WhatsApp icons visible, not focusable, no link. | Not checked |
| PC-06 | Floating WhatsApp | Visible bottom-right (16 px, 32 px from 1024) on the eight public pages that show it, disabled (no navigation, tooltip/name "belum tersedia"); absent on both order pages and on `/admin/*`. | Not checked |
| PC-07 | Contact page | `/kontak`: "Kebun DikaFarm", address, "Buka Senin–Minggu, 07.00–17.00 WIB", three contact cards with the display numbers/handle as plain blocks, "Petunjuk Arah" disabled. | Not checked |
| PC-08 | Order form | `/pemesanan`: recipient cards Pak Sutaryo / Wisnu Handika selectable; "Kirim Pesanan via WhatsApp" still disabled; pickup panel shows the location and address. | Not checked |
| PC-09 | Range popover | `/admin/laporan-keuangan` → Kustom: panel shows heading, presets, Dari "1 Sep 2026" / Sampai "30 Nov 2026" as DikaFarm triggers, Batal, Terapkan; no browser date UI anywhere. | Not checked |
| PC-10 | Range calendars | Each field opens the DikaFarm calendar (Plus Jakarta Sans, Forest selection, Indonesian, Monday first, month arrows); picking a day closes only that calendar, the panel stays open; Escape closes the calendar, then the panel; focus returns to the field. | Not checked |
| PC-11 | Range draft | Presets update the draft; Dari after Sampai disables Terapkan (no swapping); Terapkan commits, trigger shows "1 Sep – 30 Nov 2026"-style text; Batal/Escape/outside click discard; reopening restores the applied range. | Not checked |
| PC-12 | Narrow viewports | At 320 px: panel and calendar stay inside the viewport (cells shrink), mobile report Dari/Sampai calendars navigate across months and years. | Not checked |
| PC-13 | Other date pickers | Catat penjualan, Pengeluaran (panel and sheet), Tandai lunas, Tulis artikel, public order pickup: unchanged look and behaviour. | Not checked |
| PC-14 | Playground | `/dev/components`: "no verified destination" layout frame, floating frames (disabled button in the "none" frame), 320 px date frame, DateRangePopover examples. | Not checked |

## Recorded design conflicts and unresolved specifications (not checks)
Sidebar width 248 (measured) vs 260 (text) · Bottom-nav pill (PDF) vs none (finals) · Menu PDF header without logo mark · Min quantity 1 vs 10–200 · Disabled calendar days 1–6 rule · Missing desktop login and weekly-report designs, `Panel Foto.png` / `Utama.png` ambiguity, missing Akun page · Tablet behavior · Loading/error/empty states · Brand-icon Ink usage. Details: `COMPONENTS.md`, `PAGE_INVENTORY.md`.


## Phase 10 — Backend integration (manual verification, all **Not checked**)

Run the setup commands of `docs/requirements/PHASE_10_CHECKPOINT.md` §6 first. Record results here; do not mark Passed without performing the procedure.

| ID | Procedure | Expected | Status |
|---|---|---|---|
| BE-01 | Open `/admin` logged out; log in with the created administrator; log out (desktop and mobile) | redirect to login, dashboard after login, session ends on logout | Not checked |
| BE-02 | Wrong password 6 times in a minute | generic error, then a throttle message | Not checked |
| BE-03 | Akun: change name; change password (current password required) | success banner; other sessions logged out | Not checked |
| BE-04 | Pengaturan kontak: enter address, hours, Instagram, order rules; add a contact with `0813…`, activate | number normalized to `628…`; contact appears on public header/footer/order form | Not checked |
| BE-05 | Add a contact without a number and try to activate it | refused with a message | Not checked |
| BE-06 | Katalog: create a bibit, upload JPEG/PNG/WebP photos (5 max), reorder, remove; try SVG and a >5 MB file | rules enforced; first photo is the cover | Not checked |
| BE-07 | Set availability terbatas / masa semai / habis and view the public detail and order pages | notice / disabled direct order with WhatsApp inquiry kept | Not checked |
| BE-08 | Archive a product | disappears from admin and public; old sales keep its name | Not checked |
| BE-09 | Catat penjualan: unpaid, DP and Lunas; submit twice quickly | totals computed by the server; one record | Not checked |
| BE-10 | Record a second payment on another date; try to overpay | status DP → Lunas; overpayment rejected | Not checked |
| BE-11 | Void a wrong payment; refund a payment; pay again after a refund | void removes from Kas diterima; refund appears under Pengembalian | Not checked |
| BE-12 | Cancel a paid transaction (void and refund resolutions); correct a paid transaction | cancellation needs resolutions; correction keeps a history entry | Not checked |
| BE-13 | Pengeluaran: create, edit, delete with a reason | list and summary agree; deleted row disappears | Not checked |
| BE-14 | Dashboard vs Laporan for the same month-to-date range | same Omzet, Pengeluaran, Selisih | Not checked |
| BE-15 | Laporan: each period, product and payment filters, custom range error; export CSV and PDF | exports show the same figures as the page | Not checked |
| BE-16 | Compare one real month with the owner's records | figures reconcile | Not checked |
| BE-17 | Write an article with heading, list, quote, image; save draft; publish; view publicly | renders faithfully; drafts/future dates are hidden | Not checked |
| BE-18 | Gallery: upload, reorder, hide; testimonials: add, hide, reorder | public pages follow visibility and order | Not checked |
| BE-19 | Deactivate a second administrator with `dikafarm:deactivate-admin` while signed in elsewhere | locked out | Not checked |
| BE-20 | `APP_ENV=production` dry run: admin routes still require login; `/dev/components` is 404 | as stated | Not checked |
