# Backend Architecture (Phase 9E)

A conventional Laravel 13 monolith serving the existing Inertia 3 + React pages. Design only. Page props, form payloads and page-by-page integration: `INERTIA_CONTRACTS.md`. Tables: `DATABASE_DESIGN.md`. Money rules: `FINANCIAL_SPECIFICATION.md`. Security: `SECURITY_DESIGN.md`.

## 1. Principles

- Controllers, Form Requests and Eloquent models follow standard Laravel conventions (`php artisan make:*`, `AGENTS.md`).
- A domain class exists **only** where it protects a multi-record financial invariant (`App\Actions\Finance\*`), the shared report calculation (`App\Reports\ReportQuery`) or a cross-cutting helper that several modules need (`BusinessDate`, `PhoneNumber`, `MediaStorage`, `ArticleDocument`). Everything else lives in the controller and Form Request.
- **Not introduced:** REST API, repositories, generic service layer, DTO framework, CQRS, event sourcing, events/listeners (no consumer exists), queues (no async work), packages for auth/permissions/activity log/media.
- Data reaches React only through Inertia page props; mutations are Inertia form submissions (Wayfinder-typed URLs). No `fetch`/JSON endpoints except the report exports (file downloads).

## 2. Route organization (`routes/web.php`)

Existing route names used by the frontend through Wayfinder are **kept** (`home`, `catalog`, `product`, `order`, `about`, `gallery`, `contact`, `articles`, `article`, and `admin.*` names listed below); the two slug-controllers become model-bound.

| Area | Routes (verb · path → controller@method · name) |
|---|---|
| Public (GET only) | `/` HomeController (`home`); `/katalog-bibit` Public\CatalogController (`catalog`); `/katalog-bibit/{product:slug}` Public\ProductController@show (`product`); `/pemesanan` Public\OrderPageController (`order`); `/tentang-kami` (`about`); `/galeri` (`gallery`); `/kontak` (`contact`); `/artikel` (`articles`); `/artikel/{article:slug}` (`article`). Invokable controllers where there is one action. |
| Auth | `GET /admin/masuk` (`admin.login`), `POST /admin/masuk` (`admin.login.store`), `POST /admin/keluar` (`admin.logout`) in `Admin\Auth\*` |
| Dashboard | `GET /admin` Admin\DashboardController (`admin.dashboard`) |
| Sales | `GET /admin/penjualan/baru` (`admin.sales`) · `POST /admin/penjualan` (`admin.sales.store`) · `GET /admin/transaksi` (`admin.transactions`) · `GET /admin/transaksi/{transaction}` (`admin.transactions.show`) · `GET …/{transaction}/ubah` (`admin.transactions.edit`) · `PUT …/{transaction}` (`admin.transactions.update`) · `PUT …/{transaction}/koreksi` (`admin.transactions.correct`) · `POST …/{transaction}/pembatalan` (`admin.transactions.cancel`) |
| Payments | `POST /admin/transaksi/{transaction}/pembayaran` (`admin.transactions.payments.store`) · `POST /admin/pembayaran/{payment}/batal` (`admin.payments.void`) · `POST /admin/pembayaran/{payment}/pengembalian` (`admin.payments.refund`) · `POST /admin/pengembalian/{refund}/batal` (`admin.refunds.void`) |
| Expenses | `GET /admin/pengeluaran` (`admin.expenses`) · `POST` (`admin.expenses.store`) · `PUT /admin/pengeluaran/{expense}` (`admin.expenses.update`) · `DELETE /admin/pengeluaran/{expense}` (`admin.expenses.destroy`, body: `reason`). Restore is an Artisan command (no UI drawn). |
| Reports | `GET /admin/laporan-keuangan` (`admin.reports`) · `GET /admin/laporan-keuangan/ekspor/{format}` (`admin.reports.export`, `csv|pdf`) |
| Catalog | `GET /admin/katalog-bibit` (`admin.catalog`) · `GET …/baru` (`admin.catalog.create`) · `POST` (`admin.catalog.store`) · `GET …/{product}/ubah` (`admin.catalogEdit`, id binding) · `PUT …/{product}` (`admin.catalog.update`) · `PATCH …/{product}/tampilan` (`admin.catalog.visibility`) · `POST …/{product}/arsip` (`admin.catalog.archive`) · `POST …/{product}/foto` · `PATCH …/{product}/foto/urutan` · `DELETE /admin/foto-bibit/{image}` |
| Articles | `GET /admin/artikel` (`admin.articles`) · `GET …/baru` (`admin.articleCreate`) · `POST` (store) · `GET …/{article}/ubah` (`admin.articles.edit`) · `PUT`/`DELETE …/{article}` · `POST /admin/artikel/gambar` (body image upload, returns Inertia flash with path) |
| Gallery & testimonials | `GET /admin/galeri` (`admin.gallery`) · photos: `POST /admin/galeri/foto`, `PUT/DELETE /admin/galeri/foto/{photo}`, `PATCH /admin/galeri/foto/urutan` · testimonials: `POST /admin/testimoni`, `PUT/DELETE /admin/testimoni/{testimonial}` |
| Settings | `GET /admin/pengaturan-kontak` (`admin.contactSettings`) · `PUT` same path (business settings, `admin.contactSettings.update`) · contacts: `POST /admin/kontak`, `PUT/DELETE /admin/kontak/{contact}`, `PATCH /admin/kontak/urutan` |
| Account | `GET /admin/akun` (`admin.account`) · `PUT /admin/akun` · `PUT /admin/akun/kata-sandi` (`admin.account.password`) |
| Dev | `/dev/components` unchanged (local-only) |

