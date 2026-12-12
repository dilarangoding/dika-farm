# Discovery Checkpoint (end of Phase 9A)

Single place for discovery status, the decision inventory, database-design blockers and next-session instructions. Evidence: `BACKEND_DISCOVERY_AUDIT.md` (**Audit**). Requirement classes: `BUSINESS_REQUIREMENTS_DISCOVERY.md` (**Requirements**). Relationships: `MODULE_DEPENDENCIES.md` (**Dependencies**).

## 1. Status

| Item | State |
|---|---|
| Phase 9A (audit and requirements discovery) | **Complete** (static inspection only; nothing run; the design PNGs/PDFs were not re-opened, see Audit §9) |
| Phase 9B–9F | **Complete.** Business baseline approved with amendments (`DECISION_REGISTER.md`); design set: `DATABASE_DESIGN.md`, `FINANCIAL_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `BACKEND_ARCHITECTURE.md`, `INERTIA_CONTRACTS.md`, `IMPLEMENTATION_ROADMAP.md`, `PHASE_10_IMPLEMENTATION_PROMPT.md`. Original design images still not inspected (register §0) |
| Database schema / ERD | **Designed** (documents only; no migration exists) |
| Backend code, migrations, auth, storage, validation | None created; `User` model and starter migrations only |
| Decisions confirmed by a stakeholder | The consolidated register (28 decisions) is approved with 12 amendments; sections 3–5 below are the historical question inventory, superseded by `DECISION_REGISTER.md` where they differ. Blockers B1–B7 are cleared. |

Phase 8.1 manual verification: the user confirmed overall that the Phase 8.1 corrections are acceptable; individual checks (PC-01–PC-14) are not recorded as passed.

## 2. How to read the inventory

- **Pri:** P0 = answer before any schema work (changes tables, relationships or keys, or affects several modules); P1 = answer before the module is designed (changes columns, enums or module scope); P2 = can be decided during implementation or deferred without schema risk.
- **Blocks DB:** Yes = changes tables/relationships/keys · Columns = adds or removes columns/enums only · No = logic or configuration.
- **Recommended** options are audit proposals sized for a small business. They are **not confirmed**; the decision status stays OPEN until a stakeholder answers.
- Evidence references are in the Audit (§ and DC- ids) and the Requirements (O-, P-, X- ids). Questions already answered by the project docs (stack, UI language, date controls, visual completeness, local-only gate is temporary) are deliberately not repeated.

## 3. Stakeholder questions

### 3.1 Business operation and public ordering

| ID · Pri · Blocks | Question and current evidence | Why it matters | Alternatives → consequences | Recommended |
|---|---|---|---|---|
| **BO-01** · P0 · Yes · Affects ORD, SAL, REP | Must the website store anything a visitor submits, or is WhatsApp the whole channel? Evidence: approved order copy "Tanpa daftar akun, data tidak disimpan di website"; footnote "Pembayaran dan ongkos kirim disepakati langsung di WhatsApp"; no confirmation screen exists (O-02, O-03). | Decides whether any public-facing table, validation, spam protection and confirmation page exist. | **A** hand-off only → no tables, approved copy stays true. **B** inquiry log → one table, copy must change, spam/rate-limit work. **C** stored order → order tables, status lifecycle, confirmation page (undrawn), copy change. | **A** |
| **BO-02** · P0 · Yes · Affects ORD, SAL, PAY, PRD | If anything is stored, is a public order the same thing as an admin sale or a distinct entity? Evidence: admin sale form is manual and entered after the chat ("Ongkir sudah disepakati di WhatsApp"); no link drawn between them. | Distinct entities mean two lifecycles and a conversion step; one entity keeps the schema small. | One `transaction` concept (admin-created) → simplest. Order + sale with conversion → more tables, status mapping, duplicate-prevention. | One concept, admin-created (follows from A) |
| **BO-03** · P2 · No | Does the buyer need to track an order online? Evidence: none; no tracking page, no account. | Would require identifiers exposed publicly and a public status page. | No → nothing. Yes → public lookup and tokens. | No (defer) |
| **BO-04** · P1 · Columns · Affects ORD, SAL, PRD | Quantity rules: minimum, maximum, step, minimum transaction value. Evidence: stepper 10–200 step 10 initial 100 (P-01) vs "minimal 1" (input helper) vs sales of 300, 500, 1.200 (DC-14); callout "Butuh ratusan bibit?" routes large buyers to WhatsApp. | Per-product minimums would be columns; global rules are configuration. | Global config → no schema. Per-product min/step → columns. No limits in the form → free number. | Global config, owner-set values |
| **BO-05** · P1 · No · Affects ORD, SAL | Pickup and delivery rules: pickup date availability and lead time (calendar shows days 1–6 disabled for an unstated reason), pickup time, delivery coverage ("se-Pulau Jawa" is hard-coded copy), delivery charge basis, required customer fields on the public form (only the name today). Evidence: Order form, Dashboard copy, `docs/INTERACTIONS.md`. | Defines validation and what the message must contain; none changes the stored schema under option A. | Free-form (current) vs rule-checked dates/regions. | Keep free-form agreed over WhatsApp; no disabled dates |
| **BO-06** · P1 · Columns · Affects ORD, BIZ | Who receives the message and what does it say? Evidence: recipient cards (Pak Sutaryo, Wisnu Handika), per-contact visibility switch, two different templates (order vs "[nama bibit]" opening message), positional matching of display and verified contacts (DC-12). | Needs stable contact ids and one template owner. | Buyer chooses recipient (current) vs default recipient vs round-robin. One editable template vs code-owned. | Buyer chooses among visible contacts; templates editable in settings |

### 3.2 Product and stock management

| ID · Pri · Blocks | Question and current evidence | Why it matters | Alternatives → consequences | Recommended |
|---|---|---|---|---|
| **PS-01** · P0 · Yes · Affects PRD, ORD, SAL, REP | Is availability a manually chosen label, derived from stock quantities, or both? Evidence: a four-value segmented control; note "Jumlah stok pasti tidak ditampilkan di website"; no quantity field, batch, adjustment or loss anywhere (O-11, O-17). Dashboard prose "sisa bibit siap jual sedikit" suggests the owner knows stock informally. | A stock ledger is the largest possible schema addition (quantities, adjustments, batches, deduction on sale, negative stock rules). | **Manual label only** → one column. **Stock quantity per product** with manual adjustments → quantity + movements table, sale deduction rules. **Batches/production** → nursery batch entities, age tracking. | Manual label only; revisit only if the owner asks for stock counts |
| **PS-02** · P1 · No · Affects PRD, ORD | Do "Habis" and "Masa Semai" prevent ordering? Evidence conflict X-01: Dashboard says Mangklid is "Disembunyikan dari tombol pesan" / "Tidak bisa dipesan sementara"; implemented catalog and form do not gate; "Terbatas" asks visitors to confirm quantity. | Defines public query and form behavior; also whether admin may still record a sale for an unavailable product. | Block ordering for Habis/Masa Semai vs show only a label vs allow ordering and let the owner decide in chat. | Label plus disabled order button for Habis; admin sales never blocked |
| **PS-03** · P0 · Yes · Affects PRD, SAL, REP | What happens to a product that has sales when it is deleted? Evidence: dialog states sales history "tetap tersimpan di buku kas" and offers hiding as the safe alternative (O-16). | Decides whether a product row may disappear (history needs a snapshot) or is archived (foreign key stays valid). | **Archive** (soft delete) with sale items referencing it. **Hard delete** + sale items hold name/price snapshot (no FK). **Both**: archive while referenced, delete otherwise. | Items always store name and unit price as sold; delete archives when referenced |
| **PS-04** · P1 · Columns · Affects PRD, public Home/Catalog | What do the visibility controls mean? Evidence X-02/DC-06: list column "Tampil di beranda", edit page "Tampil di katalog" and "Tampilkan di Beranda", Homepage hard-slices the first four products, hidden products still appear in the public catalog fixtures. Also featured count and order. | Two independent flags vs one; whether featured items are ordered or count-limited. | One flag (listed everywhere) vs two flags (catalog, featured on home) + optional sort order. | Two flags: listed in catalog, featured on home; featured ordering by manual position or most recently updated |
| **PS-05** · P1 · Columns · Affects PRD, public Katalog | Is the category list fixed or manageable? Evidence DC-07: public chips Perkebunan, Buah, Kayu, **Lainnya**; admin Perkebunan, Kayu, Buah; Home tiles with example text hard-coded. | A managed list is a table with ordering; a fixed list is a constant. | Fixed list (with or without Lainnya) vs managed categories. | Fixed list including Lainnya; no category admin |
| **PS-06** · P1 · Columns · Affects PRD, Detail | Which product fields exist and how structured? Evidence: Latin name (optional), age, height, polybag size, benefit, traits (all free text today), short description with limit, unit ("polybag, batang"), price per unit, bulk-WhatsApp switch, one care article (O-13, O-15). Is there more than one price (tiers, "harga partai besar")? Detail text says bulk price is negotiated on WhatsApp. | Free-text columns are cheap; numeric ranges or price tiers change the model. | Free text + single base price vs structured ranges vs tiered prices. | Free text + single base price per unit |

### 3.3 Sales transactions

| ID · Pri · Blocks | Question and current evidence | Why it matters | Alternatives → consequences | Recommended |
|---|---|---|---|---|
| **TX-01** · P2 · No | Is a human-readable transaction number needed? Evidence: none shown in any list, modal or form. | Numbering schemes are hard to change once printed or quoted. | None (id only) vs sequential per year vs custom. | Internal id only for now |
| **TX-02** · P0 · Yes · Affects SAL, PRD, REP | Does each sale item keep the unit price as sold, and are discounts, tax or rounding rules ever needed? Evidence: the unit price is an **editable** column prefilled from the product (P-05); reports multiply quantity by a constant price; no discount/tax field. | If prices are read live from products, every past sale and report changes when a price changes. | Snapshot name + unit price on item (recommended) vs live reference. Discount line vs none. | Snapshot on item; integer Rupiah; no discount or tax |
| **TX-03** · P0 · Yes · Affects SAL, REP | Is there a customer entity (repeat buyers such as CV Kopi Serayu, groups) or just a name and phone typed on each sale? Evidence: sale form has buyer name and optional WhatsApp only; no customer list, search or screen; history searches buyer/contact text. | Adding a customer table later is a migration plus data matching; deciding now avoids duplicate buyers. | Fields on the sale only. Customer table linked optionally. Customer table required. | Fields on the sale only; nullable customer link added later if repeat-buyer features appear |
| **TX-04** · P1 · Columns · Affects SAL, REP | Delivery charge: one amount per sale, counted as revenue? Evidence: single "Ongkos kirim (disepakati)" field; report recap row "Ongkos kirim" inside the total (O-27); fixture rows carry no shipping field. | Determines whether shipping is a column on the sale or a line item, and report totals. | Column on sale, part of total (current) vs line item vs outside revenue. | Column on sale, included in total |
| **TX-05** · P1 · Columns · Affects SAL, PAY, REP | Edit, cancel, delete lifecycle. Evidence: edit pencil on each history row (disabled) but no Detail/Edit/Cancel design (missing design); order status has only Disiapkan and Selesai. | Cancellation or deletion changes what reports include; soft-delete and history columns. | Edit allowed, no delete, cancel as a status. Edit + soft delete. Locked after payment. | Edit allowed; cancellation as a status; no hard delete. Needs a design first |
| **TX-06** · P1 · Columns · Affects SAL | Order status set and transitions beyond Disiapkan → Selesai (e.g., Dikirim, Dibatalkan)? Evidence: two values and two badge tones in the finals (`StatusBadge` order domain). | Enum values stored; transitions affect admin UI. | Two statuses vs add Dibatalkan/Dikirim. | Two plus Dibatalkan (if TX-05 agrees) |
| **TX-07** · P2 · No | Required fields, date vs date-time, rounding. Evidence: date only; integer Rupiah (digits-only inputs); no validation exists. | Validation and column types. | Date vs timestamp; fields required by minimum viable record. | Date only; name and one item required |

### 3.4 Payments and settlement

| ID · Pri · Blocks | Question and current evidence | Why it matters | Alternatives → consequences | Recommended |
|---|---|---|---|---|
| **PY-01** · P0 · Yes · Affects PAY, SAL, REP | How are payments modeled: amounts on the sale, or separate payment records? Evidence: three states (Lunas/DP/Belum Dibayar), free-nominal DP, Tandai Lunas with its own date and note that pays the **remainder**; history shows a "Dibayar …" caption; fixture DPs are 40 % and 50 %. | The most expensive redesign candidate: columns cannot hold payment dates and notes for a deposit and a settlement without growing awkwardly; a ledger supports history and corrections. | **Columns on sale** (paid amount, settled date, note) → simple, only one settlement. **Payment records** (amount, date, note) → supports DP, settlement, partials, corrections. | Payment records; v1 UI allows DP then settling the remainder |
| **PY-02** · P1 · No · Affects PAY | Settlement semantics: partial settlement, overpayment, underpayment, reversal, correction. Evidence: modal shows total, received, remainder ("Pelunasan diterima"); no partial amount field, no reversal. | Validation and screens. | Full remainder only vs arbitrary amounts with a running balance; reversal by deleting the payment vs a reversal record. | Full remainder only; corrections by editing/deleting the payment record |
| **PY-03** · P0 · Yes (couples to PY-01) · Affects PAY, SAL, REP | Is the payment status stored or derived from payments? | A stored status can contradict the amounts; derived status simplifies queries but needs a rule for zero-total and rounding. | Derived from payments vs stored and kept in sync. | Derived |
| **PY-04** · P2 · Columns | Payment method (transfer, cash), DP date, payment date at recording. Evidence: no method field; notes mention "Transfer BRI" in free text. | Report on payment date needs a stored date; methods are an enum. | Free-text note only vs method column. | Free-text note; payment date stored |

### 3.5 Expenses and financial reporting

| ID · Pri · Blocks | Question and current evidence | Why it matters | Alternatives → consequences | Recommended |
|---|---|---|---|---|
| **ER-01** · P1 · Columns · Affects EXP, REP | Expense lifecycle: edit, delete, receipts, approval? Evidence: edit pencil (disabled); no delete, receipt, approval or filter design. | Soft delete and attachments change the table and storage needs. | Edit + hard delete. Edit + soft delete. Receipts attachment. | Edit and delete with confirmation (needs design); no receipts, no approval |
| **ER-02** · P1 · Columns · Affects EXP, REP | Expense category list: fixed or managed, and which labels. Evidence DC-07: entry form has seven (Benih, Media tanam, Polybag, Pupuk, Perawatan bibit, Transportasi, Lainnya); summary legend has six with "Perawatan & lainnya"; mobile legend order differs. | Reports group by category; renaming later breaks history if labels are stored as text. | Fixed seven vs fixed six vs managed list. | Fixed list of the seven entry-form categories; fix the legend as a design correction |
| **RP-01** · P0 · Yes · Affects REP, SAL, PAY | Revenue recognition basis: is pemasukan the full total on the transaction date (current fixtures), or money actually received on payment dates? Evidence: weekly/daily bars include unpaid sales at full total (O-27); label "Pemasukan" suggests cash; docs say "omzet". | Determines whether payment dates must be stored and reported, and what "laba bersih" means. | **Accrual by transaction date** (current) vs **cash by payment date** vs both views. | Accrual by transaction date as default, with payment dates stored so a cash view stays possible. Rename label if cash is not meant |
| **RP-02** · P1 · No · Affects REP, Dashboard | "Belum lunas/belum dibayar" scope: only transactions dated in the period (weekly Rp6.250.000, yearly Rp9.250.000 in fixtures) or all outstanding regardless of date? Dashboard caption and row list conflict (DC-01). | Dashboard card vs report card semantic. | Period-scoped vs all-time (Dashboard) vs both. | All-time on Dashboard; period-scoped in reports (as fixtures) |
| **RP-03** · P1 · No · Affects REP | Profit definition and inclusions. Evidence: printed "Pemasukan dikurangi pengeluaran"; shipping inside pemasukan; no cost of goods, tax or discount. | Confirms the formula and whether delivery charge counts as income. | Pemasukan − pengeluaran (current) vs with COGS. | As printed; shipping included |
| **RP-04** · P2 · No · Affects REP | Calendar rules: week start (Monday observed, 30 Nov – 6 Des), custom range inclusive, timezone, partial current period ("Desember sampai tanggal 6"). | Query boundaries. | Monday-first vs Sunday-first; inclusive vs exclusive ends. | Monday–Sunday, inclusive ranges, Asia/Jakarta |
| **RP-05** · P2 · No · Affects Dashboard | Dashboard metric set and definitions: which fourth card (desktop "Transaksi tercatat" vs mobile "Belum dibayar"), "Naik 12% dari November" comparison rule, "Bibit terlaris bulan ini" top-N and month label, "Stok perlu perhatian" inclusion (Terbatas and Habis only). | Defines queries and the cards that stay. | Follow desktop vs mobile vs union. | Keep all drawn cards; comparison to the previous full month |
| **RP-06** · P2 · No · Affects History | Meaning of the Riwayat month select (it shows December over November rows and does not filter). | Filter semantics. | Filter by transaction month vs remove. | Filter by transaction month |
| **RP-07** · P2 · No · Affects REP | Do "Semua bibit" and "Semua status bayar" filters change all four stats? Expenses cannot be filtered by seedling. | Defines what the report returns when filtered. | Filter revenue/recap only vs hide expense/profit when filtered. | Filter sales-derived figures; show expenses as "tidak berlaku" when a seedling is selected |
| **RP-08** · P2 · No · Affects REP | Are CSV and PDF exports required? Evidence: buttons exist, disabled; "ikut terunduh di CSV dan PDF". | Dependency choice (PDF), scope. | Both vs CSV only vs defer. | Defer; CSV first if wanted |

### 3.6 Content and media management

| ID · Pri · Blocks | Question and current evidence | Why it matters | Alternatives → consequences | Recommended |
|---|---|---|---|---|
| **CM-01** · P1 · Columns · Affects ART, public Baca | Article body format and editor. Evidence X-06: editor offers bold, italic, H2, bullets, quote, image; public renders lead, heading, paragraph, steps (title + items); no quote or image. | Drives the editor dependency (not installed, approval required), storage format and sanitisation. | Sanitised HTML, Markdown, or structured blocks matching the public renderer; minimal editor vs full editor library. | Structured/sanitised content matching what the public page renders; choose the editor in Phase 9C after the block set is agreed |
| **CM-02** · P1 · Columns · Affects ART | Article metadata and publication: author (public "Tim DikaFarm"), reading time, categories (two conflicting sets, DC-07), view counts (admin list column), draft/published, future publish date ("Bisa diatur untuk tanggal lain"). | Which are columns, which are computed; view counting adds tracking. | Author fixed text vs user; reading time computed; views tracked vs dropped; scheduled publish vs publish-now only. | Author default "Tim DikaFarm"; reading time computed; categories fixed list; drop views for v1; publish date ≤ today shows, no scheduler |
| **CM-03** · P1 · Columns · Affects ART, PRD | Article ↔ product links. Evidence: product form chooses one care article; public article has a promoted-product block with no admin field. | Two independent links vs one relation. | Product → article only; article → product only; both. | Both, each set where the design draws it; add the missing article-side field after approval |
| **CM-04** · P1 · Columns · Affects GAL, public Galeri | Gallery model: categories (public chips Semai, Polybag, Kegiatan kebun are invented), visibility, ordering (drag), maximum count, per-photo form (undrawn). | Columns on photo; chips need a source. | Category column vs drop chips; hide switch vs none. | Category column, visibility column, manual position |
| **CM-05** · P1 · Columns · Affects GAL | Testimonial fields: name, city/role descriptor, quote, visibility, order, source (real customers? sample names equal customer names such as "Bu Rina"). | Public descriptor ("Petani kopi · Purwokerto") has no admin field. | Add role field vs drop role; order by manual position vs newest. | name, descriptor text, quote, visible, manual position |
| **CM-06** · P2 · No · Affects Home | Homepage sections: counts and selection rules (products 4, articles 2, testimonials 2). | Determines flags/ordering and queries. | Flag + position vs latest N. | Flags for products and articles; latest visible testimonials |
| **CM-07** · P1 · No · Affects public pages | Which text stays in code and which becomes editable? No admin screen exists for Beranda hero/category tiles, Tentang Kami copy and claims, process steps, fulfilment notes, order notes, footer menu, tagline, description, copyright; hard-coded values (DC-17: "sejak 2007", "se-Pulau Jawa", unit "polybag"). | Prevents an unplanned CMS; some values (tagline, description) may be expected editable. | Code-owned (current) vs add to Pengaturan Kontak vs new module. | Code-owned, except tagline/description/copyright if the owner wants them in settings |
| **CM-08** · P0 · Yes · Affects BIZ, public shell, ORD | Business info and contacts: one settings record plus an ordered contact list with stable ids; stored phone format (displayed national "0813…" vs required international for `wa.me`, DC-13); hours as text or structure; conflicting address/hours/Instagram (DC-10); who is the source of truth. | Feeds every public page and every WhatsApp link, so it is needed for the first release; wrong identity or format repeats the positional-matching problem. | Settings table + contacts table vs config file; text hours vs structured days/times. | Settings record + contacts list, international numbers stored (display formatted), text hours |
| **MD-01** · P1 · No · Affects MED | Storage and limits. Evidence: JPG/PNG, 2 MB, ≤5 per product, first = cover (copy); filesystem default is local private disk. Where do files live (server disk vs object storage), who may access them (public URL vs signed)? No provider selected. | Deployment, backup, URLs stored in the database. | Local public disk vs object storage; public vs private. | Decide with the hosting plan; store relative paths and use the configured disk |
| **MD-02** · P2 · Columns · Affects MED | Image handling: removal and reorder (undrawn), alt text/descriptions, dimensions, resizing, thumbnails, naming, orphan cleanup, article body images (button disabled). | Image child tables carry position and alt text; cleanup policy. | Minimal (store original) vs generated sizes. | Original only; position + optional alt; delete files when the record is removed |

### 3.7 Authentication and administrative access

| ID · Pri · Blocks | Question and current evidence | Why it matters | Alternatives → consequences | Recommended |
|---|---|---|---|---|
| **AU-01** · P1 · Columns · Affects ADM, all admin | How many administrators, and do roles differ? Evidence: owner and manager are named contacts; account card "Pak Sutaryo / Pemilik"; no screen differs by role. | Roles add a column or table and authorization checks everywhere. | All admins equal vs owner/staff roles vs permissions. | All administrators equal; no roles |
| **AU-02** · P1 · Columns · Affects ADM | Login identifier: login says "Email atau nama pengguna"; `users` has only `email`. Evidence X-07. | A username column and unique constraint, or relabel the field. | Email only vs add username. | Email only; relabel the field (design copy change) |
| **AU-03** · P2 · No · Affects ADM | Account creation and password recovery: "Lupa kata sandi?" link; mail driver is `log`; no mail service. | Mail provider and screens. | Seeded/command-created accounts, reset by command, or mail reset. | Command/seeder creation; recovery by an administrator; link hidden until supported |
| **AU-04** · P2 · No · Affects ADM | "Akun" destination and logout: mobile tab exists with no design. Session lifetime 120 min, "Ingat saya" present. | Screen design before implementation. | Account page (name, password change, logout) vs logout only. | Design a minimal account page later |
| **AU-05** · P2 · Columns · Affects ADM, SAL, EXP, PAY | Audit trail: should records store who created/changed them? Evidence: no author or history anywhere. | Retrofit needs backfill; columns are cheap now. | None vs created_by on sales/payments/expenses vs full history. | Nullable created-by on sales, payments, expenses |

## 4. Technical decisions for Phase 9C (not stakeholder questions)

| ID | Decision | Current evidence | Note |
|---|---|---|---|
| AR-1 | How fixtures are replaced by Inertia page props (per page, shared TS domain types, keeping presentation-only data separate) | Audit §2.3 | No REST API; no new patterns without need |
| AR-2 | Slug vs id route binding; slug immutability | DC-11; slug-keyed admin edit route | Recommended: stable slug on public routes, id on admin |
| AR-3 | Image disk and URL strategy | MD-01 | depends on hosting |
| AR-4 | Validation home (Form Requests) and shared Rupiah/date rules | no validation exists | conventional Laravel |
| AR-5 | Report aggregation by query vs stored totals | fixtures are not derived | start with queries |
| AR-6 | Timezone and week conventions | RP-04 | Asia/Jakarta, Monday-first |

## 5. Database-design blockers

Schema design must not start until these are answered (all OPEN):

| # | Blocker | Decisions | If wrong |
|---|---|---|---|
| B1 | Whether public submissions are stored and whether order ≠ sale | BO-01, BO-02 | new tables and a conversion workflow appear late |
| B2 | Payment model and status derivation | PY-01, PY-03 | rewrite of sale/payment tables and every report |
| B3 | Whether stock quantities exist | PS-01 | adds a movements ledger and touches sales |
| B4 | Product deletion vs history and the price snapshot | PS-03, TX-02 | history or reports break when products change |
| B5 | Customer entity or not | TX-03 | duplicate-buyer cleanup migration |
| B6 | Report basis (accrual vs cash) | RP-01 | whether payment dates must exist and be reportable |
| B7 | Business info and contacts identity/format | CM-08 | wrong positional contacts, unusable WhatsApp links |

P1 decisions (PS-04, PS-05, PS-06, TX-04–TX-06, ER-01, ER-02, CM-01–CM-05, MD-01, AU-01, AU-02) must be answered before their own module's tables are drawn but do not block the core operational schema (B1–B7).

## 6. Recommended discovery sequence (Phase 9B)

1. **Order, sale and payment core** — BO-01, BO-02, TX-02, TX-03, TX-04–TX-06, PY-01–PY-04. Everything else (reports, dashboard, product deletion) depends on it. Use the fixture arithmetic (Audit §5.5) as the discussion aid.
2. **Reporting semantics** — RP-01–RP-08, ER-01, ER-02. Confirm the inferred O-27 rules or replace them; decide the cash/accrual basis with a worked example from the owner's own month.
3. **Products and stock** — PS-01–PS-06, BO-04–BO-06. Settle availability meaning, visibility flags and deletion before drawing the product tables.
4. **Business info, content and media** — CM-01–CM-08, MD-01, MD-02. Includes agreeing the article block set before choosing an editor dependency (needs approval).
5. **Access** — AU-01–AU-05.
6. **Phase 9C (needs authorization)** — draft ERD and migration plan from the answered decisions; page-by-page integration order; record AR-1–AR-6.

## 7. Next session instructions

- Do **not** start schema, migrations, models, controllers, auth, storage or validation until the owner/user answers the P0 decisions (B1–B7) and explicitly authorizes Phase 9B/9C.
- Read: this file §3, then Audit §5–§6 for the evidence of any question being discussed; open the relevant final PNGs when a decision depends on a design detail that Audit §9 marks as second-hand.
- For each answered question: set the decision status to CONFIRMED with the date and who answered, copy it to `docs/PROGRESS.md`/`ARCHITECTURE.md` as an approved decision, and update the Requirements classification (promote only what was answered).
- Do not edit fixtures to resolve conflicts; fixture reconciliation is a frontend-integration step after the data model exists.
- Do not add dependencies (editor, charts, PDF, media library) without separate approval.
- Keep `docs/PROJECT.md` stale rows (Audit §2.5) on the documentation backlog.
- Commit discovery updates separately from any later implementation; no AI attribution; do not push without authorization.

## 8. Resume guide for Phase 10 (supersedes §6–§7 above)

Everything needed to implement is in `docs/requirements/`: start from `PHASE_10_IMPLEMENTATION_PROMPT.md` (authoritative entry point), which lists the reading order and the six batches of `IMPLEMENTATION_ROADMAP.md`. Phase 10 requires explicit user authorization and the dependency approvals A-1 (PDF library), A-2 (TipTap), A-3 (MySQL test schema); fallbacks are documented. Open production inputs (not blockers): real contact numbers, address, hours, social accounts, product/content data, first administrator. Discovery must not be repeated; update the register only if a new business decision is made.
