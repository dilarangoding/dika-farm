# Database Design (Phase 9C)

MySQL 8.4 (InnoDB, utf8mb4_unicode_ci). Design specification only: **no migration, table or model exists yet.** Approved business baseline: `DECISION_REGISTER.md` (with amendments A-1…A-12). Money rules, formulas and worked examples: `FINANCIAL_SPECIFICATION.md`. Security: `SECURITY_DESIGN.md`. Evidence limitation: the original design PNGs were not inspected (register §0); stakeholder decisions are authoritative.

## 1. Domain entities and responsibilities

| Entity                           | Responsibility                                                                              | Mutable?                          |
| -------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------- |
| `users`                          | Administrators who log in and appear as actors                                              | deactivated, never removed        |
| `business_settings`              | Single record: public business info, message templates, public order quantity rules         | edited                            |
| `contacts`                       | Ordered WhatsApp contacts with stable id and normalized number                              | edited                            |
| `products`                       | Catalog items: descriptive data, base price, manual availability, visibility, archive state | edited; archived, not deleted     |
| `product_images`                 | Ordered photos (≤5, first = cover)                                                          | add/remove/reorder                |
| `transactions`                   | A sale: buyer, fulfilment, delivery charge, totals, order status, cancellation              | edited under rules; never deleted |
| `transaction_items`              | Sale lines with historical snapshots                                                        | replaced only by edit/correction  |
| `payments`                       | Money received against a transaction                                                        | immutable amount; voidable        |
| `payment_refunds`                | Money returned to a buyer for a received payment                                            | immutable; voidable               |
| `transaction_corrections`        | Audit snapshot of a financial correction of a transaction that has payments                 | append-only                       |
| `expenses`                       | Operational spending                                                                        | edited; soft-deleted              |
| `articles`                       | Guides with structured body, status, publish date                                           | edited                            |
| `gallery_photos`, `testimonials` | Public gallery and testimonials                                                             | edited                            |

Not introduced (not justified): customers, public orders/inquiries, inventory/stock, ledger/accounts, roles/permissions, categories tables, generic audit log, settings key-value store.

## 2. Conventions

- Keys: `id BIGINT UNSIGNED AUTO_INCREMENT`; foreign keys `BIGINT UNSIGNED`, **`ON DELETE RESTRICT`** unless stated.
- **Money:** `BIGINT UNSIGNED`, whole Rupiah, no decimals, no floats anywhere (PHP `int`, JS `number` stays under 2^53). Fields that may be negative only exist in computed results (never stored).
- **Business dates** (`transaction_date`, `paid_on`, `refunded_on`, `expense_date`, `published_on`, `scheduled_date`): `DATE`, the Asia/Jakarta calendar date, no timezone conversion.
- **Instants** (`created_at`, `updated_at`, `voided_at`, `cancelled_at`, `deleted_at`): `DATETIME` (no fractional seconds) holding **UTC** (avoids the `TIMESTAMP` 2038 limit and session-timezone conversion). Laravel `app.timezone` stays `UTC`; business timezone is a constant (`config('dikafarm.timezone') = 'Asia/Jakarta'`) used by one helper to produce "today", report boundaries and display. MySQL connection `timezone` is set to `+00:00` in `config/database.php`; queries never use `NOW()`/`CURDATE()`, the application passes computed values. Existing starter tables keep their own column types.
- Enumerated values are `VARCHAR` holding stable snake_case keys mapped to PHP backed enums (not MySQL `ENUM`, not display labels): availability `tersedia|terbatas|masa_semai|habis`; order status `disiapkan|selesai|dibatalkan`; receiving `pickup|delivery`; article status `draft|published`; categories per §4.
- `CHECK` constraints (enforced by MySQL ≥ 8.0.16) are added with `DB::statement` in the migration, guarded by `DB::getDriverName() === 'mysql'` so the sqlite test connection still migrates; financial tests must run on MySQL (see roadmap).
- Actors: `created_by`, `updated_by`, `cancelled_by`, `voided_by`, `deleted_by` reference `users.id` (RESTRICT). Users are soft-deleted (`deleted_at`) = deactivated; a hard delete is prevented by the FKs.
- Timestamps `created_at`, `updated_at` on every table except where noted. `transaction_corrections` is append-only (`created_at` only).

