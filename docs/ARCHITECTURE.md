# Architecture

Status: **proposed** (Phase 1). Repository facts are in `PROJECT.md`.

## Principles
- Design system → tokens → components → playground → pages, strictly in that order (`ROADMAP.md`).
- One responsive implementation per page. Composition over duplication.
- UI primitives carry no business logic; mock data never lives in components.
- Add structure only when it has a first occupant: no empty directories, no pass-through wrappers.

## Frontend layout (`resources/js`, alias `@/`)
| Path | Responsibility |
|---|---|
| `components/ui/` | Generic primitives (Button, Badge, Input, Chip, Dropdown, Switch, …). No DikaFarm domain knowledge. |
| `components/shared/` | DikaFarm-specific, used by both public and admin (e.g. status badges mapping, Logo, price/date formatting display, WhatsApp button). |
| `components/public/` | Public-only (SiteHeader, SiteFooter, MobileMenu, ProductCard, ArticleCard, TestimonialCard, StepItem, FloatingWhatsApp). |
| `components/admin/` | Admin-only (AdminSidebar, AdminBottomNav, StatCard, report segments, data tables). |
| `layouts/` | `PublicLayout`, `AdminLayout` (+ auth/login layout when that page is requested). |
| `pages/` | Inertia pages composing the above; mock data imported from a separate location. |
| `lib/` | Existing `utils.ts` (`cn`); formatters (IDR, Indonesian dates) when first needed. |
| `types/` | Shared TS types. |
| `resources/css/app.css` | Tailwind import + `@theme` tokens (colors, fonts, type scale, radii, shadows, breakpoints). |

Proposed, not yet created: mock data location (suggest `resources/js/mocks/`, decide in Phase 5), playground route (Phase 4, dev-only: registered only when `app()->environment('local')`).

## Approved technical decisions (Phase 2)
| Area | Decision | Install timing |
|---|---|---|
| Interactive components | Radix UI primitives for complex interactions (Dropdown/Select, Popover, Dialog/Sheet, Switch, RadioGroup, Tabs, …); Tailwind implements the DikaFarm visual design. Do not adopt another design system or install the whole shadcn/ui collection. Prefer native HTML when it meets interaction and a11y needs. | Phase 3, per authorized batch |
| Icons | Lucide React, mapped to the 31 documented icons (`DESIGN_SYSTEM.md` §Icons); no decorative extras. | Phase 3 |
| Variants | Plain TypeScript variant maps + existing `cn()`. No `cva` unless a concrete need is shown and approved. | – |
| Calendar | React DayPicker as foundation. Disabled-date rules are configurable props; none inferred from designs. | Phase 3 (DatePicker batch) |
| Charts | Recharts preferred. Deferred until the admin reporting task is authorized. | Phase 7 |
| Code quality | Follow existing TS/Vite/lint/format conventions; no separate lint/format config for UI components. (Note: `vite.config.ts` currently ignores `resources/js/components/ui/*` for lint/fmt — inherited from the starter; left unchanged, flagged for review in Phase 3.) | – |
| Typography | Plus Jakarta Sans via the existing `laravel-vite-plugin` `fonts` mechanism (implemented). | done |
| Generic components vs business rules | Stepper min/max/step, calendar disabled dates, prices, quantities, availability restrictions are props supplied by callers; never embedded in `components/ui`. | – |

Dependencies deferred (none installed in Phase 2): `@radix-ui/*`, `lucide-react`, `react-day-picker` (+ a date utility if DayPicker requires one), `recharts`.

## C-01 implementation notes
- `vite.config.ts`: removed the `resources/js/components/ui/*` entries from `lint.ignorePatterns` and `fmt.ignorePatterns` (components are project-owned, so they follow the same checks). No separate lint/format config added.
- `resources/js/lib/utils.ts`: `cn()` now uses `extendTailwindMerge` with the DikaFarm `text`, `radius` and `shadow` theme keys; otherwise `text-label` + `text-white` would be merged as two text colors and the font size dropped. Add new custom size/radius/shadow tokens to that list when extending the `@theme` block.
- Style helpers that are not components (`button-styles.ts`, `field-styles.ts`) live in separate files from the `.tsx` components, to keep component files exporting only components (React Fast Refresh convention). Lint was not run, so this is precautionary.
- Dependency added: `lucide-react` 1.90.0 (npm; `package.json` and `package-lock.json`). Radix not installed (no C-01 component needs it).

