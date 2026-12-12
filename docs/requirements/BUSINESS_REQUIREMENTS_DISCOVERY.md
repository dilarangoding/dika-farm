# Business Requirements Discovery (Phase 9A)

What the backend must support, classified by strength of evidence. Findings and field-level detail live in `BACKEND_DISCOVERY_AUDIT.md` (referred to as **Audit**); relationships in `MODULE_DEPENDENCIES.md`; the question inventory in `DISCOVERY_CHECKPOINT.md` (referred to as **Checkpoint**). Decision IDs (BO-, PS-, TX-, PY-, ER-, RP-, CM-, MD-, AU-, AR-) are defined there.

**Classes:** CONFIRMED (explicit user approval recorded in docs) · OBSERVED (in an approved design or in the implementation) · PROVISIONAL (temporary frontend behavior) · PROPOSED (audit suggestion) · OPEN (needs stakeholder) · CONFLICT (sources disagree). Nothing here promotes OBSERVED or PROVISIONAL behavior to CONFIRMED.
**Priority classes (§7):** E = essential for the initial operational release · U = required for complete approved-UI integration · O = optional enhancement · D = deferred · BD = blocked by missing design · BB = blocked by a business decision.
Evidence sources: `[D]` approved design (as transcribed in the implementation or docs; finals not re-opened in this session), `[F]` frontend implementation, `[DOC]` project documentation, `[BE]` backend source.

---

## 1. Confirmed requirements (CONFIRMED)

Only decisions the user explicitly recorded; this list is short on purpose. It contains **no business rule**: `docs/PROJECT.md` states business rules "are not specified… Phase 9 work".

| ID   | Requirement                                                                                                                                                                                                                                                                                                                                         | Source                                                      |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| C-01 | The product is a public catalog website plus an admin app (bookkeeping + content), Indonesian UI, built with Laravel + Inertia + React.                                                                                                                                                                                                             | `AGENTS.md`, `docs/PROJECT.md`                              |
| C-02 | Frontend phases through 8 are implemented; the user manually verified Phase 8.1 and confirmed its corrections acceptable (overall confirmation; no individual check recorded as passed).                                                                                                                                                            | user message (this session), `docs/PROGRESS.md`             |
| C-03 | Phase 9 (Backend Discovery and Database Design) is authorized; this session is 9A discovery only. No backend implementation without further authorization.                                                                                                                                                                                          | user message (this session)                                 |
| C-04 | The temporary local-only access boundary is environment gating, not authorization, and must be replaced by real authentication and role checks during backend integration.                                                                                                                                                                          | `docs/ARCHITECTURE.md` Phase 7A, `routes/web.php` comments  |
| C-05 | Approved technical decisions: Radix primitives, Lucide icons, React DayPicker, no `cva`; Recharts deferred and resolved as "not required for these references"; no editor/upload/chart dependency installed.                                                                                                                                        | `docs/ARCHITECTURE.md` Phase 2, 7B                          |
| C-06 | Local database is MySQL 8.4 in Docker Compose; session/cache/queue use the database driver.                                                                                                                                                                                                                                                         | `docs/ARCHITECTURE.md` Local database                       |
| C-07 | Multi-contact floating WhatsApp is approved; WhatsApp destinations are configurable; displayed contacts and verified destinations are kept separate; production numbers are unconfirmed.                                                                                                                                                            | `docs/COMPONENTS.md` C-05, `docs/ARCHITECTURE.md` Phase 8.1 |
| C-08 | Project rules that constrain backend work: visual completeness (documented UI stays present with accessible unavailable states), design-system `Calendar`/`DatePicker`/`DateRangePopover` for all date selection, application-controlled date formatting, no dependency changes without approval, one task per page, update `PROGRESS.md` per task. | `AGENTS.md`                                                 |

---

## 2. Observed requirements (OBSERVED)

Strength: **strong** = stated in approved copy or consistent across several finals/fixtures; **moderate** = one design/implementation only. Each row is a requirement the backend would need to honor _if the design is taken at face value_; none is confirmed.

### 2.1 Public site and ordering