## 3. ERD

```mermaid
erDiagram
    users ||--o{ transactions : "created_by / cancelled_by"
    users ||--o{ payments : "created_by / voided_by"
    users ||--o{ payment_refunds : "created_by / voided_by"
    users ||--o{ expenses : "created_by / deleted_by"
    users ||--o{ transaction_corrections : corrected_by
    transactions ||--|{ transaction_items : has
    transactions ||--o{ payments : receives
    transactions ||--o{ transaction_corrections : "corrected by"
    payments ||--o{ payment_refunds : "refunded by"
    products ||--o{ transaction_items : "referenced by (snapshot kept)"
    products ||--o{ product_images : has
    products }o--o| articles : "care article"
    articles }o--o| products : "promoted product"
    business_settings ||--|| business_settings : singleton
    contacts }o--|| business_settings : "belongs to the one business"
    gallery_photos
    testimonials
```

(`business_settings` and `contacts` have no foreign key to each other; the link is conceptual. Standalone: `gallery_photos`, `testimonials`.)

## 4. Table definitions

Legend: **N** = nullable. Types are MySQL types; "idx" = non-unique index.

### 4.1 `users` (alter the existing starter table)

| Column                                                                                                                        | Type     | N   | Default | Notes                                                     |
| ----------------------------------------------------------------------------------------------------------------------------- | -------- | --- | ------- | --------------------------------------------------------- |
| id, name `VARCHAR(255)`, email `VARCHAR(255)` **UNIQUE**, email_verified_at, password, remember_token, created_at, updated_at | existing |     |         | unchanged; email is the login identifier (D-24)           |
| deleted_at                                                                                                                    | DATETIME | N   | NULL    | deactivation; blocks login; row kept for actor references |

Existing `password_reset_tokens`, `sessions`, `cache*`, `jobs*` tables stay as they are.

### 4.2 `business_settings` (exactly one row, `id = 1`)

| Column                   | Type                | N   | Default | Notes                                                |
| ------------------------ | ------------------- | --- | ------- | ---------------------------------------------------- |
| id                       | TINYINT UNSIGNED PK |     | 1       | `CHECK (id = 1)`                                     |
| tagline                  | VARCHAR(120)        | N   |         |                                                      |
| description              | VARCHAR(500)        | N   |         | footer blurb                                         |
| location_name            | VARCHAR(120)        | N   |         |                                                      |
| address                  | VARCHAR(255)        | N   |         | single source for footer, Kontak, order pickup panel |
| hours_text               | VARCHAR(120)        | N   |         | free text                                            |
| directions_url           | VARCHAR(500)        | N   |         | validated `https://` URL                             |
| instagram_handle         | VARCHAR(60)         | N   |         | without spaces; link derived                         |
| tiktok_handle            | VARCHAR(60)         | N   |         | optional                                             |
| copyright                | VARCHAR(160)        | N   |         |                                                      |
| opening_message_template | VARCHAR(500)        | N   |         | placeholder `[nama bibit]`                           |
| order_message_template   | VARCHAR(1000)       | N   |         | null = built-in default                              |
| order_min_quantity       | INT UNSIGNED        |     | 1       | `CHECK >= 1`                                         |
| order_max_quantity       | INT UNSIGNED        | N   | NULL    | NULL = unlimited (`CHECK` null or ≥ min)             |
| order_quantity_step      | INT UNSIGNED        |     | 1       | `CHECK >= 1`                                         |
| updated_by               | FK users            | N   |         |                                                      |
| created_at, updated_at   |                     |     |         |                                                      |

Created empty by the migration (all text NULL). Production values are entered by the owner in the admin; nothing from presentation fixtures is seeded.

### 4.3 `contacts`

