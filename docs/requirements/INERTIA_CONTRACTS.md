# Inertia Data Contracts and Frontend Integration (Phase 9E)

Page-by-page mapping from the existing frontend to the backend. Props are **flat and concise**; every amount is an integer Rupiah, every business date `"YYYY-MM-DD"`, every instant an ISO-8601 UTC string, every enum a stable key (labels stay in the frontend). Routes: `BACKEND_ARCHITECTURE.md` §2. Financial rules: `FINANCIAL_SPECIFICATION.md`. The accepted visual design is preserved; additions follow existing design-system patterns (listed in §5). Presentation fixtures are never loaded as production records.

## 1. Shared types (`resources/js/types/domain.ts`)

```ts
type Rupiah = number;                     // integer
type IsoDate = string;                    // 'YYYY-MM-DD' (Asia/Jakarta calendar date)
type Availability = 'tersedia' | 'terbatas' | 'masa_semai' | 'habis';
type OrderStatus = 'disiapkan' | 'selesai' | 'dibatalkan';
type PaymentStatus = 'belum' | 'sebagian' | 'lunas';   // derived; null for cancelled
type Paginated<T> = { data: T[]; page: { current: number; last: number; perPage: number; total: number; from: number | null; to: number | null } };
type PublicContact = { id: number; name: string; role: string | null; description: string | null; whatsapp: string; display: string };
type SharedSite = { tagline: string | null; description: string | null; locationName: string | null; address: string | null; hours: string | null;
  directionsUrl: string | null; instagram: { handle: string; url: string } | null; tiktok: { handle: string; url: string } | null;
  copyright: string | null; contacts: PublicContact[] };            // active contacts only, ordered
type ProductCardData = { id: number; slug: string; name: string; category: string; unit: string; price: Rupiah; availability: Availability; imageUrl: string | null };
type Flash = { success?: string; error?: string };
```

Shared props (`HandleInertiaRequests`): `name`, `auth.user: {id,name,email}|null`, `flash: Flash`, `site: SharedSite` (non-admin pages). A missing setting is `null`; the existing "belum tersedia" neutral wording and disabled WhatsApp controls are rendered when `site.contacts` is empty (no sample values).

Form conventions: Inertia `useForm`/`<Form>` with Wayfinder URLs; validation errors arrive in `errors` keyed by field (`items.0.quantity`); success is a redirect with `flash.success`; a hidden `submission_token` (UUID generated when the form mounts) accompanies transaction and payment creation; submit buttons are disabled while `processing`; the server recomputes totals and ignores client totals.

## 2. Public pages

| Page (route) | Props | Queries | Mutations | Notes / states |
|---|---|---|---|---|
| Beranda `home` (`public/home`) | `featuredProducts: ProductCardData[]` (≤ 4), `articles: ArticleCardData[]` (≤ 2), `testimonials: TestimonialData[]` (≤ 2) | visible products with `is_featured` by `featured_position`; published featured articles newest first; visible testimonials by position | none | replaces `slice(0,4)` and `sample-*`; empty section → existing neutral/hidden-title pattern is **not** removed: render the section heading with a neutral "Belum ada …" line (visual completeness); category tiles and process copy stay code-owned |
| Katalog `catalog` | `products: ProductCardData[]` (all visible) | `archived_at IS NULL AND is_listed` | none | search/category/status remain client-side (no pagination); empty result keeps the existing empty line |
| Detail Produk `product` | `product: { …ProductCardData, latinName, ageText, heightText, benefit, traits, description: string[], images: {url,alt}[], showBulkWhatsApp: boolean, careArticle: {slug,title}|null }`, `related: ProductCardData[]` (≤ 2) | bound by slug; 404 if archived/unlisted; related = other visible products, same category first | none | Availability behavior (A-2): `tersedia` normal; `terbatas` shows the confirmation notice (existing `Callout`), "Pesan Sekarang" enabled; `masa_semai`/`habis` disable "Pesan Sekarang" and keep the WhatsApp inquiry button; spec rows with null value are omitted or show "–" |
| Formulir Pemesanan `order` | `products: {id,slug,name,unit,price,availability}[]` (visible), `selectedSlug: string|null`, `rules: {min:number; max:number|null; step:number}` | visible products; `?produk=` resolved server-side; rules from `business_settings` | **none** (WhatsApp hand-off only, D-01) | quantity validated client-side against `rules` (public only); `QuantityStepper` must accept typed input and an unbounded max (see §5); estimate = price × quantity (informational); message from `order_message_template` or the built-in default; for `masa_semai`/`habis` the submit button becomes "Tanya ketersediaan via WhatsApp" with an inquiry message without quantity/price; recipients = `site.contacts` by **id** (radio value = contact id); no active contact → existing disabled recipient cards |
| Tentang Kami `about` | none (site only) | – | – | hours from `site.hours`; copy stays code-owned |
| Galeri & Testimoni `gallery` | `photos: {id,url,caption,category}[]`, `testimonials: TestimonialData[]` | visible photos by position, visible testimonials by position | none | filter chips derive from `GalleryCategory`; photo-less state not needed (all rows have images) |
| Lokasi & Kontak `contact` | none (site only) | – | – | "Petunjuk Arah" uses `site.directionsUrl`, disabled when null |
| Daftar Artikel `articles` | `articles: ArticleCardData[]` (published, `published_on ≤ today`, newest first) | | none | category chips from `ArticleCategory`; search client-side |
| Baca Artikel `article` | `article: { slug,title,category,authorName,readingMinutes,publishedOn,coverUrl|null, body: Doc, product: ProductCardData|null }` | bound by slug; 404 if draft/future | none | `body` rendered by a read-only renderer (§5); meta line = author · reading minutes · date |