| ID   | Requirement                                                                                                                                                                                  | Strength | Source                                                          |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------- |
| O-01 | The website sells seedlings priced per polybag, in categories, each with an availability label; prices are displayed.                                                                        | strong   | [D][F] `sample-products.ts:33`                                  |
| O-02 | The order form hands off to WhatsApp; the approved intro says no account is needed and data is not stored on the website.                                                                    | strong   | `order-content.ts:26` [D]                                       |
| O-03 | Payment and shipping cost are agreed directly on WhatsApp; the website shows only an estimate ("Perkiraan", final price agreed on WhatsApp).                                                 | strong   | `order-content.ts` footnote; stepper PDF text [D]               |
| O-04 | Order inputs: buyer name, product, quantity, receiving method (pickup at the garden / delivery "se-Pulau Jawa"), pickup date or delivery address, optional notes, WhatsApp recipient choice. | strong   | `order-form.tsx` [D]                                            |
| O-05 | The public site shows at least two WhatsApp contacts and a chooser; the owner and manager are named contacts.                                                                                | moderate | [D] floating WhatsApp spec                                      |
| O-06 | Public catalog supports search by name, category and availability filters.                                                                                                                   | moderate | [D][F] `catalog-content.ts` (status option list is PROVISIONAL) |
| O-07 | Product detail shows gallery, price, availability, specs (Umur bibit, Tinggi, Karakteristik, Manfaat), description, related products, care-guide link, bulk-order WhatsApp button.           | strong   | [D][F]                                                          |
| O-08 | Public articles have category, excerpt, body, cover, author/date/reading-time meta and a promoted product.                                                                                   | moderate | `article-detail-content.ts:29` [D]                              |
| O-09 | Public gallery (photos with captions, category chips) and testimonials (quote, name, descriptor) exist.                                                                                      | moderate | [D][F]                                                          |
| O-10 | Business information appears on every page: tagline, description, address, hours, contacts, Instagram, copyright.                                                                            | strong   | [D][F] `public-site.ts`                                         |

### 2.2 Products and inventory

| ID   | Requirement                                                                                                                                                                                                                                                                                                                                    | Strength         | Source                               |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------ |
| O-11 | Availability is selected from four labels (Tersedia, Terbatas, Masa Semai, Habis); "exact stock is not shown on the website".                                                                                                                                                                                                                  | strong           | `catalog-content.ts:35,43` [D]       |
| O-12 | "Terbatas" means visitors are asked to confirm quantity on WhatsApp before ordering.                                                                                                                                                                                                                                                           | moderate         | `catalog-content.ts:39` [D]          |
| O-13 | A product has base price, unit, Latin name (optional), age, height, polybag size, benefit, traits, short description with a character limit, category.                                                                                                                                                                                         | moderate         | `product-form.tsx` [D]               |
| O-14 | A product has up to five photos, JPG/PNG up to 2 MB, the first being the cover.                                                                                                                                                                                                                                                                | moderate         | `product-form.tsx:25,160` [D]        |
| O-15 | A product can be shown/hidden on the homepage and in the catalog, and can have its WhatsApp bulk button shown/hidden; one care article can be linked.                                                                                                                                                                                          | moderate         | `product-form.tsx:165` [D]           |
| O-16 | Deleting a product removes it from the website catalog, requires confirmation, and **sales history that used it remains stored in the bookkeeping** (dialog text: "Riwayat penjualan yang memakai {name} tetap tersimpan di buku kas"); hiding ("Tampil di katalog" off) is offered as the non-destructive alternative ("datanya tetap aman"). | strong           | `delete-product-modal.tsx:25-28` [D] |
| O-17 | No stock quantity, batch, reservation, adjustment or loss concept exists in any design.                                                                                                                                                                                                                                                        | strong (absence) | audit §5.1                           |

### 2.3 Sales, payments