| Column                 | Type               | N   | Default | Notes                                                                 |
| ---------------------- | ------------------ | --- | ------- | --------------------------------------------------------------------- |
| id                     | BIGINT UNSIGNED PK |     |         | stable identifier used everywhere (never array position)              |
| name                   | VARCHAR(80)        |     |         |                                                                       |
| role                   | VARCHAR(60)        | N   |         | "Pemilik"                                                             |
| description            | VARCHAR(160)       | N   |         | shown under the name                                                  |
| whatsapp_number        | VARCHAR(15)        | N   |         | normalized: digits only, international, no `+` (e.g. `6281327357697`) |
| is_active              | TINYINT(1)         |     | 0       | public/chooser visibility; **inactive until valid**                   |
| position               | SMALLINT UNSIGNED  |     | 0       | display order                                                         |
| created_at, updated_at |                    |     |         |                                                                       |

Constraints: `UNIQUE (whatsapp_number)`; `CHECK (is_active = 0 OR whatsapp_number IS NOT NULL)`; idx `(is_active, position)`. Normalization lives in one PHP class (`PhoneNumber`): strip spaces/dashes/dots/parentheses; `+62…` → digits; `0062…` → `62…`; `08…` → `628…`; `8…` → `628…`; result must match `^[1-9][0-9]{7,14}$`, and for Indonesian numbers `^628[1-9][0-9]{7,11}$`. Display formatting (`0813 2735 7697`) is derived, never stored.

### 4.4 `products`

| Column                 | Type               | N   | Default    | Notes                                                             |
| ---------------------- | ------------------ | --- | ---------- | ----------------------------------------------------------------- |
| id                     | BIGINT UNSIGNED PK |     |            |                                                                   |
| slug                   | VARCHAR(120)       |     |            | **UNIQUE**; generated once from the name, never changed on rename |
| name                   | VARCHAR(150)       |     |            | "Bibit Aren"                                                      |
| category               | VARCHAR(20)        |     |            | `Perkebunan                                                       | Buah | Kayu | Lainnya` (PHP enum, label = stored value) |
| latin_name             | VARCHAR(150)       | N   |            |                                                                   |
| age_text, height_text  | VARCHAR(80)        | N   |            | free text ("6–8 bulan", "30–40 cm")                               |
| polybag_size           | VARCHAR(60)        | N   |            |                                                                   |
| short_description      | VARCHAR(200)       | N   |            | admin counter limit                                               |
| description            | TEXT               | N   |            | paragraphs separated by blank lines                               |
| benefit, traits        | TEXT               | N   |            | specification rows                                                |
| unit                   | VARCHAR(30)        |     | 'polybag'  |                                                                   |
| base_price             | BIGINT UNSIGNED    |     |            | per unit; informational estimate basis                            |
| availability           | VARCHAR(12)        |     | 'tersedia' | manual                                                            |
| is_listed              | TINYINT(1)         |     | 1          | shown in public catalog and order list                            |
| is_featured            | TINYINT(1)         |     | 0          | homepage section                                                  |
| featured_position      | SMALLINT UNSIGNED  | N   |            | order among featured                                              |
| show_bulk_whatsapp     | TINYINT(1)         |     | 1          | "Tombol WhatsApp harga partai besar"                              |
| care_article_id        | FK articles        | N   |            | `ON DELETE SET NULL`                                              |
| archived_at            | DATETIME           | N   |            | non-null = removed from the app (A-5)                             |
| archived_by            | FK users           | N   |            |                                                                   |
| created_at, updated_at |                    |     |            | updated_at = "Diperbarui"                                         |

Public visibility = `archived_at IS NULL AND is_listed = 1`. Admin default list = `archived_at IS NULL`. Indexes: `UNIQUE(slug)`, idx `(archived_at, is_listed)`, idx `(is_featured, featured_position)`, idx `(category)`. Products are **never hard-deleted** by the application; `transaction_items.product_id` is RESTRICT.

### 4.5 `product_images`

| Column                 | Type               | N   | Default | Notes                                                                 |
| ---------------------- | ------------------ | --- | ------- | --------------------------------------------------------------------- |
| id                     | BIGINT UNSIGNED PK |     |         |                                                                       |
| product_id             | FK products        |     |         | `ON DELETE CASCADE` (only reachable if a product row is ever removed) |
| path                   | VARCHAR(255)       |     |         | relative path on the configured disk, generated filename              |
| alt_text               | VARCHAR(160)       | N   |         |                                                                       |
| position               | SMALLINT UNSIGNED  |     |         | 1-based, contiguous; lowest = cover                                   |
| created_at, updated_at |                    |     |         |                                                                       |

