# Component Inventory

Status legend: V/E/U/C as in `DESIGN_SYSTEM.md`. Priority: P1 = needed by most pages/other components, P2 = several pages, P3 = single-area. Sources are in `ui/design-system/` (DS) unless marked "finals" (seen in `ui/final-desain/`, not specified in DS → specs E/U). Hover/pressed states are **U** for every component unless listed; focus: only dropdown/calendar/popover triggers show a Forest 2 px border (open state), treated as E for focus. Behavior: see `INTERACTIONS.md`.

## Implementation notes (approved Phase 2 decisions; nothing installed yet)

- Foundation per component: Radix primitives for Dropdown (Select/Popover), Popover, Modal/BottomSheet (Dialog), Switch, RadioGroup, Tabs; native HTML for Button, Input/Textarea, Chip (button), SegmentedControl (radio group or buttons), QuantityStepper (buttons + input); React DayPicker for DatePicker/DateRangePopover calendars; Lucide React for icons (map each of the 31 documented icons to a Lucide equivalent; flag any without a match); Recharts for admin charts (Phase 7).
- Variants via plain TS maps + `cn()`; styling only via tokens in `resources/css/app.css` (see `DESIGN_SYSTEM.md` §Implemented tokens).
- Generic props only: QuantityStepper takes `min`/`max`/`step` (the 10–200 step 10 in the PDF is page data, not a default); DatePicker takes configurable disabled-date matchers; no prices, quantities or availability rules inside `components/ui`.

## C-01 — Foundational components (implemented, **not runtime-verified**)

Static review only: no type check, lint, build, browser or visual check was run. Files in `resources/js/components/ui/` (named exports, kebab-case files, `@/` imports). Styling uses tokens only; all hover/pressed states are intentionally omitted (Unspecified). Provisional = implemented for accessibility/function but not in the design references.

### Icons (no wrapper; import directly from `lucide-react`)

`lucide-react@1.90.0` installed. Size 24 px is the Lucide default; the documented 1.75 px stroke is applied globally by `.lucide { stroke-width: 1.75 }` in `resources/css/app.css` (so an explicit `strokeWidth` prop has no effect). Color follows `currentColor` (Ink by default, `text-white` on dark buttons). Do not add a generic Icon wrapper.

| Design icon                                         | Lucide export                                 | Match                           |
| --------------------------------------------------- | --------------------------------------------- | ------------------------------- |
| Lokasi                                              | `MapPin`                                      | close                           |
| Jam                                                 | `Clock`                                       | close                           |
| Cari                                                | `Search`                                      | close                           |
| Filter                                              | `Funnel`                                      | close                           |
| Menu                                                | `Menu`                                        | close                           |
| Tutup                                               | `X`                                           | close                           |
| Panah Kanan / Kembali                               | `ArrowRight` / `ArrowLeft`                    | close                           |
| Chevron Bawah                                       | `ChevronDown`                                 | close                           |
| Bibit                                               | `Sprout`                                      | close                           |
| Kirim                                               | `Truck`                                       | close                           |
| Ambil di Lokasi                                     | `Store`                                       | close                           |
| Kalender                                            | `Calendar`                                    | close                           |
| Bintang                                             | `Star`                                        | close                           |
| Galeri                                              | `ImageIcon` (`Image`)                         | close                           |
| Artikel                                             | `BookOpen`                                    | close                           |
| Dashboard                                           | `LayoutDashboard`                             | close                           |
| Buku Kas                                            | `Wallet`                                      | close                           |
| Laporan                                             | `ChartNoAxesColumn`                           | close                           |
| Tambah                                              | `Plus`                                        | close                           |
| Ubah                                                | `Pencil`                                      | close                           |
| Hapus                                               | `Trash2`                                      | close                           |
| Unduh                                               | `Download`                                    | close                           |
| Centang                                             | `Check`                                       | close                           |
| Info                                                | `Info`                                        | close                           |
| Pengaturan                                          | `SlidersHorizontal`                           | close                           |
| Keluar                                              | `LogOut`                                      | close                           |
| Buah                                                | `Apple`                                       | close                           |
| Pohon                                               | `TreePine`                                    | close                           |
| **WhatsApp**                                        | custom `WhatsAppIcon` (`ui/brand-icons.tsx`)  | official glyph, see Brand icons |
| **Instagram**                                       | custom `InstagramIcon` (`ui/brand-icons.tsx`) | official glyph, see Brand icons |
| Chevron Atas (dropdown open state, not in icon set) | `ChevronUp`                                   | Estimated                       |

**Reconciled inventory (C-01 correction):** 31 documented icons = 29 Lucide mappings (Lokasi, Jam, Cari, Filter, Menu, Tutup, Panah Kanan, Kembali, Chevron Bawah, Bibit, Kirim, Ambil di Lokasi, Kalender, Bintang, Galeri, Artikel, Dashboard, Buku Kas, Laporan, Tambah, Ubah, Hapus, Unduh, Centang, Info, Pengaturan, Keluar, Buah, Pohon) + 2 official brand glyphs (WhatsApp, Instagram). The earlier "28 of 31 mapped, 2 unmatched" was a miscount (28 ≠ 31 − 2); the correct split is 29 + 2.

"Close" = same concept and outline style judged from the icon sheet; no side-by-side visual comparison was done.

### Brand icons — `ui/brand-icons.tsx`

- Exports `WhatsAppIcon` and `InstagramIcon`: filled SVGs (`fill="currentColor"`, no stroke, so the `.lucide` stroke rule does not apply), 24 × 24 by default, `aria-hidden`, standard `svg` props (override size with `className`, e.g. `size-5`). Path data is unmodified from the official files. No icon library was added.
- **Provenance** (downloaded 2026-12-12 from the official pages):
    - WhatsApp: WhatsApp Brand Resource Center (`https://whatsappbrand.com/`), pack `WhatsApp-Brand-Resource-Center.zip`, file `01_Glyph/01_Digital RGB/03_SVG/Digital_Glyph_Black_RGB_2026.svg` (viewBox 720, two paths). White/Green variants exist in the same pack.
    - Instagram: Instagram brand resources (`https://about.meta.com/brand/resources/instagram/`), pack `IG_brand_asset_pack_2023.zip`, file `01 Static Glyph/03 Black Glyph/Instagram_Glyph_Black.svg` (viewBox 1000, one path with the original `translate(-2.5 -2.5)`).
