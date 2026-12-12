# Backend Discovery Audit (Phase 9A)

Baseline: commit `267019a`. Method: static source and documentation inspection only; nothing was run, built, rendered or queried (no runtime verification). Companion documents: `BUSINESS_REQUIREMENTS_DISCOVERY.md` (requirements and classification), `MODULE_DEPENDENCIES.md` (relationships and diagrams), `DISCOVERY_CHECKPOINT.md` (questions, blockers, next steps).

**Classification legend (used in all four documents):** CONFIRMED = explicitly approved by the user and recorded in project documentation · OBSERVED = present in an approved design or in the implementation · PROVISIONAL = implemented temporarily for frontend presentation · PROPOSED = possible backend design or rule suggested by this audit · OPEN = needs stakeholder confirmation · CONFLICT = sources disagree.

Paths are repository-relative; `js/` abbreviates `resources/js/`, `js/c/` abbreviates `resources/js/components/`.

---

## 1. Executive summary

- The application is a **fully sliced frontend with no backend**. Server code is limited to nine public route declarations, 12 environment-gated admin routes, one dev route, three tiny controllers that only validate hard-coded slugs, and the starter `User` model. There is no domain model, migration, validation, authentication, storage or API.
- **Every record shown anywhere is a TypeScript fixture** copied from the design finals. The fixtures are partly inconsistent with each other (see §6). Nothing persists; every save, publish, delete, upload and export control is disabled or local-state only.
- **The strongest requirement evidence is in the approved design copy, not in code:** the public order form states *"Tanpa daftar akun, data tidak disimpan di website"* and hands off to WhatsApp (`js/c/public/order/order-content.ts:26`); the catalog note states that availability is a chosen status and *"jumlah stok pasti tidak ditampilkan di website"* (`js/c/admin/catalog/catalog-content.ts:43`). Neither proves an internal stock count or an order table is unnecessary; both argue against assuming them.
- **Administrative sales are a separate, manual workflow** ("Catat penjualan baru") entered after a WhatsApp agreement ("Ongkir sudah disepakati di WhatsApp"). No evidence connects a public form submission to an administrative transaction.
- **The financial report fixtures are mutually consistent enough to reveal the intended semantics** (accrual by transaction date, receivable scoped by transaction date, delivery charge counted in revenue; §5.5) but conflict with the Dashboard and Pengeluaran aggregates. These semantics are OBSERVED only, never confirmed.
- **Largest schema risks if decided wrongly:** payment model (single status vs ledger), whether stock quantities exist, product deletion vs historical transactions, whether a customer entity exists, price snapshots, and whether a public order/inquiry record exists. These drive `DISCOVERY_CHECKPOINT.md` priorities.
- **Architecture is a clean slate that fits the approved stack** (Laravel 13 + Inertia 3 + React 19, MySQL 8.4 locally). Inertia page props can replace fixtures without a REST API. No architectural pattern beyond conventional Laravel is justified yet.

---

## 2. Existing application architecture

### 2.1 Stack (source-verified)

| Area | Finding | Source |
|---|---|---|
| Framework | `laravel/framework` v13.46.0, `inertiajs/inertia-laravel` v3.8.0, `laravel/wayfinder` v0.1.23, Pest v5.4.0 (locked versions) | `composer.lock`; constraints in `composer.json` (`php ^8.3`; `AGENTS.md` states PHP 8.5; PHP runtime not re-checked) |
| Frontend | React 19, Inertia React 3, Tailwind 4, Radix (dialog/popover/select/tabs), `react-day-picker`, `lucide-react` | `package.json` |
| Not installed | auth/starter kit, rich-text editor, chart library, file-upload/media library, permission package | `composer.json`, `package.json` |
| Database | MySQL 8.4 in Docker Compose, localhost-bound, utf8mb4; `.env.example` sets `DB_CONNECTION=mysql`, session/cache/queue = `database`; tests use in-memory sqlite per `phpunit.xml` (per `docs/PROJECT.md`, not re-read) | `compose.yaml`, `.env.example` |
| Storage | `FILESYSTEM_DISK=local` (private disk), `public` disk defined; no upload code | `config/filesystems.php:16,35,43` |
| Mail | `MAIL_MAILER=log` (no provider) | `.env.example` |
| Inertia SSR | `ssr.enabled` = true, `http://127.0.0.1:13714` | `config/inertia.php:19` |
| Static analysis | Larastan level 7 over `app/`, `bootstrap/app.php`, `config/`, `database/`, `routes/` | `phpstan.neon` |
| Tests | only starter `tests/Feature/ExampleTest.php`, `tests/Unit/ExampleTest.php`; no domain tests | `tests/` |

Secrets: `.env` was not read; `.env.example` was read with credentials blank.

### 2.2 Backend inventory (complete)

| Item | Finding |
|---|---|
| Routes | `routes/web.php`: 7 `Route::inertia` public pages (`home`, `catalog`, `order`, `about`, `gallery`, `contact`, `articles`) + 2 controller routes (`product` `/katalog-bibit/{slug}`, `article` `/artikel/{slug}`). `dev.components` and the 12 `admin.*` routes exist **only when `app()->environment('local')`** (`routes/web.php:28`). No POST/PUT/DELETE route exists. No auth routes. |
| Controllers | `ProductDetailController`, `ArticleDetailController`, `AdminProductEditController` (all `abort_unless(in_array($slug, SAMPLE_SLUGS), 404)`, then render with `['slug' => $slug]`), `Dev\ComponentPlaygroundController`. |
| Middleware | `EnsureLocalEnvironment` (404 outside `local`; documented as not authorization). `HandleInertiaRequests` shares `name` and `auth.user` (`app/Http/Middleware/HandleInertiaRequests.php:41`); `auth.user` is always null today. |
| Models | `User` only (fillable name/email/password, hashed password). |
| Migrations | Starter only: `users`, `password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`. |
| Factories/seeders | `UserFactory`; `DatabaseSeeder` creates "Test User / test@example.com" (`database/seeders/DatabaseSeeder.php:21`). |
| Auth | `config/auth.php` defaults (web guard, `users` provider); no login/logout/reset routes or controllers. The Inertia `User` type is declared in `js/types/auth.ts`. |
| Validation / Form Requests / policies / jobs / events / storage code | none |