Admin routes are one group: `Route::middleware(['auth','active'])->prefix('admin')->name('admin.')` (login/logout routes outside the `auth` part). Route-model binding: public `{product:slug}`/`{article:slug}` with `scopeVisible` conditions (404 for hidden/archived/unpublished), admin by id. Route cache is compatible.

## 3. Controllers

Thin: authorize (middleware), validate (Form Request), call an action or Eloquent, redirect with flash (`redirect()->route(...)->with('success', …)` / `back()`), or return `Inertia::render` with the contract props. Namespaces `App\Http\Controllers\Public\*` and `…\Admin\*`. Mutating controllers never compute totals or status; they call `SaveTransaction`, `RecordPayment` etc. The three existing slug controllers are replaced; `EnsureLocalEnvironment` remains only for the playground.

## 4. Eloquent models, enums and relationships

Models: `User`, `BusinessSettings` (static `current()`), `Contact`, `Product`, `ProductImage`, `Transaction`, `TransactionItem`, `Payment`, `PaymentRefund`, `TransactionCorrection`, `Expense` (`SoftDeletes`, custom columns), `Article`, `GalleryPhoto`, `Testimonial`. Factories and seeders for each (per `AGENTS.md`); factories produce valid snapshots/totals; no production seeder inserts fixture business data (D-28). Relationships follow the ERD: `Transaction hasMany items/payments/corrections`, `Payment hasMany refunds`, `Product hasMany images, belongsTo careArticle`, `Article belongsTo promotedProduct`, actor `belongsTo User` relations. Casts: dates as `date:Y-m-d` strings/`CarbonImmutable` via a `Date` cast helper, enums as backed enums.
PHP backed enums (`App\Enums`): `ProductCategory`, `Availability`, `ReceivingMethod`, `OrderStatus`, `PaymentStatus` (derived, never stored: `Unpaid|Partial|Paid`), `ExpenseCategory`, `ArticleStatus`, `ArticleCategory`, `GalleryCategory`; each provides `label()` for Indonesian display. Stored keys never equal display labels (DC-18).
Query scopes: `Product::visible()`, `Product::featured()`, `Article::published()`, `Transaction::withPaidAmounts()` (correlated subqueries for `paid_amount`, `refunded_amount`, `effective_paid`, derived `payment_status`), `Expense` soft-delete scope.
Policies: none (single boundary, SECURITY §3).

## 5. Domain actions and services (justified set)

| Class | Purpose | Notes |
|---|---|---|
| `Actions\Finance\SaveTransaction` | create/update a transaction and its items, compute `line_total/items_total/total_amount`, snapshot product name/unit, enforce I8 for transactions with payments | one `DB::transaction`; create may also record an initial payment (deposit/Lunas) through `RecordPayment` inside the same transaction |
| `RecordPayment` | lock transaction, validate not cancelled, overpayment check, insert | `submission_token` unique |
| `VoidPayment` / `VoidRefund` | mark void with actor/instant/reason; reject if active refunds (payment) | |
| `RefundPayment` | lock, validate Σ refunds ≤ amount, insert | |
| `CancelTransaction` | per-payment resolutions (void or refund), require EP = 0, set cancellation fields | |
| `CorrectTransaction` | snapshot to `transaction_corrections`, replace items/charge/date, require `after_total ≥ EP` | |
| `Reports\ReportQuery` | every aggregate in FINANCIAL_SPECIFICATION §2; consumed by Dashboard, report page and exports | pure queries, no state |
| `Support\BusinessDate` | `today()`, `cutoff(date)`, week/month/quarter ranges in Asia/Jakarta | single source of timezone logic |
| `Support\PhoneNumber` | normalize/validate/format WhatsApp numbers | |
| `Support\MediaStorage` | store validated image, replace, remove-after-commit, reference check, prune | §8 |
| `Support\ArticleDocument` | validate whitelist, compute reading time, extract image paths | §7 |
Actions are plain classes with an `execute()`/`__invoke` method, resolved by the container; they throw `ValidationException::withMessages([...])` for rule violations so controllers need no special handling.

