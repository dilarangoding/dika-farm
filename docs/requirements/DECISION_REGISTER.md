# Decision Register (Phase 9B)

Consolidates the 48 stakeholder questions and 6 technical decisions of `DISCOVERY_CHECKPOINT.md` (question ids in parentheses) into **28 business decisions** and **6 technical decisions already resolved**. Evidence: `BACKEND_DISCOVERY_AUDIT.md` (Audit), `BUSINESS_REQUIREMENTS_DISCOVERY.md` (Requirements).

**How to answer:** reply "Approve baseline" to accept every recommended answer below, or "Approve baseline, except D-05, D-13 …" and state the alternative for each exception. Items marked **Input** also need facts only the owner has (values, real contact data); give them in the same reply. After confirmation, the design continues automatically through database design, security, architecture, contracts and the implementation roadmap.

## 0. Evidence gap: original design images not inspected

The Phase 9B instruction was to validate key evidence against the original PNG references. **This could not be done in this environment:** the file-read tool refuses image files (a hook treats them as text and redirects to a delegation tool that cannot decode images), and a delegated agent hit the same block. No workaround was attempted. Consequently every design-derived statement in the discovery documents remains second-hand (taken from implementation comments and `docs/ARCHITECTURE.md`). The decisions most dependent on that evidence are flagged **[verify design]**: D-01 (order form copy), D-05 and D-07 (availability text, delete dialog), D-12 and D-13 (Tandai Lunas modal, history captions), D-16 and D-17 (report/Dashboard labels), D-23 (contact settings), D-26 (login fields). To close the gap, either allow image reads (adjust the read hook for `docs/ui/**/*.png`) or confirm those texts yourself. No audit finding has been changed because no direct evidence contradicted it.

## 1. Already confirmed (no action)

Stack and conventions (`AGENTS.md`); Phase 8.1 overall acceptance; authorization of Phase 9 (all stages); the local-only gate is temporary and must be replaced by real authentication; approved technical choices (Radix, Lucide, DayPicker; no `cva`; charts not required); MySQL 8.4 locally; multi-contact floating WhatsApp approved with configurable destinations; project rules (visual completeness, design-system date controls, no dependency changes without approval). Full list: Requirements §1.

## 2. Technical decisions resolved without stakeholder input

| ID | Decision | Rationale |
|---|---|---|
| T-1 | Replace fixtures with Inertia page props page by page; shared TypeScript types; presentation-only data stays separate; no REST API (AR-1) | existing Inertia 3 architecture |
| T-2 | Public routes bind by stable slug; admin routes bind by id (AR-2) | slug rename must not break admin URLs |
| T-3 | Store relative file paths on a configured Laravel disk; hosting choice only changes the disk (AR-3, MD-01) | standard `Storage`; no provider chosen |
| T-4 | Validation in Form Requests; Rupiah as unsigned integers; dates as `DATE`, instants as `TIMESTAMP` in app timezone Asia/Jakarta (AR-4, TX-07) | Laravel convention; fixtures show whole Rupiah, date-only entry |
| T-5 | Reports computed by queries over records; no stored aggregates initially (AR-5) | fixtures are not derived; small data volume |
| T-6 | Weeks Monday–Sunday, custom ranges inclusive of both end dates, Asia/Jakarta (AR-6, RP-04) | observed in fixtures and calendar component |

## 3. Business decisions

Columns: **Rec.** = recommended answer (not yet confirmed). **Blocks DB** = changes tables/relationships/keys (Yes), columns only (Cols) or nothing (No).

### 3.1 Public ordering

| ID | Business question | Rec. | Alternatives | Consequence of the recommendation | Blocks DB |
|---|---|---|---|---|---|
| D-01 [verify design] (BO-01, 02, 03) | Is WhatsApp the whole ordering channel? | Yes: hand-off only; nothing from the public form is stored; no public account; no order entity, reservation or tracking; sales are recorded manually by admin | inquiry log; stored public order | no public write endpoints, no order tables; approved copy stays true | Yes |
| D-02 **Input** (BO-04, 05) | Order-form rules | Quantity min/max/step are owner-set global settings; pickup date and delivery address free-form, price and shipping agreed in chat; the "Perkiraan" estimate stays an estimate | per-product limits; validated delivery regions | settings keys, no per-product columns | No |
| D-03 (BO-06) | Recipients and message | Buyer picks among visible contacts; message templates are editable settings with `[nama bibit]` placeholder | default recipient; code-owned text | templates stored in business settings | Cols |