idx `(product_id, position)`; `UNIQUE(path)`. At most 5 rows per product (enforced in the action under a row lock on the product).

### 4.6 `transactions`

| Column                 | Type               | N   | Default     | Notes                                                  |
| ---------------------- | ------------------ | --- | ----------- | ------------------------------------------------------ |
| id                     | BIGINT UNSIGNED PK |     |             | no human-readable number (D-09)                        |
| transaction_date       | DATE               |     |             | recognition date of omzet (Jakarta calendar date)      |
| buyer_name             | VARCHAR(120)       |     |             |                                                        |
| buyer_phone            | VARCHAR(20)        | N   |             | optional; normalized like contacts when provided       |
| receiving_method       | VARCHAR(10)        |     |             | `pickup                                                | delivery` |
| delivery_address       | VARCHAR(500)       | N   |             |                                                        |
| scheduled_date         | DATE               | N   |             | estimated pickup/delivery date                         |
| items_total            | BIGINT UNSIGNED    |     |             | Σ line_total, server-computed                          |
| delivery_charge        | BIGINT UNSIGNED    |     | 0           |                                                        |
| total_amount           | BIGINT UNSIGNED    |     |             | `CHECK (total_amount = items_total + delivery_charge)` |
| order_status           | VARCHAR(12)        |     | 'disiapkan' | `disiapkan                                             | selesai   | dibatalkan` |
| note                   | VARCHAR(500)       | N   |             |                                                        |
| submission_token       | CHAR(36)           | N   |             | UNIQUE; double-submit guard                            |
| cancelled_at           | DATETIME           | N   |             |                                                        |
| cancelled_by           | FK users           | N   |             |                                                        |
| cancellation_reason    | VARCHAR(255)       | N   |             |                                                        |
| created_by             | FK users           |     |             |                                                        |
| updated_by             | FK users           | N   |             |                                                        |
| created_at, updated_at |                    |     |             |                                                        |

`CHECK ((order_status = 'dibatalkan') = (cancelled_at IS NOT NULL AND cancelled_by IS NOT NULL AND cancellation_reason IS NOT NULL))`. Indexes: idx `(transaction_date)`, idx `(order_status, transaction_date)`, idx `(buyer_name)`, `UNIQUE(submission_token)`. Payment status is **not stored**.

### 4.7 `transaction_items`

| Column                 | Type               | N   | Default | Notes                                                                                  |
| ---------------------- | ------------------ | --- | ------- | -------------------------------------------------------------------------------------- |
| id                     | BIGINT UNSIGNED PK |     |         |                                                                                        |
| transaction_id         | FK transactions    |     |         | RESTRICT                                                                               |
| product_id             | FK products        |     |         | RESTRICT; archived products stay referenced                                            |
| product_name           | VARCHAR(150)       |     |         | snapshot                                                                               |
| unit                   | VARCHAR(30)        |     |         | snapshot                                                                               |
| quantity               | INT UNSIGNED       |     |         | `CHECK > 0`; validation upper bound 100 000 000 (storage safety, not a business limit) |
| unit_price             | BIGINT UNSIGNED    |     |         | `CHECK > 0`; editable per sale                                                         |
| line_total             | BIGINT UNSIGNED    |     |         | `CHECK (line_total = quantity * unit_price)`                                           |
| position               | TINYINT UNSIGNED   |     |         | line order                                                                             |
| created_at, updated_at |                    |     |         |                                                                                        |

idx `(transaction_id)`, idx `(product_id)`. Snapshots are written at creation and only replaced through the edit/correction actions; product edits never touch them.

### 4.8 `payments`