`ArticleCardData = {id,slug,title,category,summary,coverUrl,publishedOn}`; `TestimonialData = {id,name,descriptor,quote}`.

## 3. Admin pages

| Page (route) | Props | Queries | Mutations (route → payload) | Validation highlights | States |
|---|---|---|---|---|---|
| Masuk `admin.login` | `status?` | – | `POST admin.login.store` `{email,password,remember}` | generic failure message, throttle message | disabled while processing; error Callout |
| Dashboard `admin.dashboard` | `greetingName`, `monthLabel`, `metrics` (**deferred**): `{omzet,expenses,surplus,transactionCount,omzetChange:number|null,expensesChange:number|null,receivable,receivableCount}`, `unpaid: UnpaidRow[]` (≤ 10), `topProducts: {name,quantity}[]` (≤ 4), `stockAttention: {id,name,availability}[]` | `ReportQuery` (Dashboard definitions) | `POST admin.transactions.payments.store` from "Tandai lunas" | – | skeleton for deferred `metrics`; empty lists show existing empty line |
| Catat Penjualan `admin.sales` | `products: {id,name,unit,price,availability}[]` (non-archived), `today: IsoDate` | | `POST admin.sales.store` `{submission_token, transaction_date, buyer_name, buyer_phone?, items:[{product_id,quantity,unit_price}], delivery_charge, receiving_method, delivery_address?, scheduled_date?, order_status, payment_status:'belum'\|'dp'\|'lunas', deposit_amount?, paid_on?, note?}` | ≥ 1 item; quantity positive integer (no public limits); price > 0; DP `1 ≤ deposit < total`; `lunas` creates a payment of the total; `paid_on` defaults to `transaction_date`, not future | summary card shows server-agreed arithmetic; errors under fields; success → redirect to `admin.transactions.show` |
| Riwayat `admin.transactions` | `transactions: Paginated<TransactionRow>`, `filters: {q,status,month}`, `counts: {semua,belum,sebagian,lunas}`, `months: {value:'YYYY-MM',label}[]` | `withPaidAmounts()`; filters `q` (buyer/phone), derived status, month of `transaction_date`; page size 8 | – | invalid filter → ignored | empty line; existing pagination component; cancelled rows listed with a "Dibatalkan" badge and excluded from status counts except "Semua" |
| Detail Transaksi `admin.transactions.show` (**new page**) | `transaction: TransactionDetail`: `{id,date,buyer,phone,receiving,address,scheduledDate,note,orderStatus,paymentStatus,total,itemsTotal,deliveryCharge,effectivePaid,outstanding,items:[{id,productName,unit,quantity,unitPrice,lineTotal}],payments:[{id,amount,paidOn,note,voided:boolean,voidReason,refunds:[{id,amount,refundedOn,reason,voided}]}],corrections:[{id,reason,beforeTotal,afterTotal,at,by}],cancellation:{at,by,reason}|null,can:{edit,correct,recordPayment,cancel}}` | | `POST …payments.store {submission_token,amount,paid_on,note?}`; `POST admin.payments.void {reason}`; `POST admin.payments.refund {amount,refunded_on,reason}`; `POST admin.refunds.void {reason}`; `POST admin.transactions.cancel {reason, resolutions:[{payment_id, action:'void'\|'refund', refunded_on?, reason}]}` | overpayment → error on `amount`; cancel requires effective paid 0 after resolutions | dialogs reuse `Modal`/bottom sheet (§5); disabled actions follow `can` |
| Ubah Transaksi `admin.transactions.edit` | `transaction` (as above), `products`, `mode: 'edit'\|'correct'` | `correct` when payments exist | `PUT admin.transactions.update` (edit) or `PUT admin.transactions.correct` (+`reason`) | protected fields locked in `edit` when payments exist; `after_total ≥ effectivePaid` | reuses `SaleForm`; banner explains correction mode |
| Pengeluaran `admin.expenses` | `summary: {monthLabel,total,count,breakdown:{category,amount}[]}`, `expenses: Paginated<{id,date,category,description,amount}>`, `filters:{month}` | current month default; `ReportQuery` category totals; soft-deleted excluded | `POST admin.expenses.store {expense_date,category,amount,description}`; `PUT admin.expenses.update`; `DELETE admin.expenses.destroy {reason}` | category in fixed list; amount > 0; reason required for delete | summary and table share the same query (fixes the old aggregate conflict); edit reuses the entry panel / mobile sheet; delete uses a confirm `Modal` |
| Laporan `admin.reports` | `report` (**deferred**): `{period,range:{from,to},label,generatedAt,stats:{omzet,cashReceived,refunds,receivable,expenses,surplus,transactionCount},recap:{rows:{name,quantity,amount}[],deliveryCharge,total},series:{label,tooltip,income,expense}[],breakdown:{rows,total}}`, `filters:{period,date,month,year,from,to,product,payment}`, `products: {id,name}[]` | `ReportQuery` | exports: `GET admin.reports.export?format&…` | invalid custom range (`from > to`) → error; filters → `—` per spec | skeleton while deferred; Mingguan enabled; "Unduh CSV/PDF" enabled (Batch 4) |
| Katalog `admin.catalog` | `products: {id,slug,name,category,price,availability,isListed,isFeatured,updatedAt,archived:false}[]`, counts per category | non-archived | `PATCH admin.catalog.visibility {is_featured}` (list switch = "Tampil di beranda") | | local search/chips; empty line; "Tambah bibit" enabled |
| Ubah/Tambah Bibit `admin.catalogEdit`, `admin.catalog.create` | `product: ProductForm\|null` (all fields, `images:{id,url,alt,position}[]`), `articles:{id,title}[]`, enums | | `POST admin.catalog.store` / `PUT admin.catalog.update` (fields incl. `is_listed`,`is_featured`,`show_bulk_whatsapp`,`care_article_id`); photos: `POST …/foto` (multipart `image`, `alt?`), `PATCH …/foto/urutan {ids:[…]}`, `DELETE admin.foto-bibit`; `POST …/arsip` | price ≥ 0 integer; slug generated once; image rules (SECURITY §7); max 5 | create then redirect to edit for photos; the delete modal keeps its wording and now archives |
| Artikel `admin.articles` | `articles: {id,title,category,status,publishedOn,coverUrl}[]` + counts | | `DELETE` | | pencil enabled (edit page); no views column data (hide the column or show "–": the view counter was not approved) |
| Tulis/Ubah Artikel `admin.articleCreate`, `admin.articles.edit` | `article: {id?,title,category,summary,body:Doc,coverUrl,publishedOn,isFeatured,promotedProductId,status}\|null`, `categories`, `products:{id,name}[]` | | `POST/PUT {title,category,summary,body,cover(file)?,published_on?,is_featured,promoted_product_id?,status}`; `POST admin.articles.images.store` (body images) | body validated against the whitelist; `published` requires `published_on` (defaults to today) | "Simpan draf"/"Terbitkan" enabled; word count from the document; "Pratinjau" stays unavailable (no design) |
| Galeri & Testimoni `admin.gallery` | `photos:{id,url,caption,category,isVisible,position}[]`, `testimonials:{id,name,descriptor,quote,isVisible,position}[]` | | photo upload/update/delete/reorder; testimonial store/update/delete | | upload and add open existing `Modal`s; visibility switches persist |
| Pengaturan Kontak `admin.contactSettings` | `settings:{tagline,description,locationName,address,hours,directionsUrl,instagram,tiktok,copyright,openingMessage,orderMessage,orderMinQuantity,orderMaxQuantity,orderQuantityStep}`, `contacts:{id,name,role,description,whatsapp,display,isActive}[]` | | `PUT admin.contactSettings.update`; contacts `POST/PUT/DELETE`, order `PATCH` | phone normalized (`08…` → `628…`) and validated; activation requires a valid number; URLs `https`; `max ≥ min` | inactive contacts shown with the switch off; production values entered here |
| Akun `admin.account` (**new page**) | `user:{id,name,email}` | | `PUT admin.account`; `PUT admin.account.password {current_password,password,password_confirmation}` | password rules; email change needs current password | reuses `AdminCard`, `Input`, `Button` |