### 3.2 Product availability and stock

| ID | Business question | Rec. | Alternatives | Consequence | Blocks DB |
|---|---|---|---|---|---|
| D-04 [verify design] (PS-01) | Stock model | Availability is a manually set status (Tersedia, Terbatas, Masa Semai, Habis); no quantitative stock, batches or adjustments | stock count with adjustments; nursery batches | no inventory tables; sales never deduct stock | Yes |
| D-05 [verify design] (PS-02) | Does availability block ordering? | "Habis" disables the public order button and "Masa Semai" shows a note only; "Terbatas" asks to confirm by WhatsApp; admin can always record a sale | no gating; block Habis and Masa Semai | public query/UI rule, no schema | No |
| D-06 (PS-04) | Visibility vs availability | Separate concepts: `is_listed` (catalog) and `is_featured` (homepage, manual position); availability independent | single flag | two booleans + featured position on product | Cols |
| D-07 [verify design] (PS-03) | Removing a product | Archive instead of delete; archived products leave the public site and admin default list but remain referenced by history; hard delete only if never used in a sale | always hard delete with snapshots only | products keep an `archived_at`; "Hapus bibit" action archives | Yes |
| D-08 (PS-05, 06) | Categories and fields | Fixed category list (Perkebunan, Buah, Kayu, Lainnya); descriptive fields free text; one base price per unit; unit per product | managed categories; price tiers | category is an enum/constant; no category table | Cols |

### 3.3 Sales lifecycle and customer information

| ID | Business question | Rec. | Alternatives | Consequence | Blocks DB |
|---|---|---|---|---|---|
| D-09 (TX-01, 02, 03, 07) | What is a sale record? | One transaction with ≥1 items; each item snapshots product name, unit, quantity and unit price (editable per sale); buyer name and optional phone stored on the transaction; no customer table, no numbering, no discount or tax; whole Rupiah; date-only | customer table; invoice numbers | history immune to product edits; repeat-buyer features need later work | Yes |
| D-10 (TX-04) | Delivery charge | One agreed amount per transaction, part of the total and of omzet | outside revenue; line item | single column on transaction | Cols |
| D-11 (TX-05, 06) | Edit, cancel, delete | Editable; cancellation sets status "Dibatalkan" (excluded from reports, kept in history); no hard delete; order statuses Disiapkan, Selesai, Dibatalkan. Needs a Detail/Edit design later (existing patterns) | locked after payment; allow delete | status enum, no soft-delete table | Cols |

### 3.4 Payments and settlement

| ID | Business question | Rec. | Alternatives | Consequence | Blocks DB |
|---|---|---|---|---|---|
| D-12 [verify design] (PY-01, 03, 04) | Payment model | Separate payment records (amount, date, optional note); multiple per transaction; status derived: unpaid (0), partial/DP (0 < paid < total), paid (≥ total); a deposit entered at recording and a settlement are both payment records; no method field | columns on sale; stored status | payments table; "Tandai lunas" inserts the remainder as a payment dated by the picker | Yes |
| D-13 [verify design] (PY-02) | Corrections, reversal, overpayment | Overpayment rejected; partial payments allowed; a wrong payment is voided (kept, marked void with reason, excluded from totals); a transaction with active payments cannot be cancelled until they are voided or refunded | edit amounts in place; allow credit | `voided_at`/reason on payments; invariants in §D-12 hold at all times | Cols |

### 3.5 Expenses and financial reporting

| ID | Business question | Rec. | Alternatives | Consequence | Blocks DB |
|---|---|---|---|---|---|
| D-14 (ER-01, 02) | Expense rules | Date, category, amount, description; edit and delete with confirmation; no receipts, no approval; fixed seven categories (Benih, Media tanam, Polybag, Pupuk, Perawatan bibit, Transportasi, Lainnya); the summary legend is corrected to match | managed categories; receipts | one expenses table | Cols |
| D-15 [verify design] (RP-01) | Which figures are reported | Five distinct metrics: **Omzet** (transaction date, full total incl. delivery, excluding cancelled), **Kas diterima** (payments by payment date), **Piutang** (outstanding balance of non-cancelled transactions), **Pengeluaran** (expense date), **Selisih operasional** (omzet − pengeluaran) | omzet only; cash-basis only | all computed from the same tables; Dashboard and reports share one query set | No |
| D-16 [verify design] (RP-03) | Profit label | Rename "Laba bersih" to "Selisih operasional" unless you confirm it should mean profit; no cost of goods, tax or discount | keep "Laba bersih" | a one-label frontend text change at integration | No |
| D-17 (RP-02, 05, 06, 07) | Report definitions | Piutang on Dashboard is all-time; in reports it is as of the period end for transactions dated in the period; Riwayat month filter uses transaction date; seedling filter affects sales-derived figures only; Dashboard keeps all drawn cards, comparison with the previous full month | other scopes | query rules only | No |
| D-18 (RP-08) | Exports | Deferred; CSV first if later requested; buttons stay disabled | build PDF/CSV now | no export dependency | No |