### 2.3 Frontend integration points

- **Pages** are rendered from route declarations (`Route::inertia`), so they receive **no props**. Only the three slug controllers pass a prop (`slug`), and the page then looks the slug up in a TypeScript fixture.
- **Wayfinder** generates typed route helpers into git-ignored `js/routes`, `js/actions`, `js/wayfinder`; the code imports `@/routes` and `@/routes/admin` for links only (`formVariants` is enabled in `vite.config.ts:24`). No form uses a Wayfinder action yet.
- **Fixture placement** (every future page-prop contract): `js/c/public/sample-{products,articles,testimonials}.ts`, `js/config/public-site.ts`, `js/c/admin/sample-{transactions,expenses}.ts`, `js/c/admin/{dashboard,catalog,articles,gallery,contact,sales,transactions}/*-content.ts`, `js/c/admin/reports/report-fixtures.ts`, `js/c/public/{home,catalog,product-detail,article,about,gallery,contact,order}/*-content.ts`. Components read these modules directly; none receives data through props from the page.
- **Form state:** all forms use local `useState`; none uses `useForm`, `<Form>` or validation-error display. There are no error, empty-after-failure or loading states.
- **Client-side formats already fixed:** Rupiah (`js/lib/currency.ts`), Indonesian dates (`js/lib/date.ts`), WhatsApp phone contract (`js/lib/whatsapp.ts:15`: international digits, 8–15 digits, no leading 0).

### 2.4 Assessment

| Concern | Strength | Gap / risk |
|---|---|---|
| Route organization | Flat, named routes; admin grouped under a prefix/name group | Admin group is entirely environment-gated: **in production no admin route exists**. No POST routes. Slug-in-URL admin edit route. |
| Controllers | Invokable, trivial | Slug lists duplicated in PHP and TS (§6 DC-11); replace with model binding |
| Middleware | Single replaceable boundary (`EnsureLocalEnvironment`) at the admin group | Replacing it is the whole auth integration point; public routes are open |
| Models / DB | Fresh schema, MySQL 8.4 convention (utf8mb4 unicode_ci) | Nothing to migrate; `users.email` only (login design asks "Email atau nama pengguna") |
| Page-data delivery | Inertia props fit one-shot page data; Inertia v3 supports deferred/optional props (`AGENTS.md`) | All pages currently ignore props; TS data contracts are fixture-shaped, not API-shaped |
| TS data contracts | Fixture types already express most fields | Types are scattered per component folder; no shared domain types |
| Wayfinder | Ready for forms/actions once routes exist | Generated output is git-ignored, so types exist only after generation |
| Error handling | Laravel defaults | No custom error pages, no validation display, no toasts (no design) |
| Auth readiness | `User` model, `users`/`sessions` tables, `auth.user` shared prop, login presentation page | No login handler; no logout; `adminAccountPlaceholder` hard-coded |
| Testing | Pest + Larastan configured | No domain tests; fixtures cannot serve as test data without a mapping |

**Architecture decisions to carry forward (not decided here):** AR-1 page-prop contracts vs fixtures (replace fixture modules one page at a time, keeping presentation-only data separate); AR-2 slug vs id route binding; AR-3 file storage disk; AR-4 Form Requests as the validation home; AR-5 where recurring report aggregates live (query vs stored); AR-6 timezone (Asia/Jakarta) and week start (Monday) conventions. No service layer, repository, DTO framework, CQRS, event sourcing or separate REST API is justified by current evidence.

### 2.5 Documentation vs source (claims verified)

Verified true: route list and names (`ARCHITECTURE.md` Phases 5–8), local-only gating of `/admin/*` and `/dev/components`, no persistence anywhere, disabled save actions, fixture locations and contents, the five documented fixture inconsistencies (expense totals, unpaid caption, month select, admin/public article/gallery/contact disagreements). New findings not in the docs are in §6 (DC-02, DC-03, DC-06, DC-12, DC-14).
Stale statements in `docs/PROJECT.md` (the "Verified technology stack" table was inspected before Phases 3–8): "single route `/` → `welcome`", "Existing frontend: `pages/welcome.tsx`… no components/layouts", "Not installed: … Radix UI, any component/icon/date library" and "Repo: Not a git repository" no longer match the source. Not corrected in this phase (outside its scope); noted for a documentation pass.
`docs/PAGE_INVENTORY.md` lists Laporan Mingguan and `Utama.png` as missing/unconfirmed in its older tables; later sections and `ARCHITECTURE.md` supersede this (Mingguan implemented by content identification; file name still unconfirmed).

---

## 3. Complete feature inventory

Columns: **Surface** = route · page file; **Observed fields / actions**; **Local, disabled, presentation** = what exists only in the frontend; **Persistent data candidates** (PROPOSED, not a schema); **Missing / limits** = missing requirements, designs, or design limitations. Related modules are mapped in `MODULE_DEPENDENCIES.md`.

### 3.1 Public website