## 6. Form Requests and validation

One Form Request per mutation (`StoreTransactionRequest`, `UpdateTransactionRequest`, `CorrectTransactionRequest`, `StorePaymentRequest`, `VoidPaymentRequest`, `RefundPaymentRequest`, `CancelTransactionRequest`, `StoreExpenseRequest`, `UpdateExpenseRequest`, `DestroyExpenseRequest`, `StoreProductRequest`, `UpdateProductRequest`, image/photo requests, `StoreArticleRequest`/`UpdateArticleRequest`, gallery/testimonial/contact/settings requests, `LoginRequest`, `UpdatePasswordRequest`). Rules per SECURITY §6; business invariants that need locked reads live in the actions, not the request. Admin sales do **not** apply the public quantity rules (D-02); only positive-integer and the storage upper bound. Indonesian messages in one language file.

## 7. Article body document

`articles.body` stores a ProseMirror-style JSON document: `{"type":"doc","content":[…]}` with whitelisted nodes (`paragraph`, `heading` level 2, `bulletList`, `orderedList`, `listItem`, `blockquote`, `image{path,alt}`) and text marks (`bold`, `italic`). The public renderer maps nodes to the existing article typography: the first paragraph renders as the "lead", an `orderedList` preceded by a heading renders as the "steps" block, `blockquote` and `image` are added to the renderer (minimal public addition required by the approved admin editor toolbar). `ArticleDocument::validate()` rejects unknown nodes/marks and image paths outside `articles/`; `readingMinutes()` = `max(1, ceil(words / 200))`. The editor is a client concern (dependency decision A-2); the stored format does not depend on it.

## 8. Media storage

`MediaStorage` wraps `Storage::disk(config('dikafarm.media_disk', 'public'))`. Directories: `products/`, `articles/` (+`articles/body/`), `gallery/`. `store(UploadedFile, dir)` validates content (SECURITY §7) and returns a relative path from `putFile`. Flow per mutation: (1) validate; (2) store new files; (3) `DB::transaction` writing rows (limits and positions under a product row lock); (4) `DB::afterCommit` deletes replaced/removed files if `!referenced($path)` (checked across `product_images.path`, `articles.cover_path`, `gallery_photos.path` and body-document images); (5) on any exception, delete the files stored in step 2. `php artisan media:prune` (scheduled daily or run by cron) deletes files older than 24 h that no record references. The product cover = lowest `position`; reorder rewrites positions 1..n. URLs for the frontend are produced by `Storage::url($path)` in the page-prop mapping; the database holds only relative paths. Requires `php artisan storage:link` in each environment.

## 9. Financial aggregation

Only `ReportQuery` implements §2 of the specification. Inputs: `ReportRange {from, to}`, `ReportFilters {productId?, paymentStatus?}`, `asOf` defaulting to `to` for reports and "now" for the Dashboard. Output arrays of integers (`omzet`, `cash_received`, `refunds`, `receivable`, `expenses`, `surplus`, `transaction_count`, `recap[]`, `series[]`, `breakdown[]`, `unpaid[]`). SQL uses date comparisons and the pre-computed UTC `cutoff` instant; no timezone SQL functions. One query per aggregate (≈ 10 per page); acceptable at this volume. No caching in v1.

## 10. Report exports (CSV and PDF are in scope, D-18)

Route `admin.reports.export` takes the **same query parameters** as the report page and builds the same `ReportQuery` result.
- **CSV:** `streamDownload`, UTF-8 with BOM (Excel), `;`-free standard comma delimiter; sections separated by blank rows: title row ("Laporan Keuangan DikaFarm"), period label and filters, "Dihitung pada" (Jakarta time), summary metrics (`metric,amount`), per-seedling recap, breakdown table; amounts as raw integers (no "Rp", no separators); dates `Y-m-d`; text cells formula-guarded.
- **PDF:** a Blade view rendered to PDF (A4 portrait, readable table styling, Indonesian labels, Rupiah formatted `Rp1.234.567`, title, period, filters, generation time). Simplest appropriate implementation: **`barryvdh/laravel-dompdf`** (pure PHP, no external binary) — **dependency approval A-1 required before Phase 10**. Fallback if not approved: a print-optimized HTML page (`@media print`) opened by "Unduh PDF" and printed to PDF by the browser; it uses the same view and data.
- Both honor period, product and payment filters; disabled-state rules from the existing design remain until Batch 4.

## 11. Pagination, filtering, sorting