| Column                            | Type                         | N   | Default | Notes                                        |
| --------------------------------- | ---------------------------- | --- | ------- | -------------------------------------------- |
| id                                | BIGINT UNSIGNED PK           |     |         |                                              |
| transaction_id                    | FK transactions              |     |         | RESTRICT                                     |
| amount                            | BIGINT UNSIGNED              |     |         | `CHECK > 0`; **immutable**                   |
| paid_on                           | DATE                         |     |         | cash date; not in the future (Jakarta today) |
| note                              | VARCHAR(255)                 | N   |         |                                              |
| submission_token                  | CHAR(36)                     | N   |         | UNIQUE                                       |
| voided_at, voided_by, void_reason | DATETIME / FK / VARCHAR(255) | N   |         | all-or-none (`CHECK`)                        |
| created_by                        | FK users                     |     |         |                                              |
| created_at, updated_at            |                              |     |         |                                              |

idx `(transaction_id, voided_at)`, idx `(paid_on)`. A deposit given while recording a sale and a later settlement are the same kind of row. Rows are never deleted.

### 4.9 `payment_refunds`

| Column                            | Type               | N   | Default | Notes                                                |
| --------------------------------- | ------------------ | --- | ------- | ---------------------------------------------------- |
| id                                | BIGINT UNSIGNED PK |     |         |                                                      |
| payment_id                        | FK payments        |     |         | RESTRICT                                             |
| amount                            | BIGINT UNSIGNED    |     |         | `CHECK > 0`                                          |
| refunded_on                       | DATE               |     |         | date money was actually returned; not in the future  |
| reason                            | VARCHAR(255)       |     |         | required                                             |
| voided_at, voided_by, void_reason |                    | N   |         | a mistaken refund record can be voided (all-or-none) |
| created_by                        | FK users           |     |         |                                                      |
| created_at, updated_at            |                    |     |         |                                                      |

idx `(payment_id)`, idx `(refunded_on)`. Σ active refunds of a payment ≤ payment.amount (application invariant under lock).

### 4.10 `transaction_corrections` (append-only)

| Column                    | Type               | N   | Notes                                                                                                                   |
| ------------------------- | ------------------ | --- | ----------------------------------------------------------------------------------------------------------------------- |
| id                        | BIGINT UNSIGNED PK |     |                                                                                                                         |
| transaction_id            | FK transactions    |     | RESTRICT                                                                                                                |
| reason                    | VARCHAR(255)       |     |                                                                                                                         |
| before_snapshot           | JSON               |     | `{transaction_date, delivery_charge, items:[{product_id, product_name, unit, quantity, unit_price}]}` before the change |
| before_total, after_total | BIGINT UNSIGNED    |     |                                                                                                                         |
| corrected_by              | FK users           |     |                                                                                                                         |
| created_at                | DATETIME           |     |                                                                                                                         |

idx `(transaction_id)`.

### 4.11 `expenses`

| Column                                  | Type                         | N   | Default | Notes                                              |
| --------------------------------------- | ---------------------------- | --- | ------- | -------------------------------------------------- |
| id                                      | BIGINT UNSIGNED PK           |     |         |                                                    |
| expense_date                            | DATE                         |     |         |                                                    |
| category                                | VARCHAR(20)                  |     |         | `Benih                                             | Media tanam | Polybag | Pupuk | Perawatan bibit | Transportasi | Lainnya` |
| amount                                  | BIGINT UNSIGNED              |     |         | `CHECK > 0`                                        |
| description                             | VARCHAR(255)                 |     |         |                                                    |
| created_by                              | FK users                     |     |         |                                                    |
| updated_by                              | FK users                     | N   |         |                                                    |
| deleted_at, deleted_by, deletion_reason | DATETIME / FK / VARCHAR(255) | N   |         | soft delete (`SoftDeletes`), all-or-none (`CHECK`) |
| created_at, updated_at                  |                              |     |         |                                                    |

idx `(expense_date)`, idx `(category, expense_date)`, idx `(deleted_at)`. Deleted rows are excluded by Eloquent's soft-delete scope and restorable by an administrator (restore action, no UI required in v1).

### 4.12 `articles`