## 4. Fixture replacement and conflict resolution

| Fixture module | Replaced by | Disposition |
|---|---|---|
| `public/sample-products.ts`, `product-detail-content.ts`, `catalog/*`, `home-content.ts` (products) | `ProductCardData`/`ProductDetail` props | delete from production imports; keep type shapes only |
| `public/sample-articles.ts`, `article-detail-content.ts`, `article-listing-content.ts` | article props + `Doc` renderer | delete; the typed block renderer is replaced by the document renderer |
| `public/sample-testimonials.ts`, `public/gallery/gallery-content.ts` | gallery/testimonial props | delete |
| `config/public-site.ts` (`referenceFixtures`, `displayContacts`, empty `contacts`) | `site` shared prop | delete the fixtures; keep `PublicSiteContent`-like type as `SharedSite`; nothing is matched by array position |
| `admin/sample-transactions.ts`, `sale-content.ts` (initial sample), `history-content.ts` | transaction props | delete sample data; keep formatting helpers |
| `admin/sample-expenses.ts`, `dashboard-content.ts`, `reports/report-fixtures.ts` | `ReportQuery` props | delete; report types become the contract |
| `admin/catalog/*`, `articles/*`, `gallery/*`, `contact/*` content modules | admin props | delete samples; keep option lists that are code-owned enums (categories, availability labels) |
| `components/dev/fixtures.ts`, playground | – | stay for `/dev/components` only |
| Code-owned copy (about, home process, order notes, fulfilment notes, footer menu, tagline defaults) | remains in `*-content.ts` | not fixtures: static page copy (D-28 confirms no CMS) |