| ID   | Requirement                                                                                                                                                                                                                                   | Strength | Source                              |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------- |
| O-18 | A sale records date, buyer name, optional WhatsApp, one or more items (product, quantity, editable unit price), one agreed delivery charge, receiving method with address/estimated date, payment status, order status, deposit amount, note. | strong   | `sale-content.ts:48` [D]            |
| O-19 | Total = Σ(quantity × unit price) + delivery charge; fixture arithmetic confirms it for all sample rows.                                                                                                                                       | strong   | `sale-content.ts:71`, fixtures      |
| O-20 | Payment state (Lunas / DP / Belum Dibayar) is distinct from order state (Disiapkan / Selesai).                                                                                                                                                | strong   | [D] two controls, two badge domains |
| O-21 | DP is a free nominal; outstanding = total − received.                                                                                                                                                                                         | strong   | fixtures (40 %, 50 %)               |
| O-22 | "Tandai lunas" records a settlement date and optional note and settles the remaining balance.                                                                                                                                                 | moderate | `mark-paid-modal.tsx:48` [D]        |
| O-23 | History lists transactions with search, payment-status filter with counts, month filter and pagination (page size 8).                                                                                                                         | moderate | [D] (month meaning unresolved)      |
| O-24 | Rupiah amounts are whole numbers (digits-only inputs, no decimals).                                                                                                                                                                           | moderate | `money-input.tsx` [F]               |

### 2.4 Expenses and reporting

| ID   | Requirement                                                                                                                                                                                                                                                                                                          | Strength                                  | Source                         |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------ |
| O-25 | An expense has a date, one category from a short list, a description and an amount; monthly total and category breakdown are shown.                                                                                                                                                                                  | strong                                    | [D][F]                         |
| O-26 | Reports exist for Harian, Mingguan, Bulanan, Tahunan, Kustom with four stats (pemasukan, pengeluaran, laba bersih, belum dibayar), a clustered bar chart, per-seedling recap (quantity + amount + "Ongkos kirim"), breakdown table, seedling and payment-status filters, CSV and PDF export buttons.                 | strong                                    | [D][F] `report-fixtures.ts:84` |
| O-27 | Report semantics inferred from fixture arithmetic: pemasukan by transaction date at full total incl. unpaid; receivable = total − received for unpaid/DP transactions dated in the period; delivery charge counted in pemasukan; laba bersih = pemasukan − pengeluaran; Monday-first weeks; inclusive custom ranges. | moderate (derived, never stated as rules) | Audit §5.5                     |
| O-28 | Dashboard shows month income/expense/profit/count cards, unpaid list with settlement action, best-selling seedlings, stock attention.                                                                                                                                                                                | strong                                    | [D][F]                         |

### 2.5 Content, media, access

| ID   | Requirement                                                                                                                                                                                                                                     | Strength | Source                          |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------- |
| O-29 | Articles have draft/published status, publish date (placeholder "Langsung saat diterbitkan", helper "Bisa diatur untuk tanggal lain"), category, summary, cover image, "show on homepage", rich body (bold, italic, H2, bullets, quote, image). | moderate | `article-editor.tsx` [D]        |
| O-30 | Admin list shows article views.                                                                                                                                                                                                                 | moderate | `article-content.ts:23` [D]     |
| O-31 | Gallery: photos with captions, drag-to-reorder, upload. Testimonials: name, city, quote, visibility switch, add.                                                                                                                                | moderate | `gallery-admin.tsx` [D]         |
| O-32 | Contact settings: contacts (name, number, description, visibility), opening-message template with `[nama bibit]`, address, hours, Google Maps link, Instagram, optional TikTok.                                                                 | strong   | `contact-settings-form.tsx` [D] |
| O-33 | Login by "Email atau nama pengguna" and password, "Ingat saya", "Lupa kata sandi?".                                                                                                                                                             | moderate | `login.tsx:38,51` [D]           |
| O-34 | An "Akun" area exists in mobile navigation; its content is undrawn.                                                                                                                                                                             | moderate | `admin-navigation.ts:91` [D]    |

---

## 3. Provisional behaviors (PROVISIONAL — must not be inherited as rules)