| Feature | Surface | Observed fields / actions | Local, disabled, presentation | Persistent data candidates | Missing / limits |
|---|---|---|---|---|---|
| Shared header/footer | all public pages · `js/layouts/public-layout.tsx`, `js/config/public-site.ts` | tagline, nav (6), "Chat WhatsApp", footer (description, Kontak, Alamat, Jam, Menu, socials, copyright) | Display fixtures held apart from empty verified destinations; WhatsApp/social controls are visible but disabled (rule "visual completeness") | business info (§5.6), contacts | Footer "Galeri & Testimoni" vs header "Galeri" label; no verified numbers/URLs |
| Floating WhatsApp | public layout (not on `/pemesanan`) · `js/c/public/floating-whatsapp.tsx` | 1 contact = direct link, several = chooser | Disabled circle without verified contact | contacts (visible, order, stable id) | Chooser presentation, visibility rules unspecified |
| Homepage | `/` · `pages/public/home.tsx` | hero, 4 category tiles, 4 featured products, 3 process steps, 2 articles, 2 testimonials, CTA band | Featured = `sampleProducts.slice(0, 4)` (`home-featured-products.tsx:7`), category tiles link to catalog without filter; all copy fixtures | products (featured flag/order), articles (featured), testimonials | Which items are featured and in what order is not determined (§6 DC-06); category tile examples hard-coded |
| Katalog Bibit | `/katalog-bibit` · `pages/public/catalog.tsx` | search by name, category chips (Semua, Perkebunan, Buah, Kayu, Lainnya), status select, count, callout "Butuh ratusan bibit?" | Filtering is client-side only, nothing in URL, no pagination; Status option list provisional | products (category, availability, price, photos) | "Lainnya" has no product; sort ("Urutkan" in page inventory) not implemented |
| Detail Produk | `/katalog-bibit/{slug}` · `ProductDetailController`, `product-detail.tsx` | gallery, category, name, availability badge, price, "Pesan Sekarang", bulk WhatsApp, care-guide link, specs (Umur, Tinggi, Karakteristik, Manfaat), description, related products | Only Kopi Arabika and Aren have detail text; others show "Menunggu data mitra"; 1 photo reused; related = fixed | product specs/description, photos (ordered), related-article link, bulk-button flag | Gallery images 2–4, "related products" selection rule, partner-supplied specs |
| Formulir Pemesanan | `/pemesanan?produk=<slug>` · `pages/public/order.tsx` | buyer name, product select, quantity stepper, estimate, receiving method (pickup/delivery), pickup date, delivery address, notes, recipient cards, "Kirim Pesanan via WhatsApp" | Everything local; no validation; estimate = qty × sample price; message wording provisional; button disabled until a verified phone exists; two recipient states | (none established — §4) | See §5 |
| Tentang Kami | `/tentang-kami` · `about.tsx` | intro, 3 highlights, 3 process steps with photo placeholders, service hours | Copy hard-coded in `about-content.ts`; claims ("2007", "3 tahap") are samples | business info (hours) only | Process photographs, owner-confirmed copy |
| Galeri & Testimoni | `/galeri` · `gallery.tsx` | filter chips (Semua, Semai, Polybag, Kegiatan kebun), 6 tiles with captions, 3 testimonials | 4 of 6 tiles photo-less; tile categories invented to make chips work | gallery photos (image, caption, category?, order), testimonials | Categories not in the admin gallery (§6 DC-09) |
| Daftar Artikel | `/artikel` · `articles.tsx` | search, chips, 4 article cards | Local filtering | articles | Chip semantics differ from admin categories |
| Baca Artikel | `/artikel/{slug}` · `ArticleDetailController`, `article-detail.tsx` | meta line (author · reading time · date), typed blocks (lead, heading, paragraph, steps), product CTA | Only the first article has a body and meta; others show "belum tersedia" | article body, author, date, reading time, related product | No related-articles block; content model (§5.6) |
| Lokasi & Kontak | `/kontak` · `contact.tsx` | location card, map placeholder, 2 WhatsApp cards, Instagram card, fulfilment cards, "Petunjuk Arah" | Display text only; directions disabled; no map | business info, contacts | No contact form drawn; map decision |
| WhatsApp interactions | header, menu, hero, CTA, callouts, product, order, floating · `js/lib/whatsapp.ts`, `shared/whatsapp-button.tsx` | `wa.me` link builder; message text per surface | All disabled without verified phone; displayed numbers (national "0813…") are rejected by the builder (international format required) | contacts (stored in a form the builder accepts), message templates | Template ownership (§6 DC-10) |

### 3.2 Administrative operations

| Feature | Surface | Observed fields / actions | Local, disabled, presentation | Persistent data candidates | Missing / limits |
|---|---|---|---|---|---|
| Dashboard | `/admin` · `admin/dashboard.tsx` | greeting, 4 stat cards, "Belum lunas" card (rows + "Tandai lunas"), "Bibit terlaris bulan ini", "Stok perlu perhatian", links to sales/history/expenses/catalog | Stats/ranking/stock alerts are static sample values; unpaid rows derived from `sampleTransactions`; mobile variant draws different stats | derived aggregates (§5.5) | Stats disagree with fixtures (§6 DC-02); "Akun" name hard-coded |
| Catat Penjualan | `/admin/penjualan/baru` · `sales-create.tsx`, `SaleForm` | date; buyer; WhatsApp (optional); item rows (product, qty, unit price, subtotal); "Ongkos kirim (disepakati)"; receiving (pickup/delivery); address + estimated date; payment status (Belum/DP/Lunas); order status (Disiapkan/Selesai); Nominal DP; note; summary | All local; "Simpan transaksi" disabled; initial values reproduce the final's sample; price prefills from product (editable); pickup state drawn on mobile only | transaction, transaction items, payment(s) | Numbering, required fields, discounts, stock effects, post-save behavior |
| Riwayat Transaksi | `/admin/transaksi` · `transactions.tsx` | search (buyer/contact), status chips with counts, month select, table (date, buyer, items, receiving, total, payment, order), pagination, edit pencil | Month select does not filter; page size 8; pencil disabled; mobile uses cards | transactions list/query | **No Detail Transaksi design**; edit/cancel/delete/print undrawn |
| Tandai Lunas | overlay from Dashboard rows (desktop) and unpaid/DP cards (mobile) · `mark-paid-modal.tsx` | total, received, "Pelunasan diterima" (= total − received), settlement date (picker), optional note, save | Save disabled; no trigger on Riwayat in the final (provisional triggers) | payment/settlement record | Whether partial settlement is allowed |
| Pengeluaran | `/admin/pengeluaran` · `expenses.tsx` | monthly summary + stacked category bar, table (date, category, description, amount), "Catat pengeluaran" panel (category chips, date, amount, description) | Save disabled; edit pencils disabled; mobile expense form is a provisional sheet | expenses | Edit/delete undrawn; summary totals not derived from rows (§6 DC-02) |
| Laporan Keuangan | `/admin/laporan-keuangan` · `reports.tsx` | 5 periods, period/date controls, seedling filter, payment-status filter, 4 stats, bar chart, per-seedling recap, breakdown table, CSV/PDF | Four-plus-one **separate typed fixtures**, filters and range do not recalculate, exports disabled; Mingguan from `Utama.png` by content identification | derived from transactions/payments/expenses | Calculation semantics (§5.5); export optional |
| Buku Kas tabs | `BukuKasTabs` | Riwayat / Pengeluaran / Laporan | navigation only | – | – |