- Server-side pagination with `->paginate(n)->withQueryString()` mapped to a concise `Paginated<T>` shape (`INERTIA_CONTRACTS.md` §1). History page size 8 (existing design), admin lists 10–20, public lists unpaginated (small).
- Filters come from query strings validated by small Form Requests or `request()->validate`: `q`, `status`, `month=YYYY-MM`, `kategori`, `ketersediaan`, `page`. Inertia `router.get(url, params, { preserveState, preserveScroll, replace })` is used for filter changes (debounced search), replacing today's local filtering; client-only filtering remains for the public catalog (all items loaded, no pagination) to keep the accepted interaction.
- Sorting is fixed per list (history: `transaction_date desc, id desc`; expenses: `expense_date desc, id desc`; catalog: `updated_at desc`; articles: `updated_at desc`); no user-controlled sort in v1.

## 12. Error handling and feedback

Validation errors → Inertia `errors` per field (existing `AdminField` helper text/aria-invalid patterns). Success feedback → flash `success` shown as the existing `Callout` (sky/info tone) at the top of the page, dismissible; failure → flash `error`. Domain violations from actions → field errors (e.g., `amount`). Error pages: Inertia `403/404/419/500` pages using existing layouts and Callout patterns (Inertia 3 custom exception handling). Optimistic updates are **not** used for finance; the visibility switches in lists may use Inertia optimistic updates with rollback. Loading states: Inertia `processing` disables submit buttons; deferred props with the existing skeleton pattern for Dashboard/report aggregates (AGENTS: add skeletons for deferred props).

## 13. Shared Inertia props and integration conventions

`HandleInertiaRequests::share`: `name`; `auth.user` (`{id,name,email}|null`); `flash` (`{success?,error?}`); `site` (public pages only, closure): business settings + active contacts; `orderRules` is page-specific, not shared. TypeScript domain types live in `resources/js/types/domain.ts` (shared) with page-prop types next to each page; Wayfinder: pages import `@/routes`, forms use `@/actions/App/Http/Controllers/...` `.form()`/`.url()` with `useForm`/`<Form>`; run `wayfinder:generate` after route changes (generated folders stay git-ignored).

## 14. Testing architecture

Pest feature tests per route/action using factories; financial tests use the canonical dataset of `FINANCIAL_SPECIFICATION.md` §4 and run on a **MySQL test database** (separate schema `dikafarm_testing`; CHECK constraints, row locks and JSON need MySQL semantics); the sqlite default in `phpunit.xml` is changed in Batch 1 (approval A-3: test infrastructure change). A concurrency test uses two database connections/processes to attempt simultaneous payments. Browser tests are not required; manual checklists per batch.

## 15. Configuration changes (Phase 10 Batch 1)

`config/dikafarm.php` (`timezone`, `media_disk`, `export` limits); `config/database.php` mysql `timezone => '+00:00'`; `app.timezone` stays UTC; `config/auth.php` unchanged; `.env.example` additions (`SESSION_SECURE_COOKIE`, `SESSION_SAME_SITE`); `bootstrap/app.php`: `redirectGuestsTo`, middleware aliases `active`, security-headers middleware, rate limiters in `AppServiceProvider`.

## 16. Significant technical decisions

| ID | Decision | Rationale |
|---|---|---|
| T-7 | DATETIME(UTC) for instants, DATE for business dates | 2038 limit; no session-timezone conversion |
| T-8 | BIGINT UNSIGNED integer Rupiah | no floats; headroom |
| T-9 | String-backed PHP enums, no MySQL ENUM | change cost |
| T-10 | Financial invariants in locked actions + CHECK constraints | concurrency safety without a ledger |
| T-11 | Product archive only | approved preference; RESTRICT FKs |
| T-12 | Corrections table with JSON snapshot instead of full versioning | minimal history that satisfies D-11 |
| T-13 | `payment_refunds` table; void ≠ refund | D-13 |
| T-14 | `submission_token` on transactions and payments | double-submit protection |
| T-15 | Article body as validated JSON document | no HTML sanitiser dependency; fits the approved editor |
| T-16 | Reports by live queries, no cache | small data, consistency |
| T-17 | Existing route names preserved | no frontend churn |

## 17. Dependency approvals needed in Phase 10

| ID | Dependency | Purpose | Fallback if not approved |
|---|---|---|---|
| A-1 | `barryvdh/laravel-dompdf` (Composer) | PDF export | print-optimized HTML page |
| A-2 | TipTap (`@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-image`) | rich-text editor producing the JSON document | block-based editor built from existing form components (paragraph/heading/list/quote/image blocks) |
| A-3 | change `phpunit.xml` and `compose.yaml`/`.env.example` for a MySQL test database | CHECK/lock/JSON-faithful tests | sqlite tests (financial concurrency tests skipped; not recommended) |
No other package is needed (CSV uses `fputcsv`, charts stay HTML/CSS, drag reorder uses up/down controls or native drag events, uploads use Laravel validation, auth uses core).