| Column                 | Type               | N   | Default        | Notes                                                  |
| ---------------------- | ------------------ | --- | -------------- | ------------------------------------------------------ |
| id                     | BIGINT UNSIGNED PK |     |                |                                                        |
| slug                   | VARCHAR(160)       |     |                | UNIQUE, generated once                                 |
| title                  | VARCHAR(160)       |     |                | UI counter limit 80                                    |
| category               | VARCHAR(30)        |     |                | fixed list; initial `Panduan tanam                     | Perawatan  | Info kebun` (admin editor set); extending the list needs no migration |
| summary                | VARCHAR(255)       |     |                | card excerpt                                           |
| body                   | JSON               |     |                | structured rich-text document (see Architecture §7)    |
| reading_minutes        | SMALLINT UNSIGNED  |     | 1              | computed on save                                       |
| cover_path             | VARCHAR(255)       | N   |                |                                                        |
| author_name            | VARCHAR(80)        |     | 'Tim DikaFarm' |                                                        |
| status                 | VARCHAR(10)        |     | 'draft'        | `draft                                                 | published` |
| published_on           | DATE               | N   |                | `CHECK (status = 'draft' OR published_on IS NOT NULL)` |
| is_featured            | TINYINT(1)         |     | 0              | homepage                                               |
| promoted_product_id    | FK products        | N   |                | SET NULL                                               |
| created_at, updated_at |                    |     |                |                                                        |

Public visibility = `status = 'published' AND published_on <= today(Jakarta)`. idx `(status, published_on)`, idx `(is_featured)`. No view counter (D-19).

### 4.13 `gallery_photos`, `testimonials`

`gallery_photos`: id, path VARCHAR(255) UNIQUE, caption VARCHAR(160), category VARCHAR(30) (`Semai|Polybag|Kegiatan kebun`), is_visible TINYINT(1) default 1, position SMALLINT UNSIGNED, timestamps; idx `(is_visible, position)`.
`testimonials`: id, name VARCHAR(120), descriptor VARCHAR(120) N (role · city), quote TEXT, is_visible TINYINT(1) default 1, position SMALLINT UNSIGNED, timestamps; idx `(is_visible, position)`.

## 5. Data integrity invariants

| #   | Invariant                                                                                                                                                                                                                                                              | Enforced by                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| I1  | `line_total = quantity × unit_price`; `items_total = Σ line_total`; `total_amount = items_total + delivery_charge`; at least one item; totals always computed on the server                                                                                            | CHECK + `SaveTransaction` action                                                   |
| I2  | Every payment and refund amount > 0                                                                                                                                                                                                                                    | CHECK + Form Request                                                               |
| I3  | **Effective paid** = Σ active payments − Σ active refunds; always `0 ≤ effective paid ≤ total_amount` (overpayment rejected)                                                                                                                                           | locked check in `RecordPayment`/`RefundPayment`/`VoidPayment`/`CorrectTransaction` |
| I4  | Σ active refunds of one payment ≤ that payment's amount; refunds only against active payments                                                                                                                                                                          | locked check in `RefundPayment`                                                    |
| I5  | A payment with active refunds cannot be voided; a voided payment cannot be refunded                                                                                                                                                                                    | actions                                                                            |
| I6  | A cancelled transaction has effective paid = 0 at cancellation, accepts no new payments, refunds, corrections or edits                                                                                                                                                 | `CancelTransaction` + state guards                                                 |
| I7  | Transactions, items, payments, refunds and corrections are never deleted (no destroy routes; RESTRICT FKs)                                                                                                                                                             | design + FK                                                                        |
| I8  | A transaction with at least one active payment (or any non-voided payment) cannot have items, quantities, prices, delivery charge, total or `transaction_date` changed by ordinary edit; only `CorrectTransaction` (reason + snapshot, `after_total ≥ effective paid`) | `SaveTransaction` guard                                                            |
| I9  | Void/cancel/delete metadata is all-or-none (actor, instant, reason)                                                                                                                                                                                                    | CHECK                                                                              |
| I10 | Active contact has a normalized valid number                                                                                                                                                                                                                           | CHECK + validation                                                                 |
| I11 | Exactly one `business_settings` row                                                                                                                                                                                                                                    | CHECK `id = 1` + seeder/migration                                                  |
| I12 | Product `slug` unique and immutable; referenced products cannot be deleted                                                                                                                                                                                             | UNIQUE + RESTRICT + no delete route                                                |
| I13 | ≤ 5 images per product; positions 1..n contiguous                                                                                                                                                                                                                      | `SyncProductImages` under lock                                                     |
| I14 | A stored file path is referenced by exactly one active record; a file is deleted only when no record references it                                                                                                                                                     | `MediaStorage`                                                                     |
| I15 | Reports derive from the same tables/queries as the Dashboard (`ReportQuery`); no stored aggregates                                                                                                                                                                     | architecture rule                                                                  |