| ID   | Behavior                                                                                              | Where                                         | Why it is not a requirement                                                              |
| ---- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| P-01 | Quantity 10–200 step 10, initial 100                                                                  | `order-content.ts:14`                         | taken from a stepper sample; conflicts with "minimal 1" and with real sales of 300–1.200 |
| P-02 | Estimate = unitPrice × quantity                                                                       | `order-content.ts:54`                         | labelled "Perkiraan"; not a pricing rule                                                 |
| P-03 | WhatsApp message wording for orders and for the opening message                                       | `order-content.ts:62`, contact sample         | no approved template                                                                     |
| P-04 | Product select unknown/absent `?produk=` falls back to the first product                              | order page                                    | frontend convenience                                                                     |
| P-05 | Transaction price prefill from the product's sample price                                             | `sale-form`                                   | preview convenience, not a selling-price rule                                            |
| P-06 | Received = DP capped at total; Lunas ⇒ received = total; hidden DP field for non-DP                   | `sale-content.ts:75`                          | display arithmetic                                                                       |
| P-07 | Pickup state of the sale form hides address fields; mobile adds an "Estimasi jadwal ambil"            | sale form                                     | desktop pickup state undrawn                                                             |
| P-08 | Local filters: catalog, history, admin lists; chip counts; page size 8; month select non-filtering    | various                                       | client-side demos                                                                        |
| P-09 | Tandai Lunas trigger on mobile cards and Dashboard rows                                               | `mark-paid-modal.tsx`                         | no trigger drawn on Riwayat                                                              |
| P-10 | Mobile expense bottom sheet                                                                           | expenses                                      | undrawn                                                                                  |
| P-11 | Visibility switches: one `visible` value initialises both "Tampil di beranda" and "Tampil di katalog" | `product-form.tsx:73`                         | unresolved semantics                                                                     |
| P-12 | Gallery filter categories                                                                             | `gallery-content.ts:17`                       | invented so the chips work                                                               |
| P-13 | `contentEditable` + `execCommand` editor; word count                                                  | `article-editor.tsx:31`                       | preview-grade, output discarded                                                          |
| P-14 | Positional pairing of verified and display contacts                                                   | `order-form.tsx:143`                          | needs stable ids                                                                         |
| P-15 | Slug allow-lists in controllers                                                                       | controllers                                   | stand-ins for model binding                                                              |
| P-16 | Local-only admin gating, hard-coded account card                                                      | `routes/web.php:28`, `admin-navigation.ts:91` | not authorization                                                                        |
| P-17 | Fixture aggregates (dashboard stats, report series, expense summary)                                  | various                                       | not derived; mutually inconsistent (Audit §6)                                            |
| P-18 | Disabled save/publish/delete/export/upload controls                                                   | everywhere                                    | no backend                                                                               |

---

## 4. Proposed requirements (PROPOSED — audit suggestions, not decisions)

Kept proportional to a small business application. Each is a candidate answer to a Checkpoint question.

| ID    | Proposal                                                                                                                                                      | Rationale                                                              | Decision     |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------ |
| PR-01 | Keep WhatsApp as the only ordering channel; store nothing from the public form                                                                                | matches approved copy O-02; smallest scope                             | BO-01        |
| PR-02 | One `transaction` concept for sales (no separate public "order")                                                                                              | O-18 shows a single record carrying both fulfilment and payment        | BO-02        |
| PR-03 | Availability stays a manually set four-value status; no stock quantities                                                                                      | O-11, O-17                                                             | PS-01        |
| PR-04 | Transaction items store product name and unit price as sold (snapshot); products are archived/hidden, not hard-deleted, when referenced                       | O-16 says history survives product deletion; O-18 shows editable price | PS-03, TX-02 |
| PR-05 | Buyer name and optional phone stored on the transaction; no customer table yet                                                                                | no customer screen; cheap to add later                                 | TX-03        |
| PR-06 | Payments as individual records (amount, date, note) with payment status derived; v1 allows DP then full settlement                                            | O-21, O-22 have a settlement date and note; avoids stored-status drift | PY-01, PY-03 |
| PR-07 | Report all pemasukan by transaction date at full total and receivable by transaction date (current fixture semantics), provide cash view later if asked       | O-27                                                                   | RP-01        |
| PR-08 | Fixed expense category list (the seven in the entry form) stored as a constant/enum                                                                           | O-25                                                                   | ER-02        |
| PR-09 | One settings record for business info and a small ordered contacts list with stable ids and international-format numbers                                      | C-07, DC-10…13                                                         | CM-08        |
| PR-10 | Article body stored as one structured field matching the public block set; editor chosen to produce it                                                        | public renders typed blocks                                            | CM-01        |
| PR-11 | Product photos as an ordered child list (first = cover); gallery photos ordered list; files on a single configurable disk                                     | O-14, O-31                                                             | MD-01        |
| PR-12 | Admin users: existing `users` table, all administrators equal, login by email (username only if required), no roles in v1, accounts created by command/seeder | no role evidence                                                       | AU-01…AU-03  |
| PR-13 | Slugs generated once and stable; admin routes bind by id                                                                                                      | slug-keyed edit routes break on rename                                 | AR-2         |