## Local database (infrastructure)
- `compose.yaml` runs only MySQL 8.4 (utf8mb4, healthcheck, named volume). Start: `docker compose up -d --wait`; stop: `docker compose down` (data kept; `-v` deletes it).
- Setup: copy `.env.example` to `.env`, set `DB_PASSWORD` and `DB_ROOT_PASSWORD`, then `docker compose up -d --wait` and `php artisan migrate`. Compose refuses to start if either password is unset. The port is bound to localhost only; change `DB_PORT` if 3306 is taken (Laravel reads the same variable).
- Session, cache and queue still use the `database` driver, so they now live in MySQL. `composer setup` now requires the container to be running first.
- `database/database.sqlite` is no longer used by the app; it is left in place (ignored by git).

## C-02 notes
- Dependency added: `@radix-ui/react-tabs` 1.2.4 (npm), only for `Tabs`. Switch, RadioCard, SegmentedControl and QuantityStepper use native elements (checkbox/radio/buttons/number input) because they already provide the needed semantics, keyboard behavior and form submission; no other Radix package was installed.
- SegmentedControl is a radio group (value selection) and Tabs are content tabs: deliberately separate components.
- No new tokens or tailwind-merge entries were needed.

## C-03 notes
- Dependencies added (npm): `@radix-ui/react-select` 2.4.4 (value selection), `@radix-ui/react-popover` 1.3.4 (anchored non-modal panels), `@radix-ui/react-dialog` 1.3.4 (Modal and BottomSheet), `react-day-picker` 10.0.2 (Calendar). react-day-picker pulls its own `date-fns` ^4.1 and `@date-fns/tz` ^1.4 as dependencies; nothing was installed separately. `@radix-ui/react-dropdown-menu` was **not** installed: no action menu exists in the references. Note: the installed DayPicker is v10 (API checked against its type definitions, not the v9 docs).
- Shared style/helpers outside component files: `ui/trigger-styles.ts` (Select/DatePicker/DateRangePopover trigger look), `lib/date.ts` (local-date parsing/formatting; no UTC).
- No new design tokens or tailwind-merge entries; C-01/C-02 components unchanged. The `.lucide` stroke rule applies to the Lucide icons in triggers and dialogs.