### 3.6 Content, media and business settings

| ID | Business question | Rec. | Alternatives | Consequence | Blocks DB |
|---|---|---|---|---|---|
| D-19 (CM-01, 02) | Articles | Body stored as structured, sanitized content matching the public renderer (lead, heading, paragraph, steps); fixed category list; author default "Tim DikaFarm"; reading time computed; status Draf/Terbit with publish date (shown when ≤ today, no scheduler); no view counter; editor library is a later dependency approval | HTML, Markdown; view counts; scheduling | one body column (JSON/text), no tracking | Cols |
| D-20 (CM-03) | Article and product links | Both links exist: product → one care article, article → one promoted product (admin field added at integration) | one direction | two nullable references | Cols |
| D-21 (CM-04, 05, 06) | Gallery, testimonials, homepage | Gallery photo: image, caption, category, visible, position; testimonial: name, descriptor, quote, visible, position; homepage uses featured products and articles and the latest visible testimonials | no categories; fixed counts in code | plain ordered tables | Cols |
| D-22 **Input** [verify design] (CM-07, 08) | Business settings and contacts | One settings record (tagline, description, address, hours as text, map URL, Instagram, TikTok, copyright, message templates) and a contacts list with stable id, name, role, **normalized international number**, display format derived, visible, position; the page copy (Beranda, Tentang Kami, process steps, notes) stays in code; owner supplies the real address, hours, Instagram and phone numbers because admin and public samples conflict | copy editable in admin | settings and contacts tables; no positional matching | Yes |
| D-23 (MD-01, 02) | Media | JPG/PNG up to 2 MB, up to 5 product photos with the first as cover, original files only, files deleted with their record, public disk unless you require private storage; hosting choice may change the disk | generated sizes; object storage now | image child rows with position and optional alt text | Cols |

### 3.7 Administrative access

| ID | Business question | Rec. | Alternatives | Consequence | Blocks DB |
|---|---|---|---|---|---|
| D-24 [verify design] (AU-01, 02, 03) | Who can log in | Laravel session login with email and password; all administrators equal (no roles); no registration; accounts created by an Artisan command; login field relabeled "Email"; rate limiting on login | username; roles | existing `users` table suffices | Cols |
| D-25 (AU-03, 04) | Password recovery and account page | Deferred: no mail provider; a minimal account page (name, change password, logout) is added with an existing-pattern design at integration; "Lupa kata sandi?" stays unavailable until then | mail-based reset now | no extra tables | No |
| D-26 (AU-05) | Audit trail | `created_by` (and `voided_by` for payments) on transactions, payments, expenses; no full change history | none; full history | nullable foreign keys to users | Cols |
| D-27 | Production access | Local-only routing gate is removed for admin routes (authentication replaces it); the component playground stays local-only | – | no route is exposed unauthenticated | No |
| D-28 | Data from samples | No fixture value is loaded into production; initial data comes from the owner (products, contacts, settings) via an admin or a seeder you approve | seed fixtures | conflicts between public/admin samples are not "resolved", they are replaced | No |

## 4. Blockers cleared by approving the baseline

B1 (D-01), B2 (D-12, D-13), B3 (D-04), B4 (D-07, D-09), B5 (D-09), B6 (D-15), B7 (D-22). Remaining **Input** items: D-02 values, D-22 real contact/business data.

## 5. What happens after approval

Stages 9C (entities, ERD, tables, indexes, invariants, worked financial examples), 9D (authentication and security), 9E (architecture and Inertia contracts, page-by-page mapping), 9F (implementation batches with acceptance criteria and one master Phase 10 prompt) are produced in one pass and committed, then work stops at the Phase 10 boundary.