### 3.3 Administrative content management

| Feature | Surface | Observed fields / actions | Local, disabled, presentation | Persistent data candidates | Missing / limits |
|---|---|---|---|---|---|
| Katalog Bibit (list) | `/admin/katalog-bibit` · `catalog.tsx` | search, category chips, availability select, table (name, base price, availability, "Tampil di beranda" switch, updated date, edit), note | Switch changes local state only; "Tambah bibit" disabled (no create design) | products | Create form undrawn; pagination undrawn |
| Product editing | `/admin/katalog-bibit/{slug}/ubah` · `AdminProductEditController`, `catalog-edit.tsx` | name, Latin name (optional), age, polybag size, category, short description (max chars), benefit, traits, price, unit, height, availability, 3 visibility switches, related care article, photos | Save disabled; slug check against fixture list | products + attributes | Field set to be confirmed (PS-06); two "visible" toggles initialised from one value |
| Product photography | edit page card "Foto bibit" | "x dari 5", JPG/PNG max 2 MB, first photo = cover, add/replace via file chooser | Local `URL` preview only; no reorder, remove, or limit enforcement | product images (ordered) | No removal/reorder design |
| Product visibility | list switch; edit toggles "Tampilkan di Beranda", "Tampil di katalog", bulk-button toggle | see above | local | flags on product | Semantics OPEN (PS-04) |
| Product availability | edit segments; list badge | Tersedia / Terbatas / Masa Semai / Habis | local | availability on product | Manual vs derived OPEN (PS-01); "Terbatas" help text: visitors asked to confirm quantity by WhatsApp |
| Product deletion confirmation | dialog/sheet from edit page link | consequence text ("Riwayat penjualan yang memakai {name} tetap tersimpan di buku kas"), Callout suggesting hiding instead, "Hapus bibit" | Delete disabled; trigger differs between desktop and mobile finals | – | History surviving deletion is OBSERVED; whether the product row is archived or removed is OPEN (PS-03) |
| Artikel list | `/admin/artikel` · `articles.tsx` | search, Semua/Terbit/Draf chips, table (cover, title, category, status, date, views, edit) | Pencils disabled (no edit design); no pagination | articles | "views" implies view tracking (CM-02) |
| Article creation / publication | `/admin/artikel/baru` · `article-create.tsx`, `ArticleEditor` | title (max 80), body editor (B, I, H2, bullets, quote, image), word count, cover, category, summary, publish date, "Tampilkan di Beranda", "Simpan draf", "Terbitkan" | `contentEditable` + deprecated `execCommand` (`article-editor.tsx:31`); image button disabled; content discarded; save/publish disabled | article + body + cover | Editor dependency, storage format, sanitisation; no author field; no edit screen |
| Galeri & Testimoni | `/admin/galeri` · `gallery.tsx` | photos with captions (count, "seret untuk mengubah urutan"), upload; testimonials (initials, name, city, quote, visibility switch), "Tambah" | Upload/add/reorder disabled; visibility switch local | gallery photos, testimonials | No photo/testimonial form drawn; no category/visibility on photos |
| Contact settings | `/admin/pengaturan-kontak` · `contact-settings.tsx` | per contact: name, number, description, visibility switch; opening message template; address; hours; maps URL; Instagram; TikTok (optional) | Save disabled; edit pencils disabled; values never reach `publicSite` | business info, contacts | No add/remove contact design; values conflict with public fixtures (§6 DC-10) |

### 3.4 Access and account management

| Feature | Surface | Observed | Local / provisional | Missing |
|---|---|---|---|---|
| Login | `/admin/masuk` · `admin/login.tsx` (local only) | fields "Email atau nama pengguna" (`login.tsx:38`), "Kata sandi", "Ingat saya" (`:51`), "Masuk", "Lupa kata sandi?" | Submits nothing; button and link disabled; desktop login form undrawn (`Panel Foto.png` is its photo panel) | Handler, identifier decision (users table has only `email`) |
| Administrative access | `EnsureLocalEnvironment` on `/admin/*` | – | Environment gate, not authorization | Entire authentication/authorization |
| Account presentation | sidebar account card, mobile brand bar | name "Pak Sutaryo", "Pemilik", initials (`js/config/admin-navigation.ts:91`) | Hard-coded placeholder | Real user data |
| Logout | sidebar optional callback | none | no request | Handler |
| "Akun" destination | mobile bottom nav tab | no `href`, inert | – | **No design** |

---

## 4. Public ordering workflow (traced)