---

## 5. Open decisions and conflicts

The full decision inventory (evidence, alternatives, recommendation, consequences, blocking flag) is in **Checkpoint §3**; it is not repeated here.

Requirement-level CONFLICTs (data-level conflicts are in Audit §6):

| ID   | Conflict                                                                                                                                                                                     | Sources                                                                         | Decision                                     |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------- |
| X-01 | Does availability "Habis"/"Masa Semai" prevent ordering? Dashboard: "Disembunyikan dari tombol pesan", mobile: "Tidak bisa dipesan sementara"; implemented order flow and catalog: no gating | `dashboard-content.ts:34,57` vs `order-form.tsx`, catalog                       | PS-02                                        |
| X-02 | Product visibility: "Tampil di beranda" (list), "Tampil di katalog" and "Tampilkan di Beranda" (edit page), Homepage hard-slices the first four                                              | `catalog-content.ts:14`, `product-form.tsx:165`, `home-featured-products.tsx:7` | PS-04                                        |
| X-03 | Operating hours: Senin–Minggu 07.00–17.00 WIB (public) vs Senin–Sabtu 07.00–16.00 and "Minggu dan hari besar tutup" (admin)                                                                  | `public-site.ts:76` vs `contact-settings-*`                                     | CM-08                                        |
| X-04 | Order quantity: stepper 10–200 step 10 vs "minimal 1" vs actual sales up to 1.200                                                                                                            | `order-content.ts:14`, `docs/INTERACTIONS.md`                                   | BO-04                                        |
| X-05 | Dashboard/report/expense aggregates do not agree with the transaction/expense fixtures or each other                                                                                         | Audit §6 DC-01–03                                                               | none (backend computes); confirm RP-01…RP-03 |
| X-06 | Rich-text capability in the editor (bold, italic, H2, bullets, quote, image) differs from the public block set (lead, heading, paragraph, steps)                                             | `article-editor.tsx`, `article-detail-content.ts:29`                            | CM-01                                        |
| X-07 | Login identifier "email atau nama pengguna" vs `users.email` only                                                                                                                            | `login.tsx:38`, `…create_users_table.php`                                       | AU-02                                        |
| X-08 | Display phone numbers (national "0813…") vs the link contract (international digits)                                                                                                         | `public-site.ts:76`, `whatsapp.ts:15`                                           | CM-08                                        |

---

## 6. Requirements the evidence does **not** support (do not assume)

A public order table or order status; order tracking; stock quantities, batches, reservations, adjustments, losses; customer accounts or customer list; payment gateway or online payment; payment methods; discounts or tax; transaction numbers on screen; receipts or invoices; expense receipts, approval workflow or deletion; roles or permissions; a general ledger or double-entry bookkeeping; cost of goods; report exports as a hard requirement; a public contact form; comments or likes; search server-side; multiple languages; multiple locations.

---

## 7. Prioritization