- **Restrictions to respect** (from the Instagram resources page; the WhatsApp page's guideline text could not be extracted as plain text, so its rules must be checked by the owner on the site): Meta owns these trademarks and they may be used only as the guidelines allow; do not alter, recolor beyond the provided variants, combine with other marks, or imply partnership/sponsorship/endorsement; permission is only required for broadcast, out-of-home or print above A4 (not for website use). The glyphs are used only to link to DikaFarm's own WhatsApp/Instagram presence.
- **Deviation to confirm:** the packs ship black/white (WhatsApp also green) variants; the design system's rule is Ink (#20312A) on light and White on dark backgrounds, so `currentColor` can render Ink instead of the official black (#111B21 for WhatsApp). Owner to accept or restrict usage to white/black.
- **Style note:** the design sheet draws these two as thin line icons; the official glyphs are filled shapes of the same outline concept. Not visually compared.

### Button — `ui/button.tsx`, `ui/button-styles.ts`

- Reference: Sistem Visual §04 "Tombol · tinggi 48 · sudut 12".
- Variants: `primary` (Forest fill, white text), `outline` (2 px Forest border, white fill, Forest text — border width Estimated), `accent` (Harvest fill, Forest Deep text — text color Estimated), `whatsapp` (#177E46, white text), `link` (text-only, no padding, Forest). One size: h 48, radius 12, px 24, `text-label`, gap 8.
- States: default, `focus-visible` (2 px outline in the variant color, offset 2 — provisional), `disabled` (50% opacity, not-allowed — provisional). Hover/pressed: Unspecified, none implemented.
- API: `ButtonProps = ComponentProps<'button'> & { variant?: ButtonVariant }`; `type` defaults to `"button"` (provisional safety default). Icons are children, before or after the label. `buttonClassName(variant, className?)` gives the same look to a link element (e.g. Inertia `<Link>`) without changing semantics.
- Example: `<Button variant="whatsapp"><MessageCircle />Pesan via WhatsApp</Button>`; `<Link href="/katalog" className={buttonClassName('primary')}>Lihat Katalog</Link>`.
- Limitations: no loading state, no other sizes (none documented); `link` variant keeps a 48 px height for the touch target.

### Badge — `ui/badge.tsx`

- Reference: Sistem Visual §04 "Badge status" (rendered at full size).
- Anatomy: colored dot + text (dot shown on every documented badge), full radius, `text-badge`, px 12 / py 4 (padding Estimated). **Height (Phase 4C, re-measured on the rendered sheet at 288 dpi):** filled tones have no border and are 24 px high; `neutral` keeps its 1 px Line border and is 26 px.
- Tones (generic, not statuses): `leaf` (Light Leaf/Forest), `harvest` (Harvest Light/Harvest Ink), `sky` (Sky Light/Sky), `clay` (Clay Light/Clay), `neutral` (Cream, Line border, Muted). Documented mapping for the future StatusBadge: Tersedia/Lunas→leaf, Terbatas/DP→harvest, Masa Semai/Disiapkan→sky, Habis/Belum Dibayar→clay, Selesai→neutral (Disiapkan and Selesai read from the rendered sheet; previously Unspecified).
- API: `children: string` (required visible text), `tone?`, plus span attributes. The dot is `aria-hidden`.
- Example: `<Badge tone="clay">Habis</Badge>`.

### Input / Textarea — `ui/input.tsx`, `ui/textarea.tsx`, `ui/field-styles.ts`

- Reference: Sistem Visual §04 "Input formulir" (default and error examples).
- Input: h 48, radius 12, 1 px Line border, px 16, white, `text-body` (size Estimated from rendering), placeholder Muted. Textarea: same look, `py-3`, vertical resize, height from `rows` (min height Unspecified).
- States: default; focus-visible = Forest 2 px (Estimated from open dropdown); invalid = native `aria-invalid` → Clay 2 px border (matches the error example); disabled = Cream background, Muted text, not-allowed (provisional).
- API: `ComponentProps<'input'>` / `ComponentProps<'textarea'>` only; works controlled or uncontrolled and with native forms/Inertia `useForm` (`name`, `value`, `onChange`, `aria-invalid={Boolean(errors.x)}`).
- Field composition (documented pattern, no wrapper component): label `text-label text-content` above (semibold, 14/20); helper `text-caption text-content-muted` below; error `text-caption text-error` replacing helper (e.g. "Isi jumlah bibit minimal 1." is page copy, not a component rule). Link label with `htmlFor`/`id` and helper/error with `aria-describedby`.

### Chip — `ui/chip.tsx`

- Reference: Chip · Interaktif.pdf (measured from the PDF vector data: h 36, full radius).
- Variants/states: unselected (white, Line border, Ink, `font-medium` 500) and selected (Forest fill/border, white text, 600), `selected` prop; focus-visible outline and disabled are provisional. **Weight 500 for the unselected state is Estimated**: the PDF's glyphs are Type 3 outlines, so weight cannot be read from font data; the 300 dpi render shows a medium-looking weight. Weight 500 is now loaded (see C-01 corrections).
- API: `ChipProps = ComponentProps<'button'> & { selected?: boolean; size?: 'default' | 'compact' }`; renders a native `<button type="button" aria-pressed>`. Selection/single-vs-multi logic belongs to the consumer.
- Example: `<Chip selected={category === 'all'} onClick={() => setCategory('all')}>Semua</Chip>`.
- Touch target (Phase 4C, replaces the earlier pseudo-element hit area): the `<button>` is 44 px high in real layout; the visible pill inside it keeps 36 px (`size="compact"` = 32 px, used by DateRangePopover presets), border/fill/focus ring on the pill. Targets therefore never overlap or cover neighbors. Layout consequence: a chip row is 44 px high; in wrapping groups use `gap-x-*` and no vertical gap (pills end up 8 px apart). API change: optional `size?: 'default' | 'compact'` (additive; `className` now lands on the button, not on the pill). Not runtime-verified.

## C-02 — Interactive controls (implemented, **not runtime-verified**)

Static review only (no type check, lint, build, browser, screen-reader or visual check). Files in `resources/js/components/ui/`. Dimensions below were read from the PDFs' vector data (`pdftocairo -svg`); items marked E/provisional were not specified. Hover/pressed/animation: none (Unspecified). Disabled = 50% opacity + `not-allowed` everywhere (provisional). Focus-visible = 2 px Forest outline (provisional, Estimated from the open-dropdown border).

### Switch — `ui/switch.tsx`

- Reference: Sakelar · Interaktif.pdf. **Verified:** track 36 × 20 full radius, knob 16 white with 2 px inset; on = Forest, off = Line (#D8E0D7).
- API: `SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role'>`. Controlled (`checked` + `onChange`) or uncontrolled (`defaultChecked`); `name`/`value` for forms; `disabled`.
- Behavior/a11y: native checkbox with `role="switch"`; Space toggles; native focus. Name it with `aria-label`/`aria-labelledby`/a `<label>` (the component renders no label). No Radix (native element suffices).
- Example: `<Switch aria-label="Tampilkan di katalog" defaultChecked />`.
- Provisional: knob slide has no transition; label placement left to consumers.

### RadioCard — `ui/radio-card.tsx`

- Reference: Radio · Cara Terima.pdf. **Verified:** card 274 × 74, radio 20 px with 10 px dot, selected = Light Leaf fill + Forest border + Forest ring/dot, unselected = white + Line border + Muted ring; title (Label) + caption (Muted).
- API: `RadioCardProps = Omit<ComponentProps<'input'>, 'type' | 'title' | 'children'> & { title: ReactNode; description?: ReactNode; icon?: ReactNode; className? }` (props go to the radio; `className` to the card).
- Behavior/a11y: native radio inside a `<label>`; same `name` = one group, single selection and arrow-key navigation are native; wrap group in `<fieldset><legend>`. Controlled/uncontrolled; forms native. No hardcoded options.
- Example: `<fieldset><legend>Cara terima</legend><RadioCard name="method" value="pickup" title="Ambil di Lokasi" description="Kebun Cilongok" defaultChecked /><RadioCard name="method" value="delivery" title="Kirim ke Alamat" description="Se-Pulau Jawa" /></fieldset>`.
- Provisional: padding 16 + 12 gap (derived from the 74 px height, Estimated); radius `rounded-control` (Estimated); trailing `icon` slot exists because the final designs appear to show icons on the order-form cards (not inspected at full size, Estimated).

### QuantityStepper — `ui/quantity-stepper.tsx`

- Reference: Stepper · Jumlah Bibit.pdf. **Verified:** 44 px round buttons (Light Leaf, Forest −/+), 12 px gap, flexible 44 px-high value field with Line border and 12 px radius, centered bold value. Label ("Jumlah bibit (polybag)") and helper text sit outside the control and are composed by the consumer.
- API: `value: number`, `onChange(value)`, `min?` (default 0), `max?: number | null` (default none = unbounded), `step?` (default 1), `disabled?`, `id`, `name`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, `decrementLabel?` ("Kurangi"), `incrementLabel?` ("Tambah"), plus div attributes. Defaults are technical, not business values; the PDF's 10/200/10 are page data.
- Behavior: controlled only. Buttons call `onChange(clamp(value ± step))`; decrement is disabled at `value <= min`, increment at `value >= max` (matches the PDF: − disabled at 10, + disabled at 200). A value outside [min, max] is displayed unchanged (never modified); the next press moves and clamps. Invalid config (`min > max`, step ≤ 0 or non-finite, NaN bounds) disables both buttons and keyboard stepping. No totals, prices or stock logic.
- a11y: buttons are native with accessible names; the field is an editable `type="number"` input (spinbutton) with ArrowUp/ArrowDown stepping. Typing calls `onChange` with the typed number unclamped (an emptied field reports `NaN`, rendered empty); the consumer validates and shows its own error (`aria-invalid`); `name` submits the value.
- Example: `<QuantityStepper value={qty} min={10} max={200} step={10} onChange={setQty} aria-labelledby="qty-label" />`.
- Provisional: value text `text-h3` bold (Estimated); disabled look = 50% opacity (the PDF shows a paler button; exact color Unspecified); icons Lucide `Minus`/`Plus` at 16 px. **Not decided (kept out of the component):** typing a quantity directly (Unspecified), and the min-1 vs 10–200 business conflict.

### SegmentedControl — `ui/segmented-control.tsx`

- Reference: Segmen · Periode Laporan.pdf. **Verified:** container Light Leaf, 4 px padding, 38 px-high segments, selected = Forest fill with white text, unselected text Muted.
- API: `options: { value; label; disabled? }[]`, `value`, `onChange(value)`, `name?`, `disabled?`, plus div attributes (`aria-label`/`aria-labelledby` required for naming). Controlled only.
- Semantics: value selector, so a native radio group (`role="radiogroup"`, sr-only radios in labels): arrow keys select, Tab enters/leaves. Not a tablist (no panels). Options are consumer-supplied.
- Example: `<SegmentedControl aria-label="Periode" value={period} onChange={setPeriod} options={[{ value: 'day', label: 'Harian' }, …]} />`.
- Provisional: radius 12 for container and segments (Estimated), label `text-label` (the PDF text looks ~13 px; 14 used), overflow on narrow screens Unspecified (`max-w-full`, no scrolling).

### Tabs — `ui/tabs.tsx` (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`)

- Reference: Tab · Buku Kas.pdf. **Verified:** equal-width tabs, selected = Forest semibold with Forest underline, others Muted regular, Line baseline.
- API: Radix Tabs props (`value`/`onValueChange` controlled, `defaultValue` uncontrolled, `disabled` on triggers, `orientation`, `activationMode`); only class names are added.
- Behavior/a11y (Radix): `tablist`/`tab`/`tabpanel` roles with ids and `aria-controls`, roving tabindex, Left/Right/Home/End, Tab moves into the panel. Name the list with `aria-label`.
- Example: `<Tabs defaultValue="riwayat"><TabsList aria-label="Buku kas"><TabsTrigger value="riwayat">Riwayat</TabsTrigger>…</TabsList><TabsContent value="riwayat">…</TabsContent></Tabs>`.
- Provisional: trigger height 44 and 2 px underline (Estimated from the render), unselected uses `text-body` regular; mobile overflow/scroll Unspecified.
- Dependency: `@radix-ui/react-tabs` 1.2.4 — keyboard model, ARIA wiring and focus management are non-trivial to hand-build.

## C-03 — Selection and overlay components (implemented, **not runtime-verified**)

Static review only: no type check, lint, build, browser, screen-reader or visual check. Dimensions were read from the PDFs' vector data. Hover/animation: none (Unspecified). Highlighted option (hover/keyboard) in Select = Cream background (provisional). Focus-visible = 2 px Forest outline/border (provisional). Disabled = 50% opacity (provisional). No animations anywhere.

**Distinctions.** _Select vs action menu:_ the Dropdown references all pick one value from a list (trigger shows the selection, checkmark on the selected row), so they are a **Select** (Radix Select). No document shows an action/command menu, so no Dropdown Menu component was built. _Popover vs modal:_ Popover is non-modal and anchored to a trigger (Select list, calendar, range filter); Modal/BottomSheet are modal Radix Dialogs with a backdrop and focus trap. _Single date vs range:_ DatePicker = one date via Calendar; DateRangePopover = a filter panel with from/to fields (no calendar grid in its reference). _Modal vs BottomSheet:_ same Dialog state and parts, different presentation; no automatic viewport switching.

### Select — `ui/select.tsx`, `ui/trigger-styles.ts`

- Refs: Dropdown · Bulan / Filter Bibit / Jenis Bibit. **Verified:** trigger 48 px high, Line border, 12 radius, chevron-down (24 px icon box), optional leading calendar icon (Bulan only); open = Forest border + panel below (6 px gap, same width, Line border, white); options 42 px high, 2 px apart, 6 px panel padding, selected = Light Leaf fill + checkmark right; Jenis Bibit list fades at the bottom (scrollable list, Estimated).
- API: `SelectProps`: `options: {value,label,disabled?}[]`, `value`/`defaultValue`, `onValueChange`, `placeholder`, `icon`, `name`, `required`, `disabled`, `id`, `aria-*`, `className`. Option values must be non-empty.
- Behavior/a11y (Radix Select): Enter/Space/arrows open, arrows + typeahead move, Enter selects, Escape closes, outside click dismisses, focus returns to the trigger, panel is portaled and collision-aware (`collisionPadding` 16, height capped to available space), hidden native select for form submission.
- Example: `<Select aria-label="Bulan" icon={<Calendar />} options={months} value={month} onValueChange={setMonth} />`.
- Provisional: highlighted-row color, option left padding 12, radius 8 (Estimated), the chevron rotates 180° while open (Phase 4C; Tailwind `group-data-[state=open]` on the Radix trigger state, no extra state, no animation) to match the PDF's up chevron.

### Popover — `ui/popover.tsx`

- Refs: Kalender, Popover · Rentang Kustom (panel look). Exports `Popover`, `PopoverTrigger`, `PopoverClose` (Radix) and `PopoverContent` (portal; default `align="start"`, `sideOffset` 6, `collisionPadding` 16; white, Line border, 12 radius, `shadow-card`).
- Behavior/a11y (Radix): controlled/uncontrolled, Escape and outside click close, focus moves in and returns to the trigger. No content, no configuration object.
- Provisional: panel radius and `shadow-card` (the references show a very faint shadow; Estimated).
- Example: `<Popover><PopoverTrigger asChild><Button>…</Button></PopoverTrigger><PopoverContent>…</PopoverContent></Popover>`.

### Calendar — `ui/calendar.tsx` (React DayPicker)

- Ref: Kalender · Tanggal Ambil. **Verified:** panel 320 wide; month heading "Desember 2026" left-aligned; weekday row Sen–Min (Monday first); day cells 40 × 34 with 6 px row gap; selected day = Forest fill + white text, rounded; disabled days use Line-colored text; no outside days; no navigation controls.
- API: `CalendarProps = DayPickerProps & { showNavigation?: boolean }`. Defaults: Indonesian locale (`react-day-picker/locale` `id`), `weekStartsOn` 1, `showOutsideDays` false, navigation hidden **and disabled** (keyboard month change too) unless `showNavigation`. Disabled dates, mode (single/range/multiple), selection, displayed month (`month`/`defaultMonth`/`onMonthChange`), locale and `timeZone` are plain DayPicker props. No date restriction is built in; the disabled 1–6 in the reference are not interpreted.
- a11y: DayPicker's grid, day labels and arrow/Page/Home/End keys (not audited); focus ring on day buttons (provisional).
- Provisional/unspecified: today marker (none), range-middle color (Light Leaf), navigation button styling, weekday label size (`text-caption`), radius 8 on days (Estimated).
- Example: `<Calendar mode="single" required selected={date} onSelect={setDate} disabled={{ before: minDate }} />`.

### DatePicker — `ui/date-picker.tsx`

- Ref: Kalender · Tanggal Ambil (trigger h 48, 320 wide in the PDF; here full width of its container; three trigger states: placeholder, selected "Senin, 7 Desember 2026", open).
- API: `value?: Date`, `onChange(date: Date)`, `placeholder` ("Pilih tanggal"), `disabled`, `formatDate` (default Indonesian long date via `Intl`), `calendarProps` (everything except mode/selection), `id`, `aria-*`, `className`. Controlled.
- Behavior: Popover + single-mode Calendar (`required`, so a chosen date cannot be unselected); picking a day calls `onChange` and closes; focus returns to the trigger. Dates are local calendar dates; no UTC conversion, no API/database format. The PDF's "Pilih tanggal ambil" text is page copy (pass as `placeholder`).
- Example: `<DatePicker aria-label="Tanggal ambil" value={date} onChange={setDate} placeholder="Pilih tanggal ambil" calendarProps={{ disabled: { before: minDate } }} />`.
- Limitations: no clear action; no text entry; restrictions entirely from the consumer.

### DateRangePopover — `ui/date-range-popover.tsx`, `lib/date.ts`

- Ref: Popover · Rentang Kustom. **Verified:** trigger 44 px high, "1 Sep – 30 Nov 2026" semibold with calendar and chevron; panel 380 wide, 8 px below, 18 px padding; title "Rentang tanggal"; preset chips 32 px high (selected = Forest); "Dari"/"Sampai" fields 40 px high, side by side; "Batal" (outline) and "Terapkan" (primary) 40 px high, side by side. **The reference contains no calendar grid, month count, range highlighting or reset control**, so none were implemented.
- API: `value?: {from,to}`, `onApply(range)`, `presets?: {label, range}[]` (consumer-computed), `min?`, `max?`, labels (`title`, `fromLabel`, `toLabel`, `cancelLabel`, `applyLabel`, `placeholder`, defaults Indonesian), `formatRange`, `disabled`, `id`, `aria-*`, `className`.
- Behavior: draft state is separate from the committed `value`; the draft resets to `value` each time the panel opens; `onApply` fires only on Apply and only for a complete range with from ≤ to (Apply is disabled otherwise); Cancel, Escape and outside click discard the draft; a preset chip is selected when the draft equals its range. Fields are native `<input type="date">` (local dates; `min`/`max` limits only; arbitrary disabled dates are not supported). Its display format follows the browser locale, unlike the PDF's "1 Sep 2026" text — **accepted visual deviation (Phase 4C decision)**: matching it needs either a text overlay on a native field (fragile; hides browser-provided keyboard and picker behavior) or a custom segmented date input (a materially more complex control), so native inputs are retained; how the fields choose dates is Unspecified.
- Reuses Chip (`size="compact"`: 32 px pill inside a 44 px touch target; the chip row uses negative bottom/reduced top margin so panel spacing is unchanged; wrapped preset rows are 12 px apart instead of 8 — Phase 4C), Input, Button, Popover.
- Example: `<DateRangePopover aria-label="Periode" value={range} onApply={setRange} presets={[{ label: '7 hari', range: last7Days }]} />`.

### Dialog parts, Modal and BottomSheet — `ui/dialog.tsx`, `ui/modal.tsx`, `ui/bottom-sheet.tsx`

- Refs: `final-desain/admin/desktop/` Tandai Lunas (modal) and Konfirmasi Hapus (modal); `admin/mobile/` Tandai Lunas (sheet) and Katalog · Konfirmasi Hapus (sheet), viewed at full size.
- Architecture: Radix Dialog once. `dialog.tsx` has the shared, presentation-neutral parts: `Dialog` (root, owns open state), `DialogTrigger`, `DialogClose`, `DialogOverlay`, `DialogTitle` (`text-h2`), `DialogDescription`, `DialogHeader`, `DialogFooter` (right-aligned), `DialogCloseButton` (X, label "Tutup"). `modal.tsx` adds `Modal`/`ModalTrigger` (aliases) and `ModalContent`; `bottom-sheet.tsx` adds `BottomSheet`/`BottomSheetTrigger` and `BottomSheetContent`. A consumer holds one `open` state and renders either content; viewport switching is not implemented.
- **Modal (verified from the PNGs):** width 480, white, radius ≈ 24, padding ≈ 24, title (H2) + muted description, footer buttons right-aligned, optional X at top right (present in Tandai Lunas, absent in Konfirmasi Hapus). Implemented: `w-[calc(100%-2rem)] max-w-120`, `max-h-[calc(100dvh-2rem)]` with scrolling, `rounded-hero`, `p-6`, `shadow-floating` (shadow Estimated).
- **BottomSheet (verified):** full width at the bottom, top corners ≈ 24, 20 px side padding, centered 40 × 4 Line-colored handle near the top, title/description, full-width footer buttons side by side. Implemented with `rounded-t-hero`, `px-5`, `max-h-[90dvh]` (provisional), bottom padding `max(1.25rem, env(safe-area-inset-bottom))`. The handle is decorative: no drag/swipe (Unspecified).
- **Scrim:** sampled pixels of the final designs fit **Forest Deep (#0F3523) at 70%** exactly on all channels over both white and cream backgrounds → **Estimated**, applied as `bg-forest-deep/70`; not added as a design token.
- Behavior/a11y (Radix Dialog): focus trap, focus restoration to the trigger, Escape, outside-click close, scroll lock, `aria-labelledby`/`describedby` from `DialogTitle`/`DialogDescription` (a title is required; give a description or `aria-describedby={undefined}`). Dismissal is configurable via `onEscapeKeyDown` / `onInteractOutside` (`preventDefault()`).
- Example: `<Modal><ModalTrigger asChild><Button>Tandai lunas</Button></ModalTrigger><ModalContent><DialogHeader><DialogTitle>Tandai lunas</DialogTitle><DialogDescription>…</DialogDescription></DialogHeader>…<DialogFooter><DialogClose asChild><Button variant="outline">Batal</Button></DialogClose><Button>Simpan sebagai lunas</Button></DialogFooter></ModalContent></Modal>`.
- Not built (out of scope): confirmation/deletion dialog wrappers, the pink trash icon tile and info callout seen in Konfirmasi Hapus (page content), responsive switching.

## C-04 — Shared application components (implemented, **not runtime-verified**)

Static review only. **Generic UI primitives vs shared components:** `components/ui/*` are DikaFarm-agnostic (no brand, copy or domain); `components/shared/*` carry DikaFarm identity and presentation conventions (the logo, the WhatsApp action, status-label mappings) but still hold no backend dependency, workflow, persistence or authorization logic, and they are built from the `ui` primitives (`Badge`, `buttonClassName`, brand icons). Nothing from `ui` was moved or changed.

### Logo — `shared/logo.tsx`, asset `resources/images/dikafarm-logo.jpg`

- **Asset (found, not generated):** the DikaFarm logo exists only inside the design-system PDFs, as one embedded 1024 × 1024 JPEG (fully opaque, sage-green square with the round logo). It is byte-for-byte the embedded image stream, extracted with `pdfimages -j` from `design-system/Komponen Admin.pdf` (identical pixels are embedded in `Sistem Visual — DikaFarm.pdf` and `Komponen Halaman Publik.pdf`). It was not redrawn, regenerated or taken from a screenshot. The designs show it cropped to a circle, which the component reproduces with `rounded-full`. **Limitations / owner action:** there is no standalone source file (vector or original export), the image is a compressed JPEG, and no dark-background or mark-only variant exists; the owner should confirm this image is the approved logo and supply the master file if available.
- **Verified sizes (PDF vector data):** mark 36 px in the public header (mobile and desktop), 40 px in the footer and the admin sidebar. Name "DikaFarm" Forest, tagline Muted caption (12/18), 12 px gap — mark/text gap and name sizes read from the finals (name 16 px semibold in header, ~18 px in sidebar/footer: Estimated).
- API: `LogoProps = Omit<ComponentProps<'div'>, 'children'> & { size?: 'md' | 'lg'; tagline?: string; tone?: 'default' | 'inverse' }`. `md` = 36 px mark + `text-body-lg` semibold name; `lg` = 40 px mark + `text-h3` name. `tone="inverse"` = white name for the photo panels of the login designs (`Panel Foto.png`, mobile Login) — Estimated from small-scale views. Name text is fixed ("DikaFarm"); the tagline is a prop ("Pembibitan Cilongok sejak 2007", "Panel admin").
- a11y: the image is decorative (`alt=""`); the visible name is the accessible name. Not a link by itself.
- Example: `<Logo tagline="Pembibitan Cilongok sejak 2007" />`, `<Logo size="lg" tagline="Panel admin" />`.
- Not built: mark-only, wordmark-only and dark variants (not documented).

### WhatsAppButton — `shared/whatsapp-button.tsx`, `lib/whatsapp.ts`

- Refs: Sistem Visual §04 (button "Pesan via WhatsApp", green #177E46, white text, icon before the label), Komponen Halaman Publik (header "Chat WhatsApp"). Styling comes from `buttonClassName('whatsapp', className)` (48 px high, 12 radius); the glyph is the official `WhatsAppIcon` (20 px — Estimated; the sheet does not state the icon size inside buttons).
- API: `WhatsAppButtonProps = Omit<ComponentProps<'a'>, 'href' | 'children'> & { phone?: string; message?: string; newTab?: boolean (default true); variant?: ButtonVariant (default 'whatsapp'); icon?: boolean (default true); children: ReactNode }`. `buildWhatsAppUrl(phone, message?)` → `https://wa.me/<digits>[?text=<encoded>]` (click-to-chat format, unchanged; not re-verified against WhatsApp's site). **Input contract (Phase 4C, `lib/whatsapp.ts`):** an optional leading `+`, then 8–15 digits whose first digit is 1–9 (country code first; no country code is guessed, a national `0…` number is invalid), with spaces, `.`, `-`, `(`, `)` allowed as separators; letters or other symbols, a `+` elsewhere, wrong length or empty input are invalid. `normalizeWhatsAppPhone`/`isValidWhatsAppPhone` expose the same rule. **Invalid input:** `buildWhatsAppUrl` returns `undefined`; `WhatsAppButton` renders nothing (previously an href-less anchor); SiteHeader, MobileMenu and FloatingWhatsApp already omit the control/contact. A syntactically valid number is not proven to be registered with WhatsApp, and no telephone-validation library is used.
- Behavior/a11y: a real `<a>`; new tab adds `target="_blank"` and `rel="noopener noreferrer"`; the visible label is the accessible name; keyboard/focus from the Button styles (provisional focus ring). The "opens in a new tab" cue is not announced (no copy was added). Disabled state is not applicable to a link and is not styled.
- Hardcoded: nothing (no number, message, product or order text). Example: `<WhatsAppButton phone={contact.phone} message={`Halo, saya ingin memesan ${product}`}>Pesan via WhatsApp</WhatsAppButton>`.
- Not built: FloatingWhatsApp (C-05). The brand-color question (Ink vs official black) does not affect this button: the glyph is white on the permitted green.

### StatusBadge — `shared/status-badge.tsx`

- API: `<StatusBadge domain="availability" status="Terbatas" />` — `domain: 'availability' | 'payment' | 'order' | 'article'`, `status` typed to the exact labels of that domain (generic), plus other Badge props except `tone`/`children`. Label = visible text. Unknown runtime status → neutral Badge with the raw text (not a success/failure look).
- Presentation only: no enums, lifecycle, transitions, payment/inventory rules or validation. Labels are design evidence, not confirmed backend statuses.

| Domain       | Label         | Tone → colors (Badge)                 | Dot          | Border    | Source                                                                   | Class                                                      |
| ------------ | ------------- | ------------------------------------- | ------------ | --------- | ------------------------------------------------------------------------ | ---------------------------------------------------------- |
| availability | Tersedia      | leaf → Light Leaf / Forest            | Forest       | none      | Sistem Visual §04; admin Katalog bibit list; public Katalog/Detail       | Verified                                                   |
| availability | Terbatas      | harvest → Harvest Light / Harvest Ink | same as text | none      | Sistem Visual §04; admin Katalog bibit, Dashboard "Stok perlu perhatian" | Verified                                                   |
| availability | Masa Semai    | sky → Sky Light / Sky                 | same as text | none      | Sistem Visual §04; admin Katalog bibit                                   | Verified                                                   |
| availability | Habis         | clay → Clay Light / Clay              | same as text | none      | Sistem Visual §04; admin Dashboard                                       | Verified                                                   |
| payment      | Lunas         | leaf                                  | Forest       | none      | Sistem Visual §04; admin Riwayat Transaksi                               | Verified                                                   |
| payment      | DP            | harvest                               | Harvest Ink  | none      | Sistem Visual §04; admin Riwayat, Dashboard                              | Verified                                                   |
| payment      | Belum Dibayar | clay                                  | Clay         | none      | Sistem Visual §04; admin Riwayat, Dashboard                              | Verified                                                   |
| order        | Disiapkan     | sky                                   | Sky          | none      | Sistem Visual §04; admin Riwayat ("Pesanan" column)                      | Verified                                                   |
| order        | Selesai       | neutral → Cream / Muted               | Muted        | 1 px Line | Sistem Visual §04; admin Riwayat                                         | Verified                                                   |
| article      | Terbit        | leaf                                  | Forest       | none      | admin Artikel (desktop + mobile)                                         | Verified (finals only)                                     |
| article      | Draf          | sky                                   | Sky          | none      | admin Mobile · Artikel                                                   | Verified (one reference; desktop list shows only "Terbit") |

Domains are scoped because sky is used for Masa Semai (availability), Disiapkan (order) and Draf (article); equal tones do not imply equal meaning. **Conflict (not resolved):** in `public/desktop/Katalog · Desktop.png` the product-card badges all read "Tersedia" yet are drawn in harvest, sky and clay tones (apparent placeholder text in the mock; the same page also shows leaf). The mapping follows the design-system sheet (label ↔ tone), not those cards. **Ambiguities:** no status badge is documented for orders-in-other-states, article states beyond Terbit/Draf, or public order statuses; nothing was invented. "Tampil/Tidak" next to catalog switches and the filter-chip counts are not badges.

## C-05 — Public website components (implemented, **not runtime-verified**)

Static review only. All in `resources/js/components/public/`; no new dependencies; navigation/destination data is always supplied by the consumer (no routes, URLs, phone numbers, addresses or copy are hardcoded; the only built-in strings are neutral Indonesian aria labels with overrides). Internal links use Inertia's `Link`. Hover and animation: none (Unspecified). Focus ring = 2 px Forest outline (provisional).

**Approved C-04 decisions recorded:** the unchanged JPEG extracted from the design PDF is the approved logo implementation asset (no vector master required, no redrawing); StatusBadge domain mappings stay as documented; the public Katalog badge-color inconsistency is resolved in favor of the design-system mappings (the label drives the tone).

**Inventory reconciliation.** Built: SiteHeader, MobileMenu, SiteFooter (+ `SiteFooterColumn`), FloatingWhatsApp, ProductCard, ArticleCard, TestimonialCard, StepItem, SectionMarker (the last two are listed in `Komponen Halaman Publik.pdf` and in this inventory, so they were included although the batch brief named only the first set). **Deferred: GalleryCard** — gallery tiles (image block 190 px wide ≈ 156 px high, radius 16, 12 px muted caption, a Light Leaf block when there is no image) appear only on the Galeri & Testimoni page (desktop and mobile), not in a design-system PDF and not on Beranda; they are page-specific until a second use exists, so they belong to that page's slicing task. Not built (page sections, not components): hero, category cards, CTA band, stats, breadcrumb.

**Responsive architecture.** One API per component. SiteHeader switches presentation at `lg` (≥1024): below it the logo + MobileMenu button, from it inline navigation + WhatsApp button, both driven by the same `items` array. Tablet (768–1023) has no design: it uses the mobile presentation (Estimated). Cards fill their grid cell, so 2-column mobile and 4/5-column desktop catalogs need no variants. Footer rearranges with grid utilities.

**Container adjustment (existing code, smallest change).** `layout-container` in `resources/css/app.css` now has `max-width: calc(var(--container-page) + 2 * var(--grid-margin))` so the _content_ is 1200 px wide (header/footer logo sits at x = 120 on a 1440 canvas in the references) instead of 1136 px; margins at smaller widths are unchanged. Desktop page margin remains provisional.

### SiteHeader — `public/site-header.tsx`, `public/navigation.ts`

- Refs: Komponen Halaman Publik (mobile 360 × 63, desktop 1440 × 81; logo 36 px; desktop button 187 × 48 at the container's right edge), Beranda/Katalog finals.
- API: `items: NavigationItem[] ({label, href, active?})`, `tagline?`, `homeHref?`, `whatsAppPhone?`, `whatsAppMessage?`, `whatsAppLabel` ("Chat WhatsApp"), `className`.
- Presentation: mobile — logo + hamburger (44 px target), 63 px high; desktop — logo left; nav (`text-label`, 28 px gaps) + WhatsApp button right, 81 px high; both with a Line bottom border (Estimated; the PDF's mobile header looks slightly shadowed). Active item: `aria-current="page"`, Forest text + 2 px underline (underline seen in the Katalog final, not in the component sheet: Estimated).
- a11y: `<header>`, `<nav aria-label="Navigasi utama">` list; WhatsApp action omitted when the phone is missing or has no digits. Not sticky (unspecified).
- Reuses: Logo, WhatsAppButton, MobileMenu, `buildWhatsAppUrl`.
- Example: `<SiteHeader homeHref={home} tagline="Pembibitan Cilongok sejak 2007" items={navItems} whatsAppPhone={contact.phone} />`.

### MobileMenu — `public/mobile-menu.tsx`

- Refs: Menu · Website Mobile.pdf; `Overlay · Menu Mobile.png`. The overlay covers the whole screen, so it is a **modal full-screen dialog** on the shared Radix Dialog (focus trap, Escape, focus return to the menu button, scroll lock), not an inline disclosure.
- API: `items`, `tagline?`, `whatsAppPhone?`, `whatsAppMessage?`, `whatsAppLabel`, `openLabel` ("Buka menu"), `closeLabel` ("Tutup menu"), `title` ("Menu"), `className`.
- Behavior: hamburger opens; an X in the same header position closes; choosing a link closes it (and navigates); list items 60 px high with Line dividers, semibold `text-body-lg`; full-width WhatsApp button at the bottom. No animation, swipe or outside-click area (full screen).
- **Conflict:** the Menu PDF's header shows only the name and tagline (no logo mark) while the component sheet and finals show the mark; the shared Logo (with mark) is used. The active item style (Forest text, `aria-current`) is not documented: provisional.
- Example: rendered inside SiteHeader; standalone `<MobileMenu items={navItems} className="lg:hidden" />`.

### SiteFooter and SiteFooterColumn — `public/site-footer.tsx`

- Refs: Komponen Halaman Publik (mobile and desktop footers), Beranda desktop final. **Verified:** Cream area with Line top border; logo 40 px; blurb; 40 px Forest circular social buttons with a 8 px gap; columns with a title and muted lines (line pitch 22 px); Forest Deep copyright band 50 px high, centered white caption.
- API: `SiteFooter({ description?, socialLinks?: {label, href?, icon}[], copyright, children, ...footer props })`; `SiteFooterColumn({ title, children })`. The consumer supplies the columns' lines/links (contact, address, hours, menu), the social URLs and the copyright string. Social links without an `href` are not rendered; they open in a new tab with `rel="noopener noreferrer"`.
- Responsive: mobile = brand block, then 2 columns × n rows; desktop (`lg`) = 12-column grid, brand 4 columns, link columns 2 columns each (column proportions Estimated). Padding top 40/56 px (mobile/desktop) and the heading size are Estimated from the references.
- a11y: `<footer>`, column titles are `h2` (adjust if the page's heading outline requires), social links have `aria-label`s.
- Example: `<SiteFooter description="…" socialLinks={[{ label: 'Instagram', href: ig, icon: <InstagramIcon className="size-5" /> }]} copyright="© 2026 DikaFarm · Cilongok, Banyumas"><SiteFooterColumn title="Kontak">…</SiteFooterColumn></SiteFooter>`.

### FloatingWhatsApp — `public/floating-whatsapp.tsx`

- Refs: Sistem Visual §04 ("Tombol WhatsApp mengambang": bottom right, 16 px from the edge, always visible on public pages, tap → choose the chat destination); Beranda and Katalog finals. **Verified:** 56 × 56 green (#177E46) circle, white glyph, 16 px from the right edge on mobile.
- API: `contacts: {label, phone, description?}[]`, `message?`, `label` ("Chat WhatsApp", the accessible name), `className`. **Deviation from the batch brief (single `phone`):** the design system documents a chooser between two contacts, so several valid contacts open a small Popover list of chat anchors; exactly one valid contact is a plain anchor; none renders nothing. Contact data stays with the app.
- Details: `fixed`, `right-4`, `bottom: max(1rem, env(safe-area-inset-bottom))`, `z-40` (below dialogs); desktop `lg:right-8` (Estimated from the Beranda desktop final; bottom offset and the chooser's look — Popover above the button, name + optional description — are Estimated). Shadow `shadow-floating` (Estimated: the design system lists it for floating elements). Glyph 28 px (Estimated). Official brand glyph, white on the permitted green.
- a11y: icon-only button/anchor with `aria-label`; chooser entries are real anchors. Visible at all times (no scroll rule specified). **Unresolved:** overlap with in-page content, forms or the bottom sheet's actions (the finals show it over cards; z-index sits below Dialog overlays).
- Example: `<FloatingWhatsApp contacts={[{ label: 'Pak Sutaryo', phone: p1, description: d1 }, { label: 'Wisnu Handika', phone: p2 }]} message={msg} />`.

### ProductCard — `public/product-card.tsx`

- Refs: Sistem Visual §04 "Kartu produk (mobile, 2 kolom)" (164 × 270: image 162 × 140, border Line, radius 16, 12 px body padding), Katalog desktop/mobile and Beranda finals. Same card on mobile and desktop; **image height is fixed at 140 px** (not a ratio), width fills the cell.
- API: `href`, `imageSrc`, `imageAlt`, `category`, `name`, `price` (preformatted), `availability` (typed to the four availability labels), `className`. The whole card is one link (no nested interactive elements); the badge is the C-04 StatusBadge (availability domain).
- Typography: category overline (Leaf, caps), name and price `text-label` (Ink / Forest) — sizes Estimated from the finals (the sheet gives no type spec for the card). No shadow (the references show border only).
- Not included: price formatting, stock rules, cart/order actions, filtering. Example: `<ProductCard href={url} imageSrc={src} imageAlt="Bibit Kopi Arabika" category="Perkebunan" name="Bibit Kopi Arabika" price="Rp5.000 / polybag" availability="Tersedia" />`.

### ArticleCard — `public/article-card.tsx`

- Refs: Komponen Halaman Publik (300 × 372, image 298 × 160), Daftar Artikel and Beranda finals. Image height 160 px; body padding 16 (Estimated); overline (Leaf), title `text-h3`, excerpt `text-body` muted, arrow action in Forest. The designs show **no date** on the card, so none is supported.
- API: `href`, `imageSrc`, `imageAlt`, `category`, `title`, `excerpt`, `actionLabel` (required: no default copy invented), `className`. Whole card is one link; no heading element is rendered because the heading level depends on the page.
- Example: `<ArticleCard href={url} imageSrc={src} imageAlt="" category="Panduan perawatan" title="…" excerpt="…" actionLabel="Baca panduan" />`.

### TestimonialCard — `public/testimonial-card.tsx`

- Refs: Komponen Halaman Publik (300 × 192, padding 20, 40 px avatar), Beranda and Galeri & Testimoni finals. API: `quote`, `name`, `description?`, `rating?` (1–5; stars omitted when absent), `initials?` (default from the name), `ratingLabel?`, `className`. Default background Cream (sheet and Beranda); the Galeri final places white cards on a Light Leaf section → pass `className="bg-surface"`.
- Semantics: `<figure>`/`<blockquote>`/`<figcaption>`; stars are an `img` role with a label ("Peringkat n dari 5"). Stars are Lucide `Star` filled in Harvest Ink at 14 px (Estimated; the designs use a text glyph). No names, photos, quotes or ratings are supplied by the component.
- Example: `<TestimonialCard rating={5} quote="…" name="…" description="Petani kopi · Purwokerto" />`.

### StepItem and SectionMarker — `public/step-item.tsx`, `public/section-marker.tsx`

- Refs: Komponen Halaman Publik; Beranda ("Alur pembibitan", "01 KATEGORI BIBIT"). StepItem: 36 px Light Leaf circle + number, title `text-h3`, description muted. SectionMarker: 28 × 24 Forest tile with a white bold number + Forest overline (tile radius 4 and overline color Estimated).
- API: `StepItem({ number, title, description })`; `SectionMarker({ number, children })`. Decorative parts are `aria-hidden`.

### Missing assets and limitations (C-05)

No product, article, testimonial or gallery imagery exists in the repository (the photographs appear only inside the design images and were not extracted); cards take `imageSrc` from the consumer. Instagram URL, phone numbers, address and hours are consumer data. The public Katalog badge inconsistency follows the approved rule above.

## C-06 — Administrative components (implemented, **not runtime-verified**)

Static review only. All in `resources/js/components/admin/`; no dependencies added. Navigation data is supplied by the consumer: no routes, `href="#"` placeholders, permission filtering, user model or logout request exists. Internal links use Inertia `Link`. Hover/animation: none (Unspecified). Focus ring = 2 px Forest outline (provisional). Tablet admin behavior is **Unspecified**: `StatCard` uses the compact (mobile) presentation below `lg`; the sidebar/bottom-nav switch belongs to the future AdminLayout.

**Approved C-05 decisions recorded:** TestimonialCard, StepItem and SectionMarker approved (documented in the design system); GalleryCard stays deferred to the Galeri page slicing; the multi-contact FloatingWhatsApp is approved; missing/invalid WhatsApp destinations never produce a misleading interactive control; the public header's tablet presentation stays provisional; the 1200 px content-container correction is approved pending visual verification; MobileMenu keeps the complete Logo; the Badge height discrepancy stays in the Phase 4 backlog; missing product/article/testimonial/gallery imagery stays documented.

**Navigation architecture.** One item type for both presentations: `AdminNavigationItem { label, href, icon, active? }` and `AdminNavigationGroup { title?, items }` in `admin/navigation.ts`. It is separate from the public `NavigationItem` (which has no icon and no groups), so the two were not merged. Desktop and mobile expose different subsets, as documented:

| Presentation                         | Destinations (verified from the references)                       | Icons (Lucide mapping)                                     |
| ------------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------------- |
| AdminSidebar, group "Ringkasan"      | Dashboard                                                         | `LayoutDashboard`                                          |
| AdminSidebar, group "Buku kas usaha" | Catat penjualan, Riwayat transaksi, Pengeluaran, Laporan keuangan | `Plus`, `Wallet`, `Download`, `ChartNoAxesColumn`          |
| AdminSidebar, group "Konten website" | Katalog bibit, Artikel, Galeri & testimoni, Pengaturan kontak     | `Sprout`, `BookOpen`, `ImageIcon`, `SlidersHorizontal`     |
| AdminBottomNav (4 items)             | Ringkasan, Buku kas, Konten, Akun                                 | `LayoutDashboard`, `Wallet`, `Sprout`, `SlidersHorizontal` |

The bottom navigation uses section-level destinations (the sub-pages are reached through tab rows on the pages), so it is not a subset of the sidebar list. "Akun" is a documented bottom-nav item with **no page design**: it is only a configurable item; no account page, route or interaction was created. No secondary navigation, More menu or overlay is documented.

### AdminSidebar — `admin/admin-sidebar.tsx`

- Refs: `Komponen Admin.pdf` (sidebar, nav-item states, user card), desktop finals (`Admin · Dashboard.png` and the other `Admin · …` desktop pages), `Sistem Visual — DikaFarm.pdf` §03 text.
- **Width — Conflicting:** `Sistem Visual` states "admin: sidebar 260 + konten" (and Phase 2 tokenized 260), but `Komponen Admin.pdf` draws the sidebar 248 px wide and every desktop final measures 248 px including its 1 px right border. 248 is used (two measured sources against one text line) and `--container-sidebar` changed from 16.25rem to 15.5rem; resolve with the owner if 260 was intended.
- **Verified (Komponen Admin + finals):** white background with a Line right border; logo block (logo 40 px, name + "Panel admin" caption, 24 px padding); section overlines "RINGKASAN", "BUKU KAS USAHA", "KONTEN WEBSITE" (caps, Muted); items 48 px high, 4 px apart, 16 px inset, icon + 8 px gap + label (item width 215 of 248); active item = Light Leaf fill, Forest semibold text; account card at the bottom (Cream, 36 px Forest avatar with initials, name, role, logout icon).
- API: `groups: {title?, items}[]`, `tagline?`, `homeHref?`, `accountName?`, `accountRole?`, `accountInitials?`, `onLogout?`, `logoutLabel` ("Keluar"), `navigationLabel` ("Navigasi admin"), `className`. The account card shows when `accountName` is given; the avatar needs `accountInitials`; the logout icon button renders only with `onLogout` (no request is made).
- Behavior: `<aside>` + `<nav aria-label>`; each titled group is a list labelled by its overline; active item has `aria-current="page"`; the nav area scrolls when taller than the sidebar (give it a height, e.g. `h-screen`, from the layout). No collapse, icon-only mode, submenus, counters or animation (none documented).
- Reuses: Logo (`size="lg"`, `tagline`), Lucide icons supplied by the consumer. Estimated: item radius (`rounded-control`), icon size (24 px default), inactive text color (Ink), overline tracking.
- Example: `<AdminSidebar tagline="Panel admin" groups={groups} accountName="…" accountRole="…" accountInitials="…" onLogout={handleLogout} />`.

### AdminBottomNav — `admin/admin-bottom-nav.tsx`

- Refs: `Navigasi Bawah · Admin Mobile.pdf`; mobile finals (e.g. `Admin Mobile · Ringkasan.png`, `Riwayat Transaksi`, `Artikel`).
- **Conflict (active state):** the PDF draws the active item with a 56 × 32 Light Leaf pill behind the icon and Forest icon/label; the mobile finals show only Forest icon and label with no pill (inactive icons also look Muted there, Ink in the PDF). The design-system PDF is followed (pill; Ink icons, Muted labels).
- API: `items: AdminNavigationItem[]`, `label` ("Navigasi admin"), `className`. Layout: white bar, 1 px Line top border, equal-width items (`flex-1 min-w-0`), 24 px icon, 12 px label (truncates on narrow screens), item ≥ 56 px high, 12 px top padding, bottom padding `max(0.75rem, env(safe-area-inset-bottom))`. The PDF bar is 91 px high (includes a bottom allowance: Estimated). It is not `fixed`; placement belongs to AdminLayout.
- a11y: `<nav aria-label>`, links with `aria-current="page"`, whole item is the touch target (≥ 44 px).
- Example: `<AdminBottomNav items={[{ label: 'Ringkasan', href: …, icon: <LayoutDashboard />, active: true }, …]} />`.

### StatCard — `admin/stat-card.tsx`

- Refs: `Komponen Admin.pdf` (270 × 156, 20 px padding, 36 px icon tile), desktop Dashboard and Laporan Keuangan finals (default and Forest "highlight" cards), `Admin Mobile · Ringkasan.png` / report finals (compact cards without icons). Same semantic card in both → one component.
- API: `label`, `value` (presentation-ready string), `description?`, `icon?`, `tone?: 'default' | 'highlight'`, div attributes. No trend arrow or comparison fields (the "Naik 12% dari November" line is plain caption text), no formatting, no calculations, no data fetching.
- Presentation: `lg` and up — 20 px padding, label `text-body` Muted, 36 px Light Leaf icon tile (Forest icon), value `text-h1` bold, caption note; below `lg` — 16 px padding, caption label, `text-body-lg` bold value, no icon (as in the mobile finals; sizes Estimated), the card fills its grid cell. Highlight: Forest fill, Light Leaf label/note, white value, Forest Deep icon tile. Radius 16, Line border, no shadow. Long values wrap (`break-words`).
- Example: `<StatCard label="Pemasukan bulan ini" value="Rp18.450.000" description="Naik 12% dari November" icon={<Wallet />} />`.
- Limitations: fixed 156 px height is not enforced (grids equalize heights); example numbers in the designs imply no metric definitions.

### Phase 3 component inventory reconciliation (final)

Classification of every component documented in the design-system PDFs and the inventory (`Implemented` / `Deferred to page slicing` / `Blocked by missing spec` / `Not an independent component`):

| Item                                                                                                                     | Status                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button, Badge, Input, Textarea, Chip, icon mapping + brand icons                                                         | Implemented (C-01 + corrections)                                                                                                                                                                                                                         |
| Switch, RadioCard, QuantityStepper, SegmentedControl, Tabs                                                               | Implemented (C-02)                                                                                                                                                                                                                                       |
| Select, Popover, Calendar, DatePicker, DateRangePopover, Modal, BottomSheet (+ Dialog parts)                             | Implemented (C-03)                                                                                                                                                                                                                                       |
| Logo, WhatsAppButton, StatusBadge                                                                                        | Implemented (C-04)                                                                                                                                                                                                                                       |
| SiteHeader, MobileMenu, SiteFooter, FloatingWhatsApp, ProductCard, ArticleCard, TestimonialCard, StepItem, SectionMarker | Implemented (C-05)                                                                                                                                                                                                                                       |
| AdminSidebar, AdminBottomNav, StatCard                                                                                   | Implemented (C-06)                                                                                                                                                                                                                                       |
| GalleryCard                                                                                                              | **Implemented in Phase 5G** (`public/gallery-card.tsx`): `imageSrc?`, `imageAlt`, `caption`, `className`; 156 px image block (radius 16) or a Light Leaf block, 12 px muted caption; static (no lightbox/hover). Playground example in the C-05 section. |
| Breadcrumb, hero, category cards, stats band, CTA band, spec table, gallery grid (public)                                | Not independent reusable components (page sections); deferred to page slicing                                                                                                                                                                            |
| PriceDisplay / date formatting (shared)                                                                                  | Not applicable as a component: `lib/date.ts` has date helpers; price strings are formatted by the consumer until repeated use justifies a utility                                                                                                        |
| Admin page header, filter bar, form sections, photo upload (admin)                                                       | Deferred to page slicing (finals only, composed from existing primitives)                                                                                                                                                                                |
| Data table / list rows, pagination, checkbox, progress/stacked bar, charts, rich-text toolbar/editor, toast              | Blocked by missing design-system specifications (finals only); charts also by the deferred Recharts decision. Decide per feature at Phase 7/8                                                                                                            |
| Info/alert callout (sky box on Konfirmasi Hapus, Katalog "Butuh rekomendasi?", Ubah Bibit)                               | **Implemented as `Callout` (Phase 3 follow-up)**; originally a gap candidate: recurring in public and admin finals, no design-system spec; needs an authorization decision                                                                               |
| Desktop login form, weekly report, account page                                                                          | Blocked by missing designs (not components; page-level)                                                                                                                                                                                                  |

**Phase 3 completion status:** implementation-complete for every component documented in the design-system PDFs and this inventory; finals-only patterns above are deferred or blocked as classified. **Not runtime-verified**; verification is Phase 4.

## PublicLayout (Phase 5A; implemented, **awaiting manual verification**) — `layouts/public-layout.tsx`

Shared public shell, not a UI component: composes SiteHeader (+ MobileMenu), `main`, SiteFooter/SiteFooterColumn and FloatingWhatsApp with no changes to them. Props: `children`, `navigation?`, `site?`, `currentPath?`. Configuration in `config/public-navigation.ts` and `config/public-site.ts`. Usage:

```tsx
export default function Katalog() {
    return (
        <>
            <Head title="Katalog Bibit" />
            <section className="layout-container py-12">…</section>
        </>
    );
}
Katalog.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
```

Full description, limitations and deferred decisions: `ARCHITECTURE.md` § Phase 5A.

**Phase 7C additions (admin, justified by repeated use in the catalog, articles, gallery and contact-settings pages):** `admin/admin-field.tsx` (`AdminField` label + control + helper; `AdminToggleRow` title/description + `Switch`), `admin/admin-list-toolbar.tsx` (search + chips with counts + trailing control), `admin/admin-edit-action.tsx` (edit pencil as link or disabled button). Feature components live in `admin/catalog|articles|gallery|contact/`. Not abstracted: photo pickers (two different behaviors), confirmation dialogs (one use), pagination (one use). No playground examples were added for these three feature-bound helpers.

**Phase 7A adjustment:** `QuantityStepper` gained `variant?: 'round' | 'square'` (default `round`, unchanged). `square` = 48 px rounded-square buttons, 48 px field, 8 px gap, as drawn in both Formulir Pemesanan finals (verified on the desktop and mobile references); behavior and constraints are identical. The order form uses it; a playground example was added.

**Phase 5E adjustments (additive; defaults unchanged):** `RadioCard` `layout?: 'inline' | 'stacked'` (stacked = radio and icon in a top row, text below; selection styling uses `group-has-checked` so it works with the nested radio visual). `DatePicker` `iconPosition?: 'start' | 'end'` (`end` = calendar icon on the right, no chevron). `PublicLayout` `showFloatingWhatsApp` (default true). Playground examples were added for the first two.

**Phase 5C.1 adjustment (supersedes the Phase 4C "renders nothing" rule for inline buttons):** `WhatsAppButton` with a missing or invalid `phone` now renders the same button as a native `disabled` `<button type="button">` (no `href`, not focusable, cannot navigate or open a tab; same variant, label, icon and size; `disabled:opacity-80` instead of the Button default 50 %; an sr-only ", belum tersedia" is appended to its name). New additive props `variant` and `icon` let the Homepage hero use the outline, icon-less look. SiteHeader and MobileMenu no longer hide the button themselves; Homepage hero, Homepage CTA and CatalogCallout render it unconditionally. **Inline vs floating:** `FloatingWhatsApp` is unchanged and still renders nothing without a valid contact (an icon-only fixed circle has no composition to preserve). Affected pages: all public pages through the header and mobile menu; Homepage (hero, CTA); Katalog Bibit (callout). Production contacts remain unconfirmed, so every inline WhatsApp button currently shows disabled.

**Phase 5C adjustment:** `Select` accepts `showChevron` (default true); only the Katalog "Status" filter hides it. Everything else is reused as is (Input, Chip, ProductCard, WhatsAppButton).

**Phase 5B adjustment:** `ProductCard` and `ArticleCard` accept an optional `href`; without it they render a plain `div` (no link, no focus ring) so a card for a not-yet-existing destination is not a dead link. With `href` nothing changed. Homepage-specific pieces live in `components/public/home/` (see `ARCHITECTURE.md` § Phase 5B) and are not reusable components.

## Playground

Every component and the foundation tokens can be inspected at `/dev/components` (local environment only; see `ARCHITECTURE.md` § Phase 4 playground). Manual verification is tracked in `COMPONENT_VERIFICATION.md`.

## Callout (Phase 3 follow-up; implemented, **not runtime-verified**) — `ui/callout.tsx`

- Refs (no standalone specification exists; everything below is read from finals at full size): `public/desktop/Formulir Pemesanan · Kirim ke Alamat · Desktop.png` (and the mobile order-form variants; icon + text), `admin/desktop/Admin · Katalog Bibit · Konfirmasi Hapus (modal).png` and `admin/mobile/Admin Mobile · Katalog · Konfirmasi Hapus (sheet).png` (title + text, no icon), `public/desktop/Katalog · Desktop.png` ("Butuh rekomendasi?" box: the same Sky panel with a title, body and a button — the button/section layout is page content, not part of the component).
- API: `CalloutProps = Omit<ComponentProps<'div'>, 'title'> & { title?: string; showIcon?: boolean; children: ReactNode }`. No variants: only the Sky (info) tone appears in the references.
- Look: `bg-info-soft` (Sky Light #E1ECF5), text Sky (#2B6491), radius 12 (`rounded-control`), padding 16, 12 px gap, Lucide `Info` (documented "Info" icon, 20 px), title `text-label` (semibold), body `text-caption` (12/18). **Estimated** (read from renders, not specified): padding, radius, icon size, type sizes, `gap`. **Provisional:** body color equals the title color (the Katalog box uses Ink body text in a page-level variant not implemented).
- Semantics: static informational content gets no role. For content that appears dynamically pass `role="status"` or `role="alert"` as a normal div attribute; the component never adds `aria-live` itself. It is not a toast or notification system and holds no business message.
- Example: `<Callout showIcon>Ongkos kirim dihitung dan disepakati lewat WhatsApp.</Callout>`; `<Callout title="Cuma ingin menyembunyikan sementara?">Matikan "Tampil di katalog"…</Callout>`.
- Limitations: no warning/success/error tones exist in the designs and none were invented; no close button; long unbroken text wraps (`min-w-0`) but overflow was not inspected.

### C-01 corrections (post-C-01)

1. Font weight 500 added to the Plus Jakarta Sans config in `vite.config.ts` (Bunny serves `plus-jakarta-sans` 500 — checked in the Bunny CSS API); used only by the unselected Chip.
2. Chip hit area extended to 44 px without changing its 36 px visual height.
3. Icon inventory reconciled (29 Lucide + 2 brand glyphs) and brand icons added from official assets.

## ui/ (primitives)

| Component                                                                          | Variants / states                                                                                                                                                           | Key props                                                     | Deps                   | Source                                        | Pri                          |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------- | --------------------------------------------- | ---------------------------- |
| Button _(C-01 done)_                                                               | primary (Forest), outline, accent (Harvest, dark bg), whatsapp (#177E46, icon), text-link ("Selengkapnya →"); h48 r12; disabled U; destructive "Hapus bibit" (Clay, finals) | `variant`, `iconStart`, `iconEnd`, `asChild/href`, `disabled` | Icon                   | Sistem Visual §04                             | P1                           |
| Badge _(C-01 done)_                                                                | Tersedia, Terbatas, Masa Semai, Habis, Lunas, DP, Belum Dibayar, Disiapkan, Selesai; always text                                                                            | `tone`, children                                              | –                      | Sistem Visual §04                             | P1                           |
| Icon set _(C-01 mapping done)_                                                     | 31 icons, 24 px/1.75 stroke                                                                                                                                                 | `name`, `size`                                                | decision #2            | Sistem Visual §05                             | P1                           |
| Input / Textarea _(C-01 done)_                                                     | default, focus E, error (Clay text), helper text, placeholder, label above                                                                                                  | `label`, `helper`, `error`, standard input props              | –                      | Sistem Visual §04; finals                     | P1                           |
| Chip _(C-01 done)_                                                                 | selected (Forest fill, white text), default (outline Line); full radius                                                                                                     | `selected`, `onClick`                                         | –                      | Chip · Interaktif                             | P1                           |
| Dropdown / Select _(C-03 done)_                                                    | closed, open (Forest border, chevron up, panel), item selected (Light Leaf + check); optional leading icon                                                                  | `options`, `value`, `onChange`, `icon`, `placeholder`         | Icon, Popover behavior | Dropdown · Bulan / Filter Bibit / Jenis Bibit | P1                           |
| Switch _(C-02 done)_                                                               | on (Forest), off (light grey-green), white knob                                                                                                                             | `checked`, `onChange`, `label`                                | –                      | Sakelar · Interaktif                          | P2                           |
| RadioCard _(C-02 done)_                                                            | selected (Light Leaf bg + Forest border + dot), unselected (Line border); title + caption                                                                                   | `value`, `title`, `description` in a `RadioGroup`             | –                      | Radio · Cara Terima                           | P2                           |
| QuantityStepper _(C-02 done)_                                                      | −/+ round buttons (Light Leaf), centered value in bordered field, disabled at min/max; label + helper below                                                                 | `value`, `min`, `max`, `step`, `onChange`, `label`, `helper`  | –                      | Stepper · Jumlah Bibit                        | P2                           |
| SegmentedControl _(C-02 done)_                                                     | container Light Leaf, selected Forest fill white text                                                                                                                       | `options`, `value`                                            | –                      | Segmen · Periode Laporan                      | P2                           |
| Tabs _(C-02 done)_                                                                 | underline tabs: selected Forest semibold + Forest underline, others Muted, base Line                                                                                        | `tabs`, `value`                                               | –                      | Tab · Buku Kas                                | P2                           |
| DatePicker + Calendar _(C-03 done)_                                                | trigger placeholder/selected; month grid Mon–Sun; selected day Forest fill; unavailable days grey                                                                           | `value`, `onChange`, `minDate`, `placeholder`                 | Dropdown trigger, Icon | Kalender · Tanggal Ambil                      | P2                           |
| DateRangePopover _(C-03 done)_                                                     | title, preset Chips, Dari/Sampai fields, Batal/Terapkan                                                                                                                     | `value`, `onApply`, `presets`                                 | Chip, Input, Button    | Popover · Rentang Kustom                      | P3                           |
| Modal / BottomSheet _(C-03 done)_                                                  | desktop centered modal, mobile bottom sheet with grab handle & close; dark scrim                                                                                            | `open`, `onClose`, title, children                            | Button                 | finals only (Tandai Lunas, Hapus) — U         | P2                           |
| Table, Pagination, Checkbox, Rich-text toolbar, Progress/stacked bar, Chart, Toast | seen in finals, no DS spec                                                                                                                                                  | –                                                             | –                      | finals — U                                    | P3 (decide in Phase 3 scope) |

## shared/

| Component                      | Purpose                                            | Notes                                                                          | Source                                  | Pri |
| ------------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------- | --- |
| Logo _(C-04 done)_             | Round logo + "DikaFarm" + tagline                  | Asset file U                                                                   | Komponen Halaman Publik, Komponen Admin | P1  |
| WhatsAppButton _(C-04 done)_   | Button whatsapp variant bound to a contact         | Two contacts: Pak Sutaryo 0813 2735 7697, Wisnu Handika 0882 1502 1518 (V, DS) | Sistem Visual §04                       | P1  |
| StatusBadge _(C-04 done)_      | Domain → Badge tone (availability, payment, order) | Mapping of Disiapkan/Selesai U                                                 | Sistem Visual §04                       | P2  |
| PriceDisplay / date formatting | "Rp5.000 / polybag", "7 Des 2026"                  | Indonesian locale                                                              | DS; finals                              | P2  |

## public/

| Component                                                                | Anatomy                                                                                                                                                                        | Responsive                                | Source                                         | Pri |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- | ---------------------------------------------- | --- |
| SiteHeader _(C-05 done)_                                                 | Logo+tagline; mobile: hamburger → MobileMenu; desktop: nav (Beranda, Katalog Bibit, Profil & Alur, Galeri, Artikel, Lokasi & Kontak; active = Forest) + "Chat WhatsApp" button | mobile <1024? breakpoint U (E: lg)        | Komponen Halaman Publik; Menu · Website Mobile | P1  |
| MobileMenu _(C-05 done)_                                                 | full-width list, Line dividers, close icon; final overlay adds Chat WhatsApp button                                                                                            | mobile only                               | Menu · Website Mobile; finals Overlay          | P1  |
| SiteFooter _(C-05 done)_                                                 | Brand + blurb + Instagram/WhatsApp icon buttons, columns Kontak / Alamat kebun / Jam layanan / Menu, Forest Deep copyright band                                                | mobile 2-col grid, desktop 4 cols + brand | Komponen Halaman Publik                        | P1  |
| FloatingWhatsApp _(C-05 done)_                                           | fixed bottom-right, 16 from edge, always visible on public pages; tap → choose contact                                                                                         | contact chooser UI U                      | Sistem Visual §04                              | P1  |
| ProductCard _(C-05 done)_                                                | image, overline category, name, price/polybag, availability badge                                                                                                              | mobile 2-col                              | Sistem Visual §04; finals                      | P1  |
| ArticleCard _(C-05 done)_                                                | image, overline category, title, excerpt, "Baca panduan →"                                                                                                                     | –                                         | Komponen Halaman Publik                        | P2  |
| TestimonialCard _(C-05 done)_                                            | 5 stars (Harvest), quote, avatar initials, name, role · city                                                                                                                   | –                                         | Komponen Halaman Publik                        | P2  |
| StepItem _(C-05 done)_                                                   | numbered circle (Light Leaf), title, description                                                                                                                               | –                                         | Komponen Halaman Publik                        | P2  |
| SectionMarker _(C-05 done)_                                              | Forest number tile "01" + Overline                                                                                                                                             | –                                         | Komponen Halaman Publik                        | P2  |
| Breadcrumb, stats band, CTA band, info callout, gallery tile, spec table | seen in finals; DS U                                                                                                                                                           | –                                         | finals                                         | P3  |

## admin/

| Component                                                                                                        | Anatomy                                                                                                                                                                                                                                                                                                                      | Source                        | Pri |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | --- |
| AdminSidebar _(C-06 done)_                                                                                       | 260 px; logo + "Panel admin"; groups RINGKASAN (Dashboard), BUKU KAS USAHA (Catat penjualan, Riwayat transaksi, Pengeluaran, Laporan keuangan), KONTEN WEBSITE (Katalog bibit, Artikel, Galeri & testimoni, Pengaturan kontak); items: active = Light Leaf bg + Forest text; user card (initials avatar, name, role, logout) | Komponen Admin                | P1  |
| AdminBottomNav _(C-06 done)_                                                                                     | mobile; 4 items Ringkasan, Buku kas, Konten, Akun; selected = Light Leaf pill + Forest label                                                                                                                                                                                                                                 | Navigasi Bawah · Admin Mobile | P1  |
| StatCard _(C-06 done)_                                                                                           | label, icon tile, large amount, delta note; highlighted variant (Forest fill) in finals                                                                                                                                                                                                                                      | Komponen Admin; finals        | P1  |
| Page header, filter bar, data table/list rows, report chart cards, form sections, photo upload, rich-text editor | finals only, DS U                                                                                                                                                                                                                                                                                                            | finals                        | P3  |

## Page-specific (not reusable)

Hero of Beranda, stats band content, Profil timeline copy, map placeholder on Lokasi & Kontak, login photo panel (`Panel Foto.png`) and tagline, Laporan chart compositions, Tulis Artikel editor layout, Ubah Bibit form sections.

## Dependency order (Phase 3 batches, proposed; see PROGRESS.md for the batch list)

1. Icons, Button, Badge, Input/Textarea, Chip → 2. Switch, RadioCard, QuantityStepper, SegmentedControl, Tabs → 3. Dropdown, DatePicker, DateRangePopover, Modal/BottomSheet → 4. shared (Logo, WhatsAppButton, StatusBadge) → 5. public (Header, MobileMenu, Footer, FloatingWhatsApp, cards) → 6. admin (Sidebar, BottomNav, StatCard). Batch contents need approval.

## Phase 8 — Admin mobile components and contract changes (implemented by static review, not runtime-verified)

New (all in `components/admin/`, presentation only, shown below `lg`): `AdminMobileBrandBar`, `AdminMobileModuleHeader`, `AdminMobileTaskHeader`, `AdminMobileActionBar` (`admin-mobile-header.tsx`; `AdminMobileAction = { label, href?, onClick?, tone? }`, an action without `href`/`onClick` is shown unavailable); `KontenMobileHeader` (`konten-tabs.tsx`, tabs Katalog / Artikel / Galeri / Kontak, mobile only); `BukuKasMobileHeader` (in `buku-kas-tabs.tsx`); `ResponsiveText` (two wordings, CSS-selected). Feature components: `DashboardMobileSections`, `HistoryCards`, `ReceivingPaymentMobileCard`, `SaleMobileBar`, `ReportMobileToolbar/Stats/Actions`, `ExpenseFormSheet` + `useExpenseDraft`.
Changed contracts: `AdminLayout` gains `mobileNavigation` (default true) and renders `AdminBottomNav` below `lg` from `adminSections`; `AdminPageHeader` is desktop-only; `AdminCard` padding 16 / 24 (`lg`); `AdminTabNav` takes `className`, items take `shortLabel`, tabs share the width below `lg`; `BukuKasTabs` takes `className`; `ModalContent` takes `sheetOnMobile` (same dialog as a bottom sheet below `lg`); `AdminListToolbar` scrolls its chips below `lg` and hides `trailing`; `ProductForm` takes `cancelHref` and `mobileHeader`; `ReportChart` takes `mobile`; `ReportData` gains `mobile` (wording) and `ReportChartGroup` is unchanged; `ExpenseFormCard` takes a `draft`; `formatRupiahCompact` in `lib/currency.ts` ("Rp18,45 jt", "Rp850 rb"; Estimated rule: two decimals below 20 jt, one above). Playground: "Admin mobile headers…" example (375 px frame). Mobile login: `pages/admin/login.tsx` (no new shared component; native checkbox styled with tokens).

## Phase 8.1 — corrections (implemented by static review, not runtime-verified)

- `PublicSiteContent` (`config/public-site.ts`): display fixtures + `displayContacts` (display only) are separate from verified `contacts`/`directionsUrl`/`socialLinks[].href`. `PublicDisplayContact = { name, phone, role }`.
- `SiteFooter`: social buttons without `href` render as inert `role="img"` icons (accessible name "…, belum tersedia"); with `href` as links.
- `FloatingWhatsApp`: no valid contact → disabled button, same look, name "Chat WhatsApp (belum tersedia)". `WhatsAppButton` unchanged (already disabled when unverified).
- `OrderForm`: new optional `displayContacts` (recipient cards while no verified contact).
- `DateRangePopover`: Dari/Sampai are `DatePicker`s (shared `Calendar` with month navigation, nested popovers); contract (`value`, `onApply`, `presets`, `min`, `max`, labels, `formatRange`) unchanged; `min`/`max` disable days instead of setting input attributes.
- `Calendar`: day/weekday cell width is `--calendar-cell` (40 px, narrower under 360 px viewports).
- `lib/date.ts`: `formatCompactDate`; native-input helpers removed.
- Playground: "no verified destination" layout frame, 320 px date frame, updated notes (DateRangePopover, FloatingWhatsApp, footer).
