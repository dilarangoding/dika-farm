# Implementation Roadmap and Acceptance Criteria (Phase 9F)

Dependency-aware plan for Phase 10. Six substantial batches executed autonomously from one master prompt (`PHASE_10_IMPLEMENTATION_PROMPT.md`). Design references: `DATABASE_DESIGN.md`, `FINANCIAL_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `BACKEND_ARCHITECTURE.md`, `INERTIA_CONTRACTS.md`, `DECISION_REGISTER.md`.

## 1. Dependency graph

```mermaid
flowchart LR
    B1[B1 Foundation and auth] --> B2[B2 Settings, products, media]
    B1 --> B3[B3 Sales, payments, expenses]
    B2 --> B3
    B3 --> B4[B4 Dashboard, reports, exports]
    B2 --> B5[B5 Articles, gallery, testimonials, public finish]
    B4 --> B6[B6 Integration and release readiness]
    B5 --> B6
```

B5 depends only on B1–B2 and may run before B3/B4; the default order is B1 → B2 → B3 → B4 → B5 → B6 because the owner's operational value (sales, money) lands first.

## 2. Dependency approvals (record before the relevant batch)

| ID                                                                                                                                | Item                                                                                                                  | Needed by           | If not approved                                                            |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------- |
| A-1                                                                                                                               | `barryvdh/laravel-dompdf`                                                                                             | B4 (PDF export)     | print-optimized HTML page labelled "Unduh PDF"; record as a limitation     |
| A-2                                                                                                                               | TipTap packages (`@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-image`)                     | B5 (article editor) | block editor from existing components                                      |
| A-3                                                                                                                               | change test configuration to a MySQL test schema (`phpunit.xml`, `.env.example`, compose init for `dikafarm_testing`) | B1                  | sqlite tests; financial concurrency tests marked skipped (not recommended) |
| The master prompt states that approvals are granted only when the user's Phase 10 message says so; otherwise the fallbacks apply. |

## 3. Batches

### Batch 1 — Backend foundation and authentication

- **Scope:** configuration, conventions, authentication, route protection, account page, error pages, test infrastructure, shared types.
- **Dependencies:** none (A-3 for MySQL tests).
- **Migrations:** alter `users` (`deleted_at`).
- **Backend:** `config/dikafarm.php`; DB connection timezone; `BusinessDate`, `PhoneNumber` helpers; enums; `LoginController`/logout, `LoginRequest`, login/exports rate limiters, `EnsureUserIsActive`, `AuthenticateSession`, security-headers middleware; Artisan commands `dikafarm:create-admin`, deactivate/reactivate; admin routes registered unconditionally under `auth`+`active`, playground unchanged; `HandleInertiaRequests` shares `auth.user` (minimal) and `flash`; account controller (name/email/password); Inertia error pages (403/404/419/500); seeder guarded to local; shared test helpers (`actingAsAdmin`).
- **Frontend:** login page submits (email field label, errors, throttle message, "Ingat saya"); sidebar/mobile account card from `auth.user`; logout wired; Akun page (new) and its bottom-nav destination; flash `Callout`; `domain.ts` types; remove `adminAccountPlaceholder`.
- **Acceptance:** an unauthenticated visit to any `admin.*` route (except login) redirects to login in every environment; valid login reaches the dashboard; failures are generic; the 6th attempt in a minute is throttled; logout invalidates the session; deactivated users cannot log in and existing sessions are rejected; password change requires the current password and logs out other sessions; no public registration route; admin routes no longer depend on `APP_ENV`; playground 404 outside local.
- **Automated:** Pest feature tests for login success/failure/throttle, logout, `active` middleware, guest redirects for **every** admin route (route-list loop), password change, create/deactivate commands (last-admin guard), `/dev/components` 404 in non-local, route:list assertions; Pint; types check; build.
- **Manual:** log in/out on desktop and mobile; session expiry message (419); verify account page and error pages visually; production-like check with `APP_ENV=production`.
- **Completion:** all above green; `docs` updated (PROGRESS, ARCHITECTURE security note); one commit per coherent unit.

### Batch 2 — Business settings, products and media

- **Scope:** business settings and contacts, product catalog with images, public catalog/detail/home/order/contact/about integration.
- **Dependencies:** B1.
- **Migrations:** `business_settings`, `contacts`, `articles` (needed for the FKs; content UI in B5), `products`, `product_images`; add the two cross FKs.
- **Backend:** `BusinessSettings::current()`, `Contact` + normalization, `Product` scopes/enums, slug generation, `MediaStorage` (+ `media:prune`), `SyncProductImages` (≤ 5, order, cover), controllers/Form Requests/resources for settings, contacts, products, images, archive, visibility; public controllers with model binding by slug; `site` shared prop; factories and seeders (local only; no production fixture data).
- **Frontend:** contact-settings page (save, add/edit/delete/activate/reorder contacts, order quantity rules); catalog list (switch persists, "Tambah bibit" enabled), product create/edit (all fields, photos upload/reorder/remove, archive modal), delete wording unchanged; public home products, catalog, detail (availability behavior, specs, images), order form (rules, typed quantity stepper, recipients by id, availability handling), contact/about/footer/header/floating WhatsApp from `site`; remove product/site fixtures.
- **Acceptance:** products created/edited/archived appear/disappear on the public site; archived or unlisted products return 404 publicly; availability behaves as D-05/A-2; image rules enforced (type, content, 5 MB, ≤ 5, first = cover); a failed save leaves no orphan file; replacing/removing deletes the old file only if unreferenced; contacts activate only with a valid normalized number; `08…` input normalizes to `628…`; inactive contacts never produce links (controls stay visible and disabled); order rules from settings drive the public stepper (default min 1, no max, step 1); admin sales are unaffected by them.
- **Automated:** model/scope tests; upload tests (allowed/forbidden types, spoofed extension, oversize, dimension limit, failure cleanup, replace, reference check); contact normalization table tests; public route visibility tests; settings update tests; archive keeps referenced data; Pint/types/build.
- **Manual:** upload JPEG/PNG/WebP photos, reorder, cover change; toggle visibility and availability and inspect the public pages; enter real contact data and activate; verify header/footer/contact/order pages show settings values and neutral wording when empty; mobile layout checks.
- **Completion:** all public product/settings fixtures removed from production imports; checklists done; docs updated.

### Batch 3 — Sales, payments and expenses

- **Scope:** transactions, items, payments, refunds, corrections, cancellations, history/detail/edit screens, settlement, expenses.
- **Dependencies:** B1, B2 (products).
- **Migrations:** `transactions`, `transaction_items`, `payments`, `payment_refunds`, `transaction_corrections`, `expenses` (+ CHECK constraints).
- **Backend:** models/factories; `SaveTransaction`, `RecordPayment`, `VoidPayment`, `RefundPayment`, `VoidRefund`, `CancelTransaction`, `CorrectTransaction` per `BACKEND_ARCHITECTURE.md` §5 with locks and `submission_token`; `withPaidAmounts()` scope; controllers/requests for sales, history filters (q, status, month, pagination 8), transaction detail, payments, expenses (create, update, soft delete with reason, restore command).
- **Frontend:** Catat Penjualan submits (price prefill editable, deposit/Lunas, pickup state on desktop using the mobile composition, validation errors); Riwayat server filtering/pagination with derived badges; new Detail Transaksi page and dialogs (payment, void, refund, cancel with per-payment resolution, correction); Tandai Lunas posts a payment (amount defaulting to the remainder, date, note); edit page via `SaleForm`; Pengeluaran create/edit/delete with reason; `Dibatalkan` badge; remove transaction/expense fixtures.
- **Acceptance:** totals are always server-computed and equal `Σ items + delivery`; sale items keep name/unit/price after product edits or archiving; payment status derives correctly (belum/sebagian/lunas); overpayment rejected; concurrent payments cannot overpay; duplicate submit with the same token creates one record; payments and transactions cannot be deleted; transactions with payments cannot change protected fields except by correction (reason, snapshot, `after_total ≥ effective paid`); cancellation requires reason and resolution of active payments, keeps history, and blocks further payments; void ≠ refund exactly as specified; expense soft delete requires a reason and is recoverable by command; every actor/instant column set as designed.
- **Automated:** the canonical dataset of `FINANCIAL_SPECIFICATION.md` §4 seeded in tests; action tests for each invariant I1–I9; two-connection concurrency test; validation tests; history filter tests; MySQL CHECK constraints verified; Pint/types/build.
- **Manual:** record unpaid/DP/paid sales; settle in two steps across dates; void and refund; cancel with and without money; correct a paid transaction; edit an unpaid one; create/edit/delete expenses; mobile sheets.
- **Completion:** acceptance and automated green; docs updated.

### Batch 4 — Dashboard, financial reports and exports

- **Scope:** `ReportQuery`, Dashboard, five report periods, filters, chart/breakdown, CSV and PDF export.
- **Dependencies:** B3 (A-1 for PDF).
- **Migrations:** none (indexes already in B3; add any index revealed by `EXPLAIN`).
- **Backend:** `ReportQuery` implementing `FINANCIAL_SPECIFICATION.md` §2 (omzet, kas diterima, pengembalian, piutang as-of, pengeluaran, selisih, counts, recap, series, breakdown); Dashboard and report controllers with deferred props; `ReportRange`/filters validation; CSV and PDF exporters over the same data; export throttle.
- **Frontend:** Dashboard and report pages bound to props (Laba bersih → **Selisih operasional**, new Kas diterima/Pengembalian lines with existing stat/table patterns, Mingguan enabled, filters active, range popover applies, skeletons), export buttons enabled; remove report/dashboard/expense-summary fixtures.
- **Acceptance:** every number in `FINANCIAL_SPECIFICATION.md` §4 reproduces exactly; Dashboard figures equal the report for the same range; historical piutang uses as-of rules; filters behave per §2.1; exports contain the same figures as the page, with title, period, filters, generation time, Indonesian labels; CSV numeric cells are raw integers; PDF is a readable A4 report.
- **Automated:** `ReportQuery` tests (examples 4.2–4.7), tie-out identity test, Dashboard-vs-report consistency test, export content tests (CSV parsing, formula-injection guard, PDF response headers), filter tests, boundary tests (week Monday start, inclusive custom range, `cutoff` at Jakarta midnight, month edges), performance sanity with a seeded year of data.
- **Manual:** compare a real month with the owner's records; export both formats and open them; mobile report views.
- **Completion:** acceptance green; docs updated.

### Batch 5 — Content management and remaining public integration

- **Scope:** articles with editor and public rendering, gallery, testimonials, homepage sections, remaining fixture removal.
- **Dependencies:** B1, B2 (media, settings); A-2 for the editor.
- **Migrations:** `gallery_photos`, `testimonials` (articles created in B2).
- **Backend:** `Article` model/scopes, `ArticleDocument` validation and reading time, article CRUD (status, publish date, featured, promoted product, cover, body images), gallery and testimonial CRUD/ordering/visibility; public controllers for articles, gallery, home sections.
- **Frontend:** article list/create/edit with the editor (TipTap or fallback), cover upload, publish controls; public article list/detail with the document renderer (quote/image added); gallery admin (upload, edit, reorder, visibility, delete), testimonial admin; public gallery/testimonials/home sections; remove article/gallery/testimonial fixtures; product ↔ article links both directions.
- **Acceptance:** drafts and future-dated articles are invisible publicly; published articles render the body faithfully; invalid nodes/marks/paths are rejected; reading time computed; gallery and testimonials honor visibility and order; files follow the media rules; no fixture module remains in public/admin production code paths.
- **Automated:** `ArticleDocument` tests, publication visibility tests, upload tests, ordering tests, public page tests, fixture-removal check (no imports of deleted modules; `grep` assertion in CI step), Pint/types/build.
- **Manual:** write and publish an article with headings, lists, quote and image; view on desktop/mobile; reorder gallery; toggle testimonials.
- **Completion:** acceptance green; docs updated.

### Batch 6 — Integration and release readiness

- **Scope:** cross-module verification, security review, regression fixes, performance and accessibility checks, release preparation.
- **Dependencies:** B4, B5.
- **Migrations:** none (only fixes).
- **Backend/Frontend:** end-to-end scenarios (below), route/middleware audit, N+1 review, index review with `EXPLAIN`, error-state pass, empty-state pass, copy review (Indonesian), `route:cache`/`config:cache` compatibility, `storage:link` and `media:prune` scheduling, `docs/ARCHITECTURE.md`/`PAGE_INVENTORY.md`/`PROGRESS.md`/`ROADMAP.md` reconciliation, removal of dead code and the temporary local gate for admin, production checklist document, first-admin and data-entry procedure.
- **Acceptance:** all earlier acceptance criteria hold; the end-to-end scenarios pass: (1) admin logs in, enters settings and a contact, activates it, creates products with photos, sees them publicly; (2) visitor builds a WhatsApp message with the configured recipient; (3) admin records a DP sale, settles later, reports tie to Dashboard; (4) cancel with refund, void a wrong payment, correct a paid transaction; (5) record and delete an expense and re-read the report; (6) publish an article and see it; (7) deactivated user locked out; (8) unauthenticated admin access attempts all fail; (9) exports match the page.
- **Automated:** full Pest suite green on MySQL; Pint clean; type check, lint/format check and production build green; route audit test; security tests (§SECURITY 4); seeded performance check.
- **Manual:** full manual regression across public desktop/mobile and admin desktop/mobile; the existing manual checklists (AD, AM, PC and public sets) executed by the user and recorded; a restore test of a database backup; production-like dry run.
- **Completion:** final report with commit hashes, test evidence and any unmet items.

## 4. Cross-batch rules

- Commit after each coherent unit (Conventional Commits, no AI attribution, no push); update `docs/PROGRESS.md` after each batch; never skip a failing check.
- Keep the accepted visual design; any UI addition uses existing components (INERTIA_CONTRACTS §5).
- Delete a fixture module only in the batch that replaces its consumers; a batch must leave the app working.
- No dependency beyond A-1–A-3 without explicit approval.
- Run `vendor/bin/pint --dirty --format agent` after PHP changes and the project type/lint/build commands before finishing a batch; run the narrowest relevant Pest tests while developing, the full suite at batch end.

## 5. Production-readiness requirements (not blockers for Phase 10 code)

Real business data entered by the owner (address, hours, Instagram/TikTok, **WhatsApp numbers**, products, photos, content) with contacts activated only when valid; first administrator account; HTTPS, secure cookies, `APP_DEBUG=false`; database backup and restore procedure; PHP upload limits ≥ 6 MB; `storage:link`; hosting decision for file storage (disk may change); cron for `media:prune`; owner acceptance of the report definitions (Selisih operasional wording) with a real month; domain/DNS; monitoring/log rotation.