## C-04 notes
- `components/shared/` now exists (Logo, WhatsAppButton, StatusBadge): application-specific presentation built from `ui` primitives, no backend dependencies. `lib/whatsapp.ts` holds the click-to-chat URL builder for reuse by later components.
- New folder `resources/images/` (Laravel's conventional location, imported through Vite) holds the logo. This is a new directory under `resources/`, not a new base folder; flagged here for visibility.
- No dependencies added; no changes to C-01–C-03 or to tokens.

## C-05 notes
- `components/public/` now exists (SiteHeader, MobileMenu, SiteFooter, FloatingWhatsApp, ProductCard, ArticleCard, TestimonialCard, StepItem, SectionMarker + the `NavigationItem` type). Props are component-local types; no shared domain model, API client or data fetching. Internal links use Inertia `Link` with consumer-supplied `href`s; no routes were created and the welcome page is unchanged.
- One existing line changed: `layout-container` in `app.css` (see `COMPONENTS.md` §C-05). No dependencies added.

## C-06 notes
- `components/admin/` now exists (AdminSidebar, AdminBottomNav, StatCard, `navigation.ts` types). Admin navigation is a separate type from the public one (icons and groups). No stores, contexts, API clients, routes or auth state; no dependencies added.
- One token changed: `--container-sidebar` 260 → 248 px (see `COMPONENTS.md` §C-06 for the conflict).
- Phase 3 is implementation-complete for the documented inventory (reconciliation in `COMPONENTS.md`).

## Phase 4 playground (development only)
- **Route and environment protection (Phase 4C):** `/dev/components` (name `dev.components`) is registered in `routes/web.php` only when the application environment is `local`, and its invokable controller (`app/Http/Controllers/Dev/ComponentPlaygroundController.php`) calls `abort_unless(app()->environment('local'), 404)` on every request. Both are server-side checks (not `APP_DEBUG`, not frontend visibility); no authentication, no database query of its own, no environment data exposed; the URL is unchanged. A controller is used instead of a closure so that `route:cache` stays possible. **Route-cache implications:** `php artisan route:cache` evaluates the `if` once, in the environment it runs in. Cached in `local`, the route is baked into the cache and would otherwise be served in every environment that uses that cache file (`bootstrap/cache/routes-v7.php`); the request-time check then still returns 404 outside `local`. Cached in production/staging, the route is simply absent (404). **Deployment requirements:** run `route:cache` (and `optimize`) only in the target environment's build/deploy, never copy a cache file built locally; `APP_ENV` must not be `local` on production and staging; run `php artisan route:clear` after switching `APP_ENV` on a machine that had cached routes. These commands were not run in Phase 4C. The page's code still ships in the Vite build (pages are bundled) but is unreachable without the route.
- **Structure:** `resources/js/pages/dev/components.tsx` (Inertia page; `?only=<id>` renders one embed for iframes) · `components/dev/playground-layout.tsx` (header + section navigation) · `showcase-section.tsx` (`ShowcaseSection`, `Example`, `ViewportFrame`, `NavigationGuard`, `CssVarValue`) · `fixtures.ts` (placeholder data) · `embeds.tsx` (iframe content) · `showcases/{foundation,foundational,interactive-controls,date-and-overlays,shared,public,admin,verification}.tsx`. Demonstration state is local to each showcase; production components and their APIs are unchanged; there is no component registry beyond one section list in the page.
- **Fixtures:** all placeholder: fictional phone numbers (valid in syntax but never to be contacted), generated SVG placeholder images (`placeholderImage`), neutral Indonesian sample text, `/dev/components?fixture=…` link targets. No assets were added to the repository.
- **Navigation protection (Phase 4C):** `NavigationGuard` (development showcase code only) cancels `click` (mouse, Enter on a focused link, Ctrl/Cmd/Shift-click) and `auxclick` (middle-click "open in new tab") for any anchor, in the capture phase, using `preventDefault` only (component handlers such as menu closing still run; Inertia honors `defaultPrevented`), and reports the destination. React events cross portals, so Popover/Dialog content is covered. It wraps every preview that can contain links, including the iframe embeds of FloatingWhatsApp (report shown sticky at the top of the frame). `ViewportFrame` iframes also carry `sandbox="allow-scripts allow-same-origin"` (no popups, no top-level navigation, no forms) as a backstop. Not interceptable: the browser's right-click "Open link in new tab". Production components are unchanged by this.
- **Responsive inspection:** Tailwind breakpoints follow the viewport, so a narrow `div` is not a phone. `ViewportFrame` renders an iframe of the same page in `?only=` mode at 320/375/390/768/1024/1440 px (inspection targets, not design breakpoints); browser responsive mode works too. `fixed` components (FloatingWhatsApp) are shown only inside iframes.
- **Not included:** Storybook or any new dependency, a second implementation of components, production routes, navigation entries, layouts.

## Phase 5A — PublicLayout (implemented by static review; awaiting manual verification)
- **Files:** `resources/js/layouts/public-layout.tsx` (`PublicLayout`), `resources/js/config/public-navigation.ts` (navigation entries + active-state resolution), `resources/js/config/public-site.ts` (footer/contact content type and the production values). Dev only: fixtures appended to `components/dev/fixtures.ts`, `components/dev/showcases/public-layout.tsx`, embeds `public-layout-short|long`.
- **Responsibilities:** composes `SiteHeader` (which owns `MobileMenu`), a `main` landmark, `SiteFooter` + `SiteFooterColumn` and `FloatingWhatsApp`. It holds no page content and imposes no container, padding, vertical spacing or background on `main`: pages place full-width bands and `layout-container` sections themselves. Root is `flex min-h-screen flex-col`, `main` is `flex-1`, so the footer sits at the bottom on short pages. The header is not sticky (no reference establishes it).
- **Integration mechanism (Inertia v3):** persistent layout per page, `Page.layout = (page) => <PublicLayout>{page}</PublicLayout>`. No default layout in `createInertiaApp` (the welcome page, the playground and the future admin must stay outside it); no context provider, store or effect.
- **API:** `PublicLayout({ children, navigation?, site?, currentPath? })`. `navigation` and `site` default to the production configuration and are overridden only by development previews; `currentPath` defaults to `usePage().url`.
- **Navigation configuration:** one array, `publicNavigation`, with the six labels in design order (Beranda, Katalog Bibit, Profil & Alur, Galeri, Artikel, Lokasi & Kontak); `footerLabel` covers the single header/footer difference ("Galeri" vs "Galeri & Testimoni"). `href` is undefined until the page exists (only Beranda is connected, in Phase 5B, via the Wayfinder `home().url`); `resolvePublicNavigation` drops entries without an `href`, so the header, mobile menu and footer Menu column show only pages that exist (no `#` links, no fake routes, no generated helpers for missing routes). One resolved list feeds header, mobile menu and footer, so they cannot diverge.
- **Connecting a page (each page-slicing task):** create the route/page, then set that entry's `href` in `public-navigation.ts` (a Wayfinder `route().url` or a path). Also set `publicSite.homeHref` when Beranda exists.
- **Active navigation:** derived from the Inertia URL on each render (no React state): an entry is active when the URL path equals its path or lies below it (`/x` is active on `/x/y`; `/` matches only `/`). Query and hash are ignored. Unresolved: whether sections whose detail pages use a different path prefix (product detail under Katalog, article under Artikel, the order form) belong to a section; decide when real routes exist.
- **Footer/contact configuration:** `PublicSiteContent` (flat): `homeHref, tagline, description, copyright, whatsAppMessage, contacts[], socialLinks[{platform, href?}], footerColumns[{title, lines[]}]`; the Menu column is generated from the navigation. The header WhatsApp button uses the first valid contact; the floating button uses all valid contacts (one = link, several = chooser, none = nothing). **All production values are empty** (see Missing content). No backend contract is implied.
- **Metadata ownership:** the layout sets no `<Head>`. Each page sets its own title (and optionally description) with Inertia's `<Head>`; `app.tsx` already appends the app name to the title. Usage: `<Head title="Katalog Bibit"><meta head-key="description" name="description" content="…" /></Head>` (`head-key` prevents duplicate description tags). No SEO framework, Open Graph, structured data or canonical rules.
- **Floating button visibility:** it appears in 8 of the 10 public desktop finals and is **absent from both Formulir Pemesanan finals** (Ambil di Lokasi, Kirim ke Alamat). PublicLayout currently always renders it. Whether the order form hides it (or the omission is an artifact of the design) is an open decision for that page's task; a layout-level switch is not added until then.
- **Missing production content (not invented):** tagline, footer description, copyright text (an empty string renders an empty Forest Deep band), WhatsApp contacts, social URLs, footer contact/address/hours lines. The finals show sample values ("Pembibitan Cilongok sejak 2007", two WA contacts, an address in Desa Pernasidi, hours 07.00–17.00 WIB, `@dikafarm_`); they are treated as illustrative until the owner confirms them.
- **Responsive:** unchanged component behavior (header 63/81 px at `lg`, footer 2-col/4-col, floating `right-4`/`lg:right-8`). Phase 5 stays desktop-first; one implementation, no mobile fork. Tablet remains provisional.
- **Dev preview:** playground section *Phase 5A PublicLayout* (iframes at 1440 px by default) and directly `/dev/components?only=public-layout-short` / `…-long`. Same environment protection as the playground; no new route. Fixture navigation paths (`/dev/fixture/*`) are not routes and are blocked by `NavigationGuard`.
- **Known limitations:** no skip link (not in the designs); production header shows no nav links until pages are connected; the nested-path matching rule is generic and provisional.
- No dependencies added; no existing component changed.

## Phase 5B — Homepage desktop (implemented by static review; awaiting manual verification)
- **Route:** `Route::inertia('/', 'public/home')->name('home')` in `routes/web.php` (same name and URL as before, so Wayfinder's generated `home` helper is unchanged; no controller, no auth, no queries). Page: `resources/js/pages/public/home.tsx`, with `Home.layout = (page) => <PublicLayout>{page}</PublicLayout>`. The starter `pages/welcome.tsx` had no remaining references and was removed (`git rm`).
- **Reference:** `docs/ui/final-desain/public/desktop/Beranda · Desktop.png` (1440 × 3117).
- **Structure:** `components/public/home/` holds one file per section (`home-hero`, `home-categories`, `home-featured-products`, `home-process`, `home-articles`, `home-testimonials`, `home-cta`) plus `section-heading.tsx`, `link-action.tsx` (moved in Phase 5D) and `home-content.ts` (temporary presentation data). Sections own their background, vertical padding and `layout-container`; the page entry is a flat list of sections.
- **Unavailable destinations:** `homeDestinations` in `home-content.ts` (`catalog`, `orderForm`) is empty. `LinkAction` renders a real Inertia link when set and a **disabled** `Button` otherwise (dimmed to 50 % by the Button's disabled style, so it is never presented as working). Category tiles, ProductCards and ArticleCards render as plain blocks without `href` (arrow icons remain). Connect by setting the value in the owning page task (Katalog → `catalog`, Formulir Pemesanan → `orderForm`; product/article cards get per-item `href`s with their detail pages).
- **Component adjustments:** `ProductCard` and `ArticleCard` `href` is now optional (renders a `div` instead of a `Link` without it). Existing consumers are unaffected. `public-site.ts` gained `primaryWhatsAppPhone()` (also used by PublicLayout).
- **Assets:** one photograph was supplied (`resources/images/hero.jpg`, 735 × 490, moved from `docs/` into the Vite-imported images folder; exported as `samplePhoto` from `components/public/sample-products.ts`). It fills the hero and every product/article image slot (as the final does with its single photo). Limitation: at 1440 px the hero upscales it ≈ 2×, so it will look soft; supply a larger file for production. Distinct per-product and per-article photos are still missing.
- **Shell with missing production content:** header WhatsApp button, hero "Tanya via WhatsApp", CTA "Chat WhatsApp", floating button, footer columns/social/copyright are absent or empty because `publicSite` has no confirmed values. The page therefore differs from the final there; this is intentional (no invented contacts).
- **Metadata:** `<Head title="Beranda" />` only; title becomes "Beranda - {app name}". No description (no approved copy).
- No dependency, token or backend change.

## Phase 5C — Katalog Bibit desktop (implemented by static review; awaiting manual verification)
- **Route:** `Route::inertia('/katalog-bibit', 'public/catalog')->name('catalog')` (no controller, auth or queries). Wayfinder exposes it as `catalog()` from `@/routes` once the generated helpers are refreshed (they are untracked; the Vite plugin regenerates them, or run `php artisan wayfinder:generate`). Page: `resources/js/pages/public/catalog.tsx` (persistent `PublicLayout`, `<Head title="Katalog Bibit" />`, no description). Reference: `docs/ui/final-desain/public/desktop/Katalog · Desktop.png` (1440 × 1234).
- **Structure:** `components/public/catalog/{catalog-content.ts, catalog-intro.tsx, catalog-results.tsx, catalog-callout.tsx}`; shared temporary data in `components/public/sample-products.ts` (6 products; the Homepage shows `slice(0, 4)`), so names, prices and categories exist once.
- **Interaction (provisional frontend behavior, not business requirements):** local `useState` for search text, category and status; visible products are derived by `filterProducts` on every render (no duplicated state, no URL sync). Search: case-insensitive "name contains". Category: exact match ("Semua" = all; "Lainnya" currently matches nothing). Status: exact availability; the final shows only the closed "Status: Semua" control, so its options (Semua + the four documented availability labels) are provisional. The count line (`aria-live="polite"`) reflects the visible list. No pagination (none in the final). Empty result: one plain message (no design exists).
- **Component adjustment:** `Select` gained an additive `showChevron` prop (default true) because the final's "Status" pill has no chevron. The pill look comes from `className` (h-9, rounded-full, auto width) and the funnel + "Status:" prefix from the existing `icon` slot. All existing Selects are unchanged. `ProductCard` is reused unchanged (no `href`, so cards are plain blocks).
- **Not `Callout`:** the "Butuh ratusan bibit?" panel (20 px padding, 16 px radius, 18 px Sky title, Ink body, action button) does not fit Callout's compact contract, so `CatalogCallout` uses the same `bg-info-soft`/`text-info` tokens locally. The WhatsApp button is omitted without a valid contact.
- **Homepage/navigation integration:** `public-navigation.ts` Katalog Bibit entry → `catalog().url`; `homeDestinations.catalog` → the same, which activates Hero "Lihat Katalog", "Lihat semua" and the four category tiles (a tile does not preselect a category: the handoff contract is unresolved and no query parameter was invented). Product/article cards, "Isi Formulir Pemesanan" stay unavailable. Beranda is inactive and Katalog Bibit active on `/katalog-bibit` (path-prefix rule).
- No dependency, token, backend or infrastructure change.

## Phase 5C.1 — Inline WhatsApp actions without a contact
Phase 5C was manually inspected and accepted by the user (general confirmation; K-01–K-14 not individually marked Passed). To keep the approved composition, inline WhatsApp actions (header, mobile menu, Homepage hero "Tanya via WhatsApp", Homepage CTA "Chat WhatsApp", catalog "Tanya harga partai besar") now render a disabled, nearly full-opacity button when no valid contact exists, instead of disappearing. One component implements it (`WhatsAppButton`, see `COMPONENTS.md` § Phase 5C.1); no per-page copies and no fake numbers or links. The floating button still hides. This supersedes the Phase 5B/5C statements that these controls are "absent" without a contact. **Remaining production requirement:** at least one confirmed WhatsApp number in `publicSite.contacts` (plus footer content, tagline, copyright) before any of these buttons becomes functional.

## Public Desktop Batch 1 — Phase 5D Detail Produk (implemented by static review; awaiting manual verification)
- **Workflow change:** public pages are now delivered in related batches (5D Detail Produk + 5E Formulir Pemesanan), one logical commit per page.
- **Route:** `GET /katalog-bibit/{slug}` → `ProductDetailController` (invokable; named `product`, Wayfinder `product.url({ slug })`). A controller is used because `Route::inertia` cannot pass route parameters and a closure would block `route:cache`. **Provisional:** the controller's `SAMPLE_SLUGS` mirror `sampleProducts`; unknown slugs return 404 (`abort_unless`). Replace with model binding in the backend phase. Page `pages/public/product-detail.tsx` (receives the `slug` prop, looks the product up in the sample data, `<Head title={product name} />`). Reference: `Detail Produk · Desktop.png` (1440 × 1567).
- **Active navigation:** the URL lies under `/katalog-bibit`, so Katalog Bibit stays active through the existing prefix rule.
- **Data:** `components/public/sample-products.ts` now carries `slug` and numeric `unitPrice` (display `price` derived with `lib/currency.ts` `formatRupiah`), plus `findSampleProduct`, `shortProductName`, `productHref`. `product-detail/product-detail-content.ts` holds detail content: only Kopi Arabika has the final's specification/description/care-guide copy (itself marked "menunggu data mitra" in the final); other products show the same rows with that placeholder wording and no care-guide card — nothing factual was invented.
- **Structure:** `components/public/product-detail/{product-summary, product-info-sections, related-products}.tsx`; shared `components/public/breadcrumb.tsx` (also used by the catalog intro, markup unchanged). `home/home-action.tsx` moved to `components/public/link-action.tsx` (`LinkAction`) because the detail page uses it too.
- **Integration:** Homepage featured products and catalog cards now link to their own product (`productHref`). Related products: first two other products (provisional rule; the final shows Aren and Mahoni for Kopi Arabika).
- **Measurements (V = measured, E = estimated):** columns 588 + 24 + 588 (V); image 588 × 300, radius 24 (V/E); 4 thumbnails 141 × 64, 8 px gaps (V); buttons 48 px (V); price 28 px (E, h1 token); specification card rows ≈ 47 px (V); related cards 300 px wide (V).
- **Deviations:** one photo only (thumbnails 2–4 are empty Light Leaf blocks, thumbnails not interactive); care-guide card is not a link (no article page); badge tone follows the documented mapping; "Pesan Sekarang" is disabled until the order form exists (connected in 5E); WhatsApp icon is absolutely positioned at the left of its button via a child selector (final shows icon left, label centered).

## Public Desktop Batch 1 — Phase 5E Formulir Pemesanan (implemented by static review; awaiting manual verification)
- **Route/page:** `Route::inertia('/pemesanan', 'public/order')->name('order')`; `pages/public/order.tsx`; references `Formulir Pemesanan · Ambil di Lokasi · Desktop.png` (1440 × 1752) and `… · Kirim ke Alamat · Desktop.png` (1440 × 1714). One page; the receiving-method radio switches a conditional panel (pickup: location, "Buka di Google Maps", date picker, note; delivery: address textarea, note). All fields keep their values when switching (single parent state, no library).
- **Structure:** `components/public/order/{order-content.ts, order-intro.tsx, order-form.tsx, order-method-panel.tsx}`. The 640 px column is centered inside `layout-container` (final: x 400–1040).
- **Product handoff (provisional, frontend only):** Detail Produk → `/pemesanan?produk=<slug>` (Wayfinder `order({ query: { produk } })`). The page reads `produk` once for the initial selection; an absent/unknown value falls back to the first sample product (the finals show one preselected). The URL is not updated afterwards and nothing is stored. Homepage "Isi Formulir Pemesanan" links to `/pemesanan` without a product.
- **Layout changes:** `PublicLayout` gained `showFloatingWhatsApp` (default true); the order page passes false (both finals omit the button) and `currentPath={catalog().url}` so "Katalog Bibit" stays active (the finals underline it). No order-specific layout.
- **Shared component adjustments (additive, defaults unchanged):** `RadioCard` `layout="stacked"` (radio top-left, icon top-right, text below — the Metode Penerimaan cards); `DatePicker` `iconPosition="end"` (calendar icon right, no chevron). Playground examples added for both.
- **Submission:** none. The form is `onSubmit → preventDefault`. "Kirim Pesanan via WhatsApp" is a `WhatsAppButton` to the selected recipient (`publicSite.contacts`) with a **provisionally worded** message built from the filled fields (`buildOrderMessage`); disabled when no valid contact exists (current state). The "Kirim pesan ke" group is always present; without configured contacts it shows two disabled, unselected cards ("Kontak WhatsApp / Belum tersedia", 80 % opacity, no number, no link) so the composition is kept — same rule as the inline WhatsApp buttons (Batch 2 correction). No validation or required fields are enforced.
- **Unresolved business rules (not decided here):** minimum/maximum quantity and increment (provisional `orderQuantityRules` = 100 initial, 10–200 step 10, from the sample PDF); minimum transaction value; pickup availability and disabled dates (none disabled); pickup time (the field's placeholder mentions "jam" but the DatePicker selects a date only); delivery coverage and charges; required customer fields; WhatsApp recipients and message template; what happens after the WhatsApp hand-off. The helper "Perkiraan Rpxxx" is computed from the sample price × quantity and is not a pricing rule; the final's "Rp500.000" is an example only.
- **Measurements (V/E):** column 640 (V); fields 48 px (V); method cards ≈ 112 px (V), stacked spacing (E); panel radius 16, padding 16 (V); textareas 96 px (V); recipient cards ≈ 76 px (V); submit button 52 px (V, `h-13`); callout padding 12 (E, closer than Callout's 16).
- **Deviations:** `QuantityStepper` is the PDF component (44 px round buttons) while the final draws 48 px rounded-square buttons: a design-reference conflict, the accepted component was kept; "Buka di Google Maps" disabled (no confirmed URL); "Kirim pesan ke" absent and the submit button disabled without contacts; no time selection; no photographs involved.

## Public Desktop Batch 2 — Phase 5F Tentang Kami (implemented by static review; awaiting manual verification)
- **Route/page:** `Route::inertia('/tentang-kami', 'public/about')->name('about')`; `pages/public/about.tsx`; reference `Profil & Alur Pembibitan · Desktop.png` (1440 × 1359). Navigation label stays "Profil & Alur" (entry activated in `public-navigation.ts`; the footer Menu column follows automatically); `<Head title="Profil & Alur Pembibitan" />`.
- **Sections (V = measured):** Cream intro band 81–357 (two 588 px columns, text centered against a 588 × 220 photo, V): breadcrumb, `SectionMarker` "01 Tentang DikaFarm", h1, text; three highlight figures with a Forest left rule (392 px columns, 12 px gaps, V); "02 Alur pembibitan" with subtitle, three labelled photo slots (389 × 120, radius 24, V) each with a step below a Line rule (16 px gaps, V); Cream service-hours panel 88 px high with "Lihat lokasi kebun" outline action; floating WhatsApp present in the final.
- **Structure:** `components/public/about/{about-content.ts, about-intro.tsx, about-process.tsx, about-hours.tsx}`. `SectionHeading` moved from `home/` to `components/public/section-heading.tsx` (now shared). The process steps here are separate records from the Homepage's (the final words them differently).
- **Temporary content:** the intro text, "2007 / 3 tahap / Pulau Jawa" and step descriptions are design-reference samples, not confirmed facts. The process "photos" are labelled Light Leaf placeholders exactly as the final draws them (no process photography exists); the intro photo is `hero.jpg`.
- **Shared config extended (flat, all empty in production):** `PublicSiteContent` gained `locationName`, `address`, `hours`, `directionsUrl`, and optional `handle`/`description` on `socialLinks`. The hours panel reads `publicSite.hours` ("Jam layanan belum tersedia" without it).
- **Disabled action:** "Lihat lokasi kebun" opens the contact page; it stays disabled until that page exists (connected in the Kontak commit).

## Public Desktop Batch 2 — Phase 5G Galeri & Testimoni (implemented by static review; awaiting manual verification)
- **Route/page:** `Route::inertia('/galeri', 'public/gallery')->name('gallery')`; `pages/public/gallery.tsx`; reference `Galeri & Testimoni · Desktop.png` (1440 × 1154); `<Head title="Galeri & Testimoni" />`. The nav entry "Galeri" (footer "Galeri & Testimoni") is activated.
- **Sections (V):** Cream intro band 81–277 (breadcrumb, h1, line, chips Semua/Semai/Polybag/Kegiatan kebun); white grid of six `GalleryCard`s (190 px columns, 12 px gaps, 156 px image blocks, captions below); Light Leaf band 515–840 with marker "02 Kata pembeli", h2 and three white `TestimonialCard`s (392 px, 170 px high). Floating WhatsApp present in the final.
- **New reusable component:** `GalleryCard` (see `COMPONENTS.md`), deferred since Phase 3 and now justified by the repeated tile pattern. Playground example added.
- **Gallery interaction (provisional):** category chip = local state, exact match against each tile's `category`; no URL sync, no lightbox/carousel. The final does not state tile categories, so the assignment in `gallery-content.ts` is provisional. Photos appear on tiles 1 and 4 only, as in the final (`hero.jpg`); the other tiles are empty Light Leaf blocks as drawn.
- **Shared data:** `components/public/sample-testimonials.ts` (three records) now feeds this page and the Homepage (first two); the Homepage's own copy was removed. Names are placeholders ("Nama Pembeli"); the quotes are design-reference samples, not real testimonials.

## Public Desktop Batch 2 — Phase 5J Lokasi & Kontak (implemented by static review; awaiting manual verification)
- **Route/page:** `Route::inertia('/kontak', 'public/contact')->name('contact')`; `pages/public/contact.tsx`; reference `Lokasi & Kontak · Desktop.png` (1440 × 1244); `<Head title="Lokasi & Kontak" />`; nav entry "Lokasi & Kontak" activated; About's "Lihat lokasi kebun" now opens it. The final has no contact form, so none was built.
- **Sections (V):** Cream intro 81–221; white row of a 592 × 220 map placeholder and a 592 px Cream location card (name, address, "Buka …", primary "Petunjuk Arah"); "Hubungi kami" with three 392 × 78 cards (WhatsApp, WhatsApp, Instagram); Cream band "Ambil atau kirim bibit" with two white 594 px cards. Floating WhatsApp present in the final.
- **Structure:** `components/public/contact/{contact-content.ts, contact-intro, contact-location, contact-cards, contact-fulfilment}.tsx`.
- **Single source of business data:** everything comes from `publicSite` (`contacts`, `socialLinks` with `handle`/`description`, `locationName`, `address`, `hours`, `directionsUrl`). No number, address or hours are hardcoded in pages. **Missing-data rule (all empty today):** card compositions stay; cards render as plain, non-interactive blocks with neutral wording ("WhatsApp / Kontak belum tersedia", "Instagram / Akun belum tersedia", "Alamat belum tersedia", "Jam layanan belum tersedia"); "Petunjuk Arah" is a disabled button; the map is a labelled placeholder (no map library, no coordinates, no external API); links exist only for a valid WhatsApp number / configured URL. The floating button still hides without a valid contact.
- **Order form follow-up:** the pickup panel now reads `locationName`/`address`/`directionsUrl` from `publicSite` instead of sample values in `order-content.ts`, so without config it shows "Lokasi kebun / Alamat belum tersedia" (this supersedes the sample address of the Phase 5E state).
- **Navigation, whole batch:** header, mobile menu and footer Menu now list all six entries as links (Beranda, Katalog Bibit, Profil & Alur, Galeri, Artikel is still absent, Lokasi & Kontak); Artikel stays unconnected until Batch 3. Active states follow the path-prefix rule; the order form keeps Katalog Bibit active through `currentPath`.

## Version-control handling (applied after Phase 2; originally proposed)
Current `.gitignore` ignores `/.agents`, `/.claude`, `/.codex`, `/.pi`, `/AGENTS.md`, `/CLAUDE.md`; the repo is not initialized. Generated/local: Boost-copied skills, `.mcp.json`, `.codex/config.toml`, `.pi/mcp.json`, `.agents/mcp_config.json`, `.claude/settings.local.json`. Project-owned: `AGENTS.md` (project block outside the Boost block), `CLAUDE.md`, `docs/`, `.agents/skills/dikafarm-design-system/`, `.claude/skills/dikafarm-design-system/`.
Applied change (also removed the `/boost.json` ignore, since it is shared Boost configuration):
1. Delete the `/AGENTS.md` and `/CLAUDE.md` lines.
2. Replace `/.agents` and `/.claude` with:
```
/.agents/*
!/.agents/skills/
/.agents/skills/*
!/.agents/skills/dikafarm-design-system/
/.claude/*
!/.claude/skills/
/.claude/skills/*
!/.claude/skills/dikafarm-design-system/
```
3. Keep `/.codex`, `/.pi`, `.mcp.json` ignored.
Open risks: `php artisan boost:update` (runs on `composer update`) rewrites the Boost block in `AGENTS.md` and may re-sync skills — verify it leaves the `<dikafarm-project-rules>` block and the custom skill untouched (the skill is not listed in `boost.json`). The two skill copies must stay identical.

## Other open decisions
- Mock-data location (suggest `resources/js/mocks/`, decide in Phase 5).
- Chart/stat-card details and Modal/Sheet/Table specs (finals only) — decide when their batches are authorized.