| Class                                                                                                                                                                                          | Items                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **E — essential for the initial operational release** (smallest coherent scope that supports the owner's actual workflow of selling seedlings, recording who owes what, and tracking spending) | Real admin authentication (replaces gating, C-04); product catalog persistence (O-01, O-11, O-13, O-15) and the public catalog/detail/home reading it; sales transaction create/list with items, delivery charge, payment/order status (O-18–O-21); Tandai Lunas (O-22); expense create/list (O-25); report and Dashboard figures computed from records (O-26–O-28, at least Harian–Tahunan and Kustom); business information and contacts managed in settings and feeding the public shell (O-10, O-32); WhatsApp hand-off with verified numbers (O-02–O-05) |
| **U — required for complete approved-UI integration**                                                                                                                                          | Article create/publish/list and public articles (O-08, O-29); gallery and testimonials management (O-09, O-31); product photos upload (O-14) and article cover; article body editor; per-product visibility/bulk-button/related-article (O-15); month filter semantics, pagination, search server-side; report filters and range recalculation; contact visibility switches; login "Ingat saya"                                                                                                                                                               |
| **O — optional enhancement**                                                                                                                                                                   | Report CSV/PDF export (buttons exist but disabled); article view counts (O-30); product photo reorder/removal; scheduled article publication; a customer list                                                                                                                                                                                                                                                                                                                                                                                                 |
| **D — deferred**                                                                                                                                                                               | Stock quantities and nursery batches; order/inquiry logging; roles; audit history; password recovery by mail; image processing; password-protected previews; tablet layouts                                                                                                                                                                                                                                                                                                                                                                                   |
| **BD — blocked by missing design**                                                                                                                                                             | Detail Transaksi and transaction edit/cancel/delete; product/photo/testimonial create forms; article edit; Akun/account management; desktop login; mobile expense form; empty/error/validation states; contact add/remove                                                                                                                                                                                                                                                                                                                                     |
| **BB — blocked by business decisions**                                                                                                                                                         | Everything under Checkpoint **P0** and **P1**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Frontend completeness is not backend readiness: every sliced screen is complete visually, yet most depend on at least one P0/P1 decision (payments, report semantics, product visibility and deletion, content model).

---

## 8. Traceability (requirement → evidence)

| Requirements                 | Primary evidence (file:line)                                                                                                                                                             | Secondary                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| O-01, O-06, O-07, O-11–O-16  | `js/c/public/sample-products.ts:33`; `js/c/admin/catalog/catalog-content.ts:14,35,43`; `js/c/admin/catalog/product-form.tsx:25,73,165`                                                   | `docs/ARCHITECTURE.md` Phase 5C/5D/7C       |
| O-02–O-05                    | `js/c/public/order/order-content.ts:14,26,54`; `js/c/public/order/order-form.tsx:143`                                                                                                    | `docs/INTERACTIONS.md` stepper, Phase 5D/5E |
| O-08, O-09, O-29–O-31        | `js/c/public/article/article-detail-content.ts:29`; `js/c/admin/articles/article-content.ts:23`; `js/c/admin/articles/article-editor.tsx:31`; `js/c/admin/gallery/gallery-content.ts:21` | `docs/ARCHITECTURE.md` Phase 7C             |
| O-10, O-32, P-14, X-03, X-08 | `js/config/public-site.ts:76,93`; `js/c/admin/contact/contact-settings-content.ts:12`; `js/lib/whatsapp.ts:15`                                                                           | `docs/ARCHITECTURE.md` Phase 8.1            |
| O-18–O-24                    | `js/c/admin/sales/sale-content.ts:48,71`; `js/c/admin/sample-transactions.ts:33,50`; `js/c/admin/transactions/mark-paid-modal.tsx:48`; `js/c/admin/transactions/history-content.ts:17`   | `docs/ARCHITECTURE.md` Phase 7A             |
| O-25, O-26–O-28, X-05        | `js/c/admin/sample-expenses.ts:13,36,45`; `js/c/admin/reports/report-fixtures.ts:84,131,247`; `js/c/admin/dashboard/dashboard-content.ts:17,47`                                          | `docs/ARCHITECTURE.md` Phase 7B             |
| O-33, O-34, C-04, P-16       | `js/pages/admin/login.tsx:38,51`; `js/config/admin-navigation.ts:91`; `routes/web.php:28`; `app/Http/Middleware/EnsureLocalEnvironment.php`                                              | `docs/PAGE_INVENTORY.md`                    |
| P-15, AR-2                   | `app/Http/Controllers/ProductDetailController.php:18`, `ArticleDetailController.php:18`, `AdminProductEditController.php`                                                                | –                                           |

---

## 9. Confirmed baseline (Phase 9B approval; supersedes the "open/proposed" status above)

On approval of `DECISION_REGISTER.md` (amendments A-1…A-12), the recommended proposals PR-01…PR-13 became **CONFIRMED** except where amended (PR-07 amended by A-7: five metrics; PR-08 by A-6; PR-09 by A-9; PR-11 by A-10; PR-12/13 as designed). Items O-/P-/X- above are re-classified as follows: P-01 (10–200 stepper) is **not** a rule (A-1); X-01 resolved by A-2; X-02 by D-06; X-03 and X-08 by A-9 (single source, normalized numbers); X-04 by A-1; X-05 resolved by computing from records; X-06 by the article document design; X-07 by D-24 (email login). Requirements the approved baseline adds or changes:

| ID   | Confirmed requirement                                                                                                                                        | Decision         |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| C-09 | WhatsApp hand-off only; no public persistence, no account, no order entity, reservation or tracking; admin records sales manually                            | D-01             |
| C-10 | Public quantity rules are global settings (default 1 / unlimited / step 1), public form only                                                                 | A-1              |
| C-11 | Availability is manual with the four statuses; behavior per A-2; no stock system                                                                             | D-04, A-2        |
| C-12 | Visibility flags (`is_listed`, `is_featured`) are independent of availability; products are archived, never deleted                                          | D-06, A-5        |
| C-13 | A transaction has items with historical snapshots; buyer data on the transaction; delivery charge in the total; no customer table or numbering; whole Rupiah | D-09, D-10       |
| C-14 | Order status `disiapkan/selesai/dibatalkan`; never deleted; protected edit and correction workflow; cancellation with reason/actor/time                      | A-3              |
| C-15 | Payments are positive records; status derived; overpayment rejected; void ≠ refund; no deletion                                                              | D-12, A-4        |
| C-16 | Expenses: fixed categories, soft delete with reason, no approvals/receipts                                                                                   | A-6              |
| C-17 | Five distinct metrics; "Selisih operasional" = Omzet − Pengeluaran; as-of receivables; shared Dashboard/report calculation                                   | A-7              |
| C-18 | CSV and PDF exports are in the initial scope                                                                                                                 | A-8              |
| C-19 | Single source for business settings; contacts with stable ids and normalized numbers; inactive until valid; real values entered later                        | A-9              |
| C-20 | Media rules: JPEG/PNG/WebP, 5 MB, ≤ 5 photos, safe storage and cleanup                                                                                       | A-10             |
| C-21 | Articles as validated structured documents, fixed categories, publish date, no view counter; gallery and testimonials with visibility and order              | D-19…D-21        |
| C-22 | Session login by email, no registration, no roles, rate-limited, admin routes always authenticated; password change; recovery deferred                       | D-24, D-25, D-27 |
| C-23 | Minimal actor/timestamp auditing where designed; no activity log                                                                                             | A-11             |

### 9.1 Business workflows

```mermaid
stateDiagram-v2
    [*] --> Disiapkan: sale recorded
    Disiapkan --> Selesai: fulfilled
    Selesai --> Disiapkan: reopened (edit)
    Disiapkan --> Dibatalkan: cancel (reason, payments voided or refunded)
    Selesai --> Dibatalkan: cancel (same rules)
    Dibatalkan --> [*]
```

```mermaid
flowchart TD
    S[Sale recorded] --> PS{Payments}
    PS -->|none| U[Belum dibayar]
    PS -->|0 < paid < total| P[DP / sebagian]
    PS -->|paid = total| L[Lunas]
    U -->|record payment| P
    P -->|record remainder| L
    P -->|record payment| P
    L -->|void wrong payment| P
    L -->|refund received money| P
    P -->|void or refund| U
    L & P & U -->|cancel after void/refund = 0| C[Dibatalkan]
```

Product: draft-free; `listed/unlisted` and `featured/not featured` toggles; `tersedia ⇄ terbatas ⇄ masa_semai ⇄ habis` set manually; `archive` removes from the app (history kept). Article: `draft → published` (publish date ≤ today makes it visible), back to draft allowed. Contact: created inactive; activated only with a valid normalized number. Public ordering: product → form → WhatsApp message (no server write) → owner and buyer agree → admin records the sale → payments/settlement → reports.