## 6. Deletion, archival and history policy

| Data                                                | Policy                                                                                                                                             |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transactions, items, payments, refunds, corrections | never deleted; cancel / void / refund / correct instead                                                                                            |
| Products                                            | archived (`archived_at`); never hard-deleted by the app (A-5); history unaffected                                                                  |
| Expenses                                            | soft delete with reason and actor; restorable                                                                                                      |
| Users                                               | deactivated (`deleted_at`); actor FKs preserved                                                                                                    |
| Articles, gallery photos, testimonials, contacts    | hard delete allowed (no financial or historical dependants); files removed after commit if unreferenced; contacts can alternatively be deactivated |
| Files                                               | removed after the DB transaction commits and only when unreferenced                                                                                |

## 7. Transaction boundaries and concurrency

All multi-record financial mutations run inside one `DB::transaction()` (default isolation REPEATABLE READ):

1. `SaveTransaction` (create/edit): insert/update transaction and replace items; recompute totals; on create store `submission_token`.
2. `RecordPayment`: `SELECT … FROM transactions WHERE id = ? FOR UPDATE` → reject if cancelled → recompute effective paid from locked rows → reject if `paid + amount > total` → insert payment. The lock serializes concurrent submissions so two requests cannot overpay; `submission_token` blocks an exact resubmission.
3. `VoidPayment`, `RefundPayment`, `VoidRefund`: lock the owning transaction, re-evaluate I3–I5, write correction metadata.
4. `CancelTransaction`: lock the transaction; for each active payment the request must choose `void` (incorrect record) or `refund` (money returned, with date and reason); apply them; require effective paid = 0; set cancellation fields.
5. `CorrectTransaction`: lock; snapshot to `transaction_corrections`; replace items/fields; require `after_total ≥ effective paid`.
6. Image add/reorder/remove: lock the product row; write DB rows; delete replaced files after commit.
   Locking order is always `transactions` → `payments` → `payment_refunds` to avoid deadlocks. Reports run read-only queries without locks.

## 8. Indexing and query notes

Expected volume is small (hundreds of transactions per year); indexes above support: history by date/status/buyer, reports by `transaction_date`, `paid_on`, `refunded_on`, `expense_date`, correlated payment sums by `(transaction_id, voided_at)`, public catalog/home queries. A reusable query scope `withPaidAmounts()` adds `paid_amount`, `refunded_amount` and derived `payment_status` to transaction queries with correlated subqueries. Buyer/phone search uses `LIKE 'q%'` on buyer_name plus `LIKE '%q%'` accepted at this volume.

## 9. Migration order (Phase 10)

1. users alteration, `business_settings`, `contacts`; 2. `articles` (before products' FK) then `products`, `product_images`; 3. `transactions`, `transaction_items`, `payments`, `payment_refunds`, `transaction_corrections`, `expenses`; 4. `gallery_photos`, `testimonials`. Migrations are grouped per implementation batch (see roadmap); circular FK between `products.care_article_id` and `articles.promoted_product_id` is resolved by creating both tables first and adding the two FKs in a later migration.

## 10. Alternatives considered (rejected)

Stored payment status or paid totals on transactions (drift risk; invariant enforcement is simpler with derived values and locks); negative payment rows (violates "amounts positive", mixes void and refund meanings); a double-entry ledger (not justified); customer table (D-09); MySQL `ENUM` (costly to change); `TIMESTAMP` instants (2038, session-timezone conversion); key-value settings (typed single row is simpler).