Conflict rule: public and admin samples disagree (addresses, hours, Instagram, articles, categories, visibility, aggregates); **no sample is migrated**. After integration each fact has one database source; the owner enters production values (settings, products, contacts) through the admin before launch, so the old conflicts disappear rather than being "resolved". Unverified contacts stay inactive.

## 5. Missing designs: blocking vs existing patterns

| Need | Status | Pattern to use |
|---|---|---|
| Detail Transaksi page, payment/void/refund/cancel/correct dialogs | no design, **not blocking** | `AdminPageHeader`, `AdminCard`, `AdminTable`, `StatusBadge`, `Modal`/`BottomSheet`, `Callout`, `Input`, `MoneyInput`, `DatePicker` |
| Edit transaction | reuse `SaleForm` | – |
| `Dibatalkan` order badge, `Sebagian` label | tiny `StatusBadge` addition (clay/neutral tone from existing palette) | existing badge mapping |
| Expense edit/delete | reuse entry panel/sheet and `Modal` | – |
| Product create | reuse `ProductForm` | – |
| Article edit, article preview | edit reuses editor; **preview stays unavailable** | – |
| Gallery photo and testimonial forms | `Modal` + `Input`/`Select`/file input | – |
| Contact add/edit/delete | `Modal`, existing switch rows | – |
| Account page, success/error banners, 403/404/419/500 pages | new but compose existing components | `Callout`, `AdminCard` |
| `QuantityStepper` typed input and unbounded max (D-02) | **necessary component change** within the design system | field already exists (read-only); enable typing, keep buttons |
| Public article renderer for `blockquote`/`image` | small renderer addition | existing article typography |
| Tablet layouts, loading skeletons | existing skeleton guidance (AGENTS) | – |
| `Panel Foto.png` desktop login composition | still undrawn; login stays centered as implemented | – |
Nothing here blocks implementation; no unrelated page is redesigned.