| Step | What exists | Where state lives |
|---|---|---|
| Discovery | Homepage cards/tiles → Katalog (search/category/status) | local React state; not in URL |
| Selection | Card → `/katalog-bibit/{slug}` | slug lookup in TS fixture |
| Order-form initialization | "Pesan Sekarang" → `/pemesanan?produk=<slug>`; unknown/absent slug → first product (the finals show one preselected); URL not updated afterwards | query string read once |
| Quantity | stepper provisional 10–200 step 10, initial 100 (`order-content.ts:14`); typing unsupported; design conflict "minimal 1" vs 10-step (`docs/INTERACTIONS.md`) | local |
| Price estimate | `unitPrice × quantity`, labelled "Perkiraan"; stepper reference says "Harga akhir disepakati di WhatsApp" | derived locally |
| Customer information | only "Nama Pembeli" (helper: "Nama dipakai di pesan WhatsApp") | local; no phone captured (the buyer's own WhatsApp number is the chat itself) |
| Pickup | location from `publicSite`, date picker (no disabled dates), note "Kendaraan pengangkut dibawa sendiri. Kabari kami dulu…" | local |
| Delivery | address textarea; "Ongkos kirim dihitung dan disepakati lewat WhatsApp. Saat ini melayani… seluruh Pulau Jawa." | local |
| Recipient | radio cards of contacts; verified contacts and display contacts are matched **by array index** (`order-form.tsx:143–170`) | local |
| WhatsApp message | `buildOrderMessage` (provisional wording), `wa.me` link; disabled without verified number | built at render |
| After hand-off | nothing: no confirmation, no record | – |

**Finding.** The available evidence establishes a **WhatsApp hand-off**, not order persistence: the approved intro copy says data is not stored, the footnote says payment and shipping are agreed on WhatsApp, and the admin side has a separate manual sales form. It does **not** establish that the owner never wants inquiries logged. The form does not create an order, reserve stock or record a sale, and no frontend code assumes it does. Workflow alternatives are in `MODULE_DEPENDENCIES.md` §3.1; decisions BO-01 to BO-06 in `DISCOVERY_CHECKPOINT.md`.

---

## 5. Module findings

### 5.1 Products and availability

OBSERVED fields: name ("Bibit X"), slug (provisional), category, short description (counter), description (paragraphs), specifications (Umur bibit, Tinggi, Karakteristik, Manfaat), Latin name, polybag size, base price + unit ("polybag"; helper "polybag, batang"), availability, photos (≤5, first = cover), visible-on-home, visible-in-catalog, per-product bulk-WhatsApp switch, related care article (one), "updated" date, list ordering.
**Availability is a four-value label** (Tersedia, Terbatas, Masa Semai, Habis) chosen in a segmented control (`catalog-content.ts:35,43`); the design note says exact stock is not shown on the website. **No stock quantity exists in any design or code**, nor any batch, reservation, adjustment or loss field. The only stock-like text is the Dashboard "Stok perlu perhatian" (status labels plus prose, "sisa bibit siap jual sedikit"). Whether the labels are manual, stock-derived or both is OPEN (PS-01). Whether "Habis"/"Masa Semai" blocks ordering is CONFLICT: Dashboard text says Mangklid is "Disembunyikan dari tombol pesan" and mobile says "Tidak bisa dipesan sementara", yet the implemented order form and product page do not gate on availability and the public catalog shows Mangklid.
Categories: public chips use Perkebunan, Buah, Kayu, Lainnya; admin uses Perkebunan, Kayu, Buah (§6 DC-07).

### 5.2 Sales transactions

OBSERVED fields: date (date only), buyer name, optional WhatsApp, items (product, quantity, unit price editable, subtotal), delivery charge (single amount), receiving (pickup/delivery), address and estimated date (delivery; mobile also an "Estimasi jadwal ambil" for pickup), payment status, order status (Disiapkan/Selesai), deposit amount, note. PROVISIONAL arithmetic: subtotal = qty × price; total = Σ subtotals + shipping; received = DP (capped) / total (Lunas) / 0; outstanding = total − received (`sale-content.ts:71`; `sample-transactions.ts:50`). Fixtures confirm the arithmetic against sample prices (Joko 150 × 8.000 + 150.000 = 1.350.000; Rina 300 × 5.000 + 100 × 8.000 + 200.000 = 2.500.000) and that the fixture rows carry no separate shipping field (shipping is only visible in report recaps). **No transaction number, customer entity, discount, tax, cancellation state, edit flow or detail screen exists.** The history table shows no payment date.

### 5.3 Payments

Three payment states (Lunas, DP, Belum Dibayar) are separate from the two order states (Disiapkan, Selesai) (`StatusBadge` domains and two separate controls in the sale form). DP is entered as a free nominal (fixtures: Rp1.000.000 of 2.500.000 and Rp3.000.000 of 6.000.000, so no fixed percentage). Tandai Lunas records a settlement date and an optional note and fills the **remainder** (total − received). The design supports at most the sequence DP → settlement; multiple partial payments, payment history, payment method, corrections, reversal, overpayment and gateway are **not drawn** and not evidenced. The history row shows a "Dibayar …" caption for DP rows.

### 5.4 Expenses

OBSERVED: date, category (chips: Benih, Media tanam, Polybag, Pupuk, Perawatan bibit, Transportasi, Lainnya), amount, free-text description; permanent entry panel on desktop, provisional bottom sheet on mobile; edit pencils (disabled); no delete, receipt, approval or filter. The legend of the summary uses six categories with "Perawatan & lainnya" (§6 DC-02, DC-07).

### 5.5 Financial reporting

Metric inventory (all current values are fixture/presentation values):

| Metric | Appears in | Presentation value (example) | Potential underlying records | Required calculation | Unresolved semantics | Date basis | Filters |
|---|---|---|---|---|---|---|---|
| Pemasukan / omzet | Dashboard card; report card + chart series; mobile | Dashboard Rp18.450.000; weekly Rp11.100.000 | transactions (+ items, shipping) | Σ total of transactions in period | recognition (accrual vs cash), inclusion of shipping, discounts | transaction date (evidence below) | seedling, payment status (undefined effect) |
| Pengeluaran | Dashboard; Pengeluaran summary; report card + series | Rp6.120.000 (Dec); weekly Rp4.450.000 | expenses | Σ amount | none beyond date basis | expense date | – |
| Laba bersih | Dashboard; report card (highlight); breakdown last column | weekly Rp6.650.000 | derived | pemasukan − pengeluaran (stated: "Pemasukan dikurangi pengeluaran") | no cost of goods; benih/media bought count when bought | same | – |
| Belum dibayar / piutang | report card; Dashboard "Belum lunas" card and caption; mobile "Belum dibayar" | weekly Rp6.250.000 "3 transaksi belum lunas"; yearly Rp9.250.000 "4" | transactions + payments | Σ(total − received) over unpaid/DP | scope: period-bound by transaction date (evidence) vs all-time; Dashboard caption vs row list conflict | transaction date | payment status |
| Jumlah transaksi | Dashboard "Transaksi tercatat"; report notes; Riwayat chip counts | "32"; "7 transaksi tercatat"; "Semua · 10" | transactions | count | one row = one transaction (fixtures contain duplicate-looking rows) | transaction date | status chips |
| Penjualan per bibit | report recap "Rekap per jenis bibit": sold quantity + amount; yearly 7.420 Aren = Rp59.360.000 | weekly Aren 750 / Rp6.000.000 | transaction items | Σ qty and Σ qty × price per product | price snapshot vs current price | transaction date | seedling filter |
| Ongkos kirim | recap row; included in total | weekly Rp350.000 | transactions.shipping | Σ shipping | counted as revenue (evidence) | transaction date | – |
| Bibit terlaris bulan ini | Dashboard card (4 bars); mobile "November" | Kopi 1.240, Aren 860 | transaction items | top-N quantity in month | "bulan ini" vs previous month label; N | transaction date | – |
| Stok perlu perhatian | Dashboard | Aren Terbatas, Mangklid Habis | products.availability | filter Terbatas/Habis? (Dukuh "Masa Semai" omitted) | rule for inclusion | – | – |
| Total pengeluaran per kategori | Pengeluaran stacked bar + legend; report "terbesar: polybag" | Polybag Rp1.850.000 | expenses | group by category | category set; "Perawatan & lainnya" | expense date | – |
| Perbandingan periode | "Naik 12% dari November", "turun 5% dari November" | text | derived | % change vs previous period | which comparison period; zero/partial month | – | – |
| Breakdown table | report: per day / week / month / quarter / month | per-row income, expense, net, total row | derived | group by period unit | week start (Monday observed), quarter definition | transaction/expense date | – |
| Chart series | report chart income/expense per bucket; Y scale per period | see fixtures | derived | same as breakdown | – | – | – |
| Sale summary (form) | Catat Penjualan | subtotal, shipping, total, received, outstanding | form state | provisional arithmetic | rounding (integers only observed) | – | – |
| Export | CSV/PDF buttons | disabled | derived | export of table | Required? format | – | – |

**Semantics inferred from the fixtures (OBSERVED by arithmetic, not confirmed):**
1. *Pemasukan counts a transaction at its full total on its transaction date, regardless of payment*: weekly/daily bars include Kelompok Tani Makmur (Belum Dibayar, Rp4.000.000 on Kamis 3 Des) and Pak Darto (Belum Dibayar, Rp750.000 on 1 Des) and Bu Rina's full Rp2.500.000 although only Rp1.000.000 was received.
2. *Receivable = Σ (total − DP) of unpaid/DP transactions dated inside the period*: weekly Rp6.250.000 = 4.000.000 + 750.000 + 1.500.000; November Rp3.000.000 = CV Kopi Serayu; yearly Rp9.250.000 = those four (6.250.000 + 3.000.000).
3. *Delivery charge is part of pemasukan* (recap row "Ongkos kirim" inside the total; weekly 150.000 + 200.000 = 350.000).
4. *Profit = pemasukan − pengeluaran* (printed text). No cost of goods, tax or discount appears.
5. *Weeks run Monday–Sunday* (30 Nov – 6 Des 2026); custom range 1 Sep – 30 Nov includes both end dates; the year view is the calendar year.
6. *Product recap uses a constant price per seedling* (yearly Aren 7.420 × 8.000 = 59.360.000, Kopi 9.860 × 5.000, Dukuh 1.080 × 15.000), which cannot distinguish price snapshots from current prices.
These are consistent with a *transaction-date accrual* view that can also be supported later by payment dates; the choice is RP-01.

### 5.6 Content management

*Articles.* Public fields: slug, title, category, excerpt, body blocks (lead, heading, paragraph, steps with title + items), meta line "Tim DikaFarm · 5 menit baca · 2 Desember 2026" (author, reading time, date), a related-product CTA block, cover image. Admin fields: title (80), category (Panduan tanam, Perawatan, Info kebun), summary, body (B, I, H2, bullets, quote, image), cover image, publish date (placeholder "Langsung saat diterbitkan", helper "Bisa diatur untuk tanggal lain" → future date implied), "Tampilkan di Beranda", status Terbit/Draf, views. **Not editable in admin:** author, reading time, related product (the public product CTA block has no admin field). The editor's rich-text capability (bold, italic, H2, bullet list, quote, image) is **not the same** as the public block set (lead, steps with title, no quote, no image) (§5.6).
*Gallery.* Public: caption, tile photo, category chips (Semai, Polybag, Kegiatan kebun; assignment invented). Admin: caption, count, drag-to-reorder text, upload; no category, no visibility, no per-photo form.
*Testimonials.* Public: quote, name, description ("Petani kopi · Purwokerto" = role · city). Admin: initials (derived), name, city, quote, visibility switch; no role, no order control. Homepage shows the first two.
*Business information.* Fields: tagline, footer description, location name, address, hours (text), directions URL, Instagram handle (+ second handle text), TikTok (admin only, optional), contacts (name, number, role/description, visibility), opening-message template with a `[nama bibit]` placeholder, copyright. Today these are: display fixtures + empty verified destinations (`js/config/public-site.ts:76,93`) and a separate admin sample (`contact-settings-content.ts:12`) that never feeds the public site. **Contacts are matched by array position** in the order form and rely on `id: 'wa-1'/'wa-2'` only in the admin sample; stable identity is required at integration (CM-08). Content with **no admin screen:** home copy and category tiles, about/profile text and process steps, fulfilment notes, order-form notes, FAQ-like callouts, footer menu. Per "do not invent CMS modules", these are treated as code-owned copy unless the owner asks otherwise (CM-07).

### 5.7 Media

| Image | Where | Observed | Gaps |
|---|---|---|---|
| Product photos | product form | ≤5, JPG/PNG, max 2 MB (text), first = cover, add/replace local preview | removal, reorder, alt text, dimensions, processing |
| Article cover | article editor | single image, local preview | size/format limits, crop |
| Article body images | editor toolbar | disabled image button | upload flow, storage |
| Gallery photos | admin gallery | upload disabled, reorder text only | all |
| Logo | `resources/images/dikafarm-logo.jpg` (extracted from PDF) | approved as implementation asset (`docs/COMPONENTS.md`) | vector master |
| Other assets | `resources/images/hero.jpg` (735×490) used for all image slots | one supplied photo only | all production photography |
Storage location, accepted formats beyond JPG/PNG, orphan cleanup, access control: OPEN (MD-01, MD-02). No storage provider selected.

### 5.8 Authentication and authorization

`User` has name, email, password, remember token, timestamps; `sessions` table exists (session driver `database`, lifetime 120). The login design asks for "Email atau nama pengguna" (no username column), has "Ingat saya" and a "Lupa kata sandi?" link (mail driver is `log`). Evidence of user count: two named people appear as WhatsApp contacts ("Pak Sutaryo", Pemilik; "Wisnu Handika", Pengelola) and the account placeholder is "Pak Sutaryo / Pemilik"; **no screen distinguishes roles, permissions or per-user data**, and no record shows who created it. OPEN: AU-01 to AU-05.

---

## 6. Data consistency and reconciliation inventory

None of these were modified. "Intentional" = whether the project docs say the discrepancy is a deliberate presentation fixture.

| ID | Sources | Conflicting values | Modules | Intentional? | Backend impact | Decision needed |
|---|---|---|---|---|---|---|
| DC-01 | `dashboard.tsx` + `sample-transactions.ts:33` vs final caption | Caption "4 transaksi · Rp9.250.000" vs six rows Rp12.250.000; Bu Rara and Bu Heni duplicate Bu Rina's items/total/DP; the four distinct buyers sum to Rp9.250.000 | Dashboard, History | Documented (design sample) | "Belum lunas" must be a query over real records | none (compute); confirm RP-02 scope |
| DC-02 | `dashboard-content.ts:17,47`, `sample-expenses.ts:36,45`, `report-fixtures.ts:247`, weekly fixture | December income: Dashboard Rp18.450.000 / 32 trx vs daily+weekly bars for 1–6 Des Rp10.200.000 vs yearly December bar Rp11.200.000. December expenses: Rp6.120.000 "14 catatan" (mobile "9 catatan") vs six rows Rp3.850.000 vs yearly bar Rp4.100.000. Category amounts: legend Polybag Rp1.850.000 vs row Rp850.000 | Dashboard, Pengeluaran, Reports | Partly documented | All aggregates must derive from records | none; backend computes |
| DC-03 | `sample-transactions.ts` (Toko Tani Subur, 30 Nov) vs weekly fixture | Transaction 400 Sengon = Rp1.000.000 vs weekly Nov-30 income Rp900.000 and Sengon 360 = Rp900.000. All other weekly recap lines reconcile exactly with the transaction rows | History, Reports | **Not documented** | none beyond fixtures | none |
| DC-04 | `history-content.ts:17` | Month select shows "Desember 2026" over November-dated rows; does not filter | History | Documented | Month filter semantics | RP-06 |
| DC-05 | History final vs fixtures | "Semua · 32" vs 10 fixtures; pagination of four vs two pages; infinite scroll on mobile vs numbered pages | History | Documented | Pagination model | minor |
| DC-06 | `catalog-content.ts:14` vs `home-featured-products.tsx:7` | Admin visibility false for Dukuh, Sengon, Mangklid; Homepage "Produk unggulan" is the first four products (includes Dukuh); public catalog lists all six including hidden ones | Catalog, Home | **Not documented** | Meaning of visibility flags; featured ordering | PS-04, CM-06 |
| DC-07 | `catalog-content.ts:35`, `catalog/catalog-content.ts` (public), `home-content.ts`, `sample-expenses.ts:13`, `sample-articles.ts:16`, `article-content.ts:23` | Product categories: public adds "Lainnya" (no product), admin lacks it; Sengon absent from Homepage category examples. Article categories: public Panduan perawatan / Info aren / Info kopi vs admin Panduan tanam / Perawatan / Info kebun. Expense categories: seven (form) vs six with "Perawatan & lainnya" (legend); mobile legend order differs | Catalog, Articles, Expenses | Partly documented | Category sets and whether managed | PS-05, CM-02, ER-02 |
| DC-08 | `sample-articles.ts:16` vs `article-content.ts:23` | Public: 4 articles (newest 2 Des 2026 by "Tim DikaFarm"); admin: 6 rows with different titles, none shared, newest published 28 Nov | Articles | Documented | Single article source | none (single table) |
| DC-09 | `gallery/gallery-content.ts:17` (public) vs `admin/gallery/gallery-content.ts:21`; `sample-testimonials.ts:12` vs `admin…:21` | Different captions; public categories vs none in admin; testimonial role present only in public, initials/city only in admin; placeholder vs named people | Gallery, Testimonials | Documented | Field set, category need | CM-04, CM-05 |
| DC-10 | `public-site.ts:76` vs `contact-settings-content.ts:12`; `contact-settings-form.tsx:60` | Address "Desa Pernasidi RT 2 RW 4, Kec. Cilongok, Kab. Banyumas(, Jawa Tengah)" vs "Desa Cilongok, Kec. Cilongok, Banyumas"; hours "Senin–Minggu, 07.00–17.00 WIB" vs "Senin–Sabtu, 07.00–16.00" and helper "Minggu dan hari besar tutup"; Instagram "@dikafarm_" (+ "@wisnuuhandika") vs "@dikafarm.bibit"; opening message "saya mau tanya bibit [nama bibit]" vs order message "saya ingin memesan bibit" | Contact, Footer, Order | Documented (address/hours) | Single business-info source; hours as text vs structure | CM-08 |
| DC-11 | `ProductDetailController.php:18`, `ArticleDetailController.php:18`, `sample-products.ts:33`, `catalog-content.ts:14`, `sample-articles.ts:16` | Slug lists duplicated in PHP and TS; admin article rows use ids (`art-1`) unrelated to public slugs; admin edit URL keyed by slug | Catalog, Articles | Documented as provisional | Slug immutability vs id binding | AR-2 |
| DC-12 | `order-form.tsx:143–170`, `public-site.ts` | Verified contacts and display contacts are paired by index; floating chooser uses only verified contacts | Order, Contact | Documented | Contacts need stable ids and an order | CM-08 |
| DC-13 | `public-site.ts:76`, `lib/whatsapp.ts:15` | Displayed numbers are national format ("0813 2735 7697"); the contract rejects leading 0, so the same numbers can never become links as displayed | Contact, Order | Partly | Stored phone format and normalization | CM-08 |
| DC-14 | `order-content.ts:14` vs sales data | Public stepper max 200 (min 10) while real-looking sales are 300, 500, 1.200 and the callout says "Butuh ratusan bibit?"; input helper says "minimal 1" | Order, Sales | Documented (min conflict) | Quantity rules as config | BO-04 |
| DC-15 | `dashboard-content.ts:47` | Mobile Dashboard: 4th card "Belum dibayar" vs desktop "Transaksi tercatat"; top seedlings month "November" vs "bulan ini" | Dashboard | Documented | Which cards the Dashboard needs | RP-05 |
| DC-16 | `product-detail-content.ts:58`, `about-content.ts`, `home-content.ts` | Product spec "Umur bibit 6–8 bulan" vs process copy "siap tanam 3–6 bulan"; Kopi Arabika description says "menunggu data mitra" | Product, About | Documented as samples | Content ownership | CM-07 |
| DC-17 | Hard-coded business values | "sejak 2007", "se-Pulau Jawa", "Kebun Cilongok", unit "polybag", `sampleToday` 2026-12-06, "Selamat pagi, Pak Sutaryo", `monthOptions` fixed to 2026, report date labels, quantity rules, Rupiah/Indonesian locale | All | Documented as temporary | Move to settings/config vs code copy | CM-07 |
| DC-18 | `StatusBadge` domains | Availability, payment, order and article statuses are label strings (`Tersedia`, `DP`, `Belum Dibayar`, `Disiapkan`, …) used as identifiers in TS | all | – | Stored values should not be display labels | none (implementation) |

---

## 7. Missing designs

Detail Transaksi (view/edit/cancel/delete/print); create forms for product, photo, testimonial; article edit screen; Akun destination and account management; desktop login form; mobile expense form (provisional sheet); desktop pickup state of Catat Penjualan; empty/loading/error/validation states for every form and list; tablet layouts; password recovery; public order confirmation; admin transaction-edit/cancel confirmations; product image removal/reorder; contact add/remove; `Panel Foto.png` and `Utama.png` file names unconfirmed.

## 8. Current implementation limitations (relevant to backend)

No persistence of any kind; every list filters and paginates client-side over a handful of rows; Dashboard/report numbers are not computed; report filters and ranges do not recalculate; no URL state for filters; no search server-side; admin is unreachable outside `local`; fixtures hold display labels as identifiers; one photograph is used for all image slots; `execCommand` editor output is discarded; Inertia SSR is enabled in config (any server-side rendering of props must remain compatible once data is real).

## 9. Source references

Docs read: `AGENTS.md`, `CLAUDE.md`, `.claude/skills/dikafarm-design-system` (existence and role per `CLAUDE.md`; not reproduced), `docs/PROJECT.md`, `ARCHITECTURE.md`, `PAGE_INVENTORY.md`, `INTERACTIONS.md`, `ROADMAP.md`, `PROGRESS.md`; `COMPONENTS.md`, `DESIGN_SYSTEM.md` and `COMPONENT_VERIFICATION.md` were only searched for recorded decisions (token/component detail is out of scope here).
Source inspected: `routes/web.php`; `app/Http/Controllers/*`, `app/Http/Middleware/*`, `app/Models/User.php`; `database/{migrations,factories,seeders}`; `config/{auth,filesystems,inertia}.php`; `bootstrap/app.php`; `compose.yaml`; `.env.example`; `composer.json/.lock`; `package.json`; `phpstan.neon`; `tests/`; `js/config/*`; `js/lib/{whatsapp,currency,date}.ts`; every fixture and `*-content.ts` module listed in §2.3; `js/types/auth.ts`; the forms `product-form.tsx`, `article-editor.tsx`, `contact-settings-form.tsx`, `mark-paid-modal.tsx`, `sale-form` content, `order-form.tsx`, `pages/admin/login.tsx`.
**Not inspected / limitations:** the 57 design PNGs and 16 PDFs were **not re-opened** in this session; design facts are taken from the implemented components, their header comments and `docs/ARCHITECTURE.md`/`PAGE_INVENTORY.md`, which cite the finals. Items marked "final shows …" are therefore second-hand. Pages not opened line by line: playground (`js/pages/dev`, `js/c/dev`), UI primitives, mobile layout internals. No runtime, build, test, type-check or lint was executed; `.env` was not read; actual database contents were not queried.
