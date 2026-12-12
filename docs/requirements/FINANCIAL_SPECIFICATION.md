# Financial Calculation Specification (Phase 9C)

Defines every financial figure the application shows, the exact calculation, and how later corrections affect reported periods. Tables: `DATABASE_DESIGN.md`. Approved decisions: D-09 to D-18 and amendments A-3, A-4, A-6, A-7 in `DECISION_REGISTER.md`. **Not accounting:** no ledger, no cost of goods, no tax, no formal profit. All amounts are integer Rupiah; all calculations run on the server from the records; the client never submits totals or statuses.

## 1. Conventions

- **Period** `P = [from, to]`, both Asia/Jakarta calendar dates, **inclusive**. Weeks are Monday–Sunday.
- **Cutoff instant** `cut(D)` = the start of date `D+1` at 00:00 Asia/Jakarta, converted to UTC. A UTC instant `x` is "on or before the end of D" iff `x < cut(D)`.
- Dates stored as `DATE` are compared directly with `P`; correction instants (`voided_at`, `cancelled_at`) are compared with `cut(D)`. No SQL timezone functions are used.
- `active payment` = `voided_at IS NULL`; `active refund` = `voided_at IS NULL`.
- **Effective paid (now)** `EP(t) = Σ active payments(t) − Σ active refunds(payments of t)`.
- **Payment status (derived)** for a non-cancelled transaction: `EP = 0` → _Belum dibayar_; `0 < EP < total` → _DP/Sebagian_; `EP = total` → _Lunas_. A cancelled transaction shows _Dibatalkan_ and has no payment status. (`EP > total` is impossible by invariant I3.) The existing badge labels map: Lunas, DP (partial), Belum Dibayar.
- Percentages are computed from integers and rounded half away from zero **at presentation only**.

## 1a. Clarifications approved for Phase 10 (effective-payment interpretation)

Approved by the owner at Phase 10 authorization and binding for implementation and tests:

- **Effective paid amount = Σ valid (non-voided) payments − Σ valid (non-voided) refunds.** `Outstanding = total − effective paid`; payment status is derived from effective paid only.
- **Payment after refund is allowed.** A buyer who received a refund may pay again, provided effective paid never exceeds the transaction total (the refund restores room for a new payment). A cancelled transaction never accepts payments.
- **Invariants:** payment and refund amounts are positive integers; a refund cannot exceed the refundable balance of its payment (payment amount − its valid refunds); effective paid never becomes negative and never exceeds the total; a payment with valid refunds cannot be voided; a voided payment cannot be refunded.
- **Void ≠ refund.** A void marks an incorrectly recorded payment as never received (it leaves Kas diterima). A refund is real money returned (it stays in Kas diterima of its payment date and appears under Pengembalian on the refund date). A refund reduces net cash and effective paid but **does not reduce Omzet**; Omzet changes only through the transaction correction or cancellation rules of §3.
- **Consistency:** Dashboard, reports, CSV and PDF exports read the same `ReportQuery`; all financial mutations run in database transactions with row locks (`transactions` → `payments` → `payment_refunds`).

## 2. Metrics

| Metric (label)                          | Definition                                                                                                                                         | Date basis                                              | Includes                                                                         | Excludes                                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Omzet**                               | `Σ total_amount` of transactions with `transaction_date ∈ P` and `order_status ≠ dibatalkan`                                                       | transaction date                                        | full total incl. `delivery_charge`, regardless of payment                        | cancelled transactions (current state: a later cancellation removes it from past periods) |
| **Kas diterima**                        | `Σ amount` of active payments with `paid_on ∈ P`                                                                                                   | payment date                                            | payments on any transaction, incl. later cancelled ones (the money was received) | voided payments (current state)                                                           |
| **Pengembalian** (sub-line of cash)     | `Σ amount` of active refunds with `refunded_on ∈ P`                                                                                                | refund date                                             |                                                                                  | voided refunds                                                                            |
| **Kas bersih diterima** (informational) | Kas diterima − Pengembalian                                                                                                                        |                                                         |                                                                                  |                                                                                           |
| **Piutang (report)**                    | for each transaction with `transaction_date ∈ P`, not cancelled **as of `to`**: `max(0, total − EP_asof(to))`; sum of those > 0                    | transaction date scope, payments/corrections as of `to` |                                                                                  | transactions cancelled on or before `to`                                                  |
| **Piutang (Dashboard)**                 | same per-transaction formula with `EP` now and cancellation now, **all transactions regardless of date**                                           | current                                                 |                                                                                  | cancelled                                                                                 |
| **Pengeluaran**                         | `Σ amount` of non-deleted expenses with `expense_date ∈ P`                                                                                         | expense date                                            |                                                                                  | soft-deleted (current state)                                                              |
| **Selisih operasional**                 | `Omzet − Pengeluaran` (may be negative; shown as "–Rp…")                                                                                           |                                                         |                                                                                  |                                                                                           |
| **Jumlah transaksi**                    | count of non-cancelled transactions with `transaction_date ∈ P`                                                                                    |                                                         |                                                                                  |                                                                                           |
| **Penjualan per bibit**                 | per `product_id`: `Σ quantity`, `Σ line_total` over items of the transactions counted in Omzet; plus an **Ongkos kirim** row = `Σ delivery_charge` | transaction date                                        |                                                                                  |                                                                                           |

`EP_asof(D)` for a transaction = `Σ amount` of payments with `paid_on ≤ D` and not (`voided_at < cut(D)`) − `Σ amount` of refunds on those payments with `refunded_on ≤ D` and not (`voided_at < cut(D)`). **Clamp** the per-transaction outstanding at 0 (a backfilled replacement payment can make the as-of sum transiently exceed the total).

"Selisih operasional" is **not** called profit, laba or laba bersih anywhere (A-7). Its note reads "Omzet dikurangi pengeluaran".

### 2.1 Filters

- **Jenis bibit (product):** restricts Omzet, Jumlah transaksi, Penjualan per bibit and the income chart series to matching **items** (`Σ line_total` of that product; delivery charge excluded). Kas diterima, Pengembalian, Piutang, Pengeluaran and Selisih are not apportionable and show "–" with a note.
- **Status bayar:** restricts the transaction set to those whose derived status **as of `to`** matches (Lunas = outstanding 0, DP = partial, Belum = nothing received). It restricts Omzet, count, recap and Piutang; Kas diterima is limited to payments of matching transactions; Pengeluaran and Selisih show "–".
- With both filters at "Semua", all metrics apply and Dashboard ties to the report for the same range.

### 2.2 Dashboard (current month to date, Asia/Jakarta)

Cards: Pemasukan (= Omzet), Pengeluaran, Selisih operasional, Transaksi tercatat for `[first day of month, today]`; the existing "Naik x% dari bulan lalu" note compares with the **previous full month** (`(current − previous) / previous`, omitted when previous = 0); "Belum lunas" list and Piutang = Dashboard definition (all-time, current), oldest transaction first; "Bibit terlaris bulan ini" = top 4 products by `Σ quantity` this month-to-date. "Stok perlu perhatian" = products with availability `terbatas` or `habis` (not archived). The mobile card "Belum dibayar" uses the same Piutang. Dashboard and reports call the same `ReportQuery` methods (A-7).

### 2.3 Chart and breakdown buckets

Income series by `transaction_date`; expense series by `expense_date`. Harian: the 7 days ending on the selected date; Mingguan: Monday–Sunday of the week containing the selected date; Bulanan: Monday-based weeks clipped to the month (Minggu 1…); Tahunan: 12 months plus a quarter table; Kustom: per day when the range ≤ 31 days, else per month (clipped). (Bucket labels follow the approved report designs at integration.)

## 3. Effect of later changes on reported periods

| Event                                         | Omzet                                                        | Kas diterima                                         | Pengembalian                            | Piutang (report)                                                                  | Pengeluaran                                  | Notes                                                          |
| --------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------- |
| Payment recorded later for an old transaction | –                                                            | changes the period of `paid_on`                      | –                                       | as-of earlier cutoffs unchanged (payment is after them if `paid_on` is later)     | –                                            | a backdated `paid_on` changes that old period                  |
| Payment **voided** (incorrect record)         | –                                                            | **removed from its original period** (current state) | –                                       | removed only for cutoffs on/after the void instant                                | –                                            | not evidence that money was returned                           |
| Money **refunded**                            | –                                                            | – (original receipt stays)                           | appears in the **refund date's** period | reduces effective paid as of dates on/after the refund date                       | –                                            | the only way real cash returned shows up                       |
| Transaction **cancelled**                     | **removed from its original period** (current state)         | – (payments stay unless voided)                      | refunds stay                            | removed for cutoffs on/after the cancellation date; earlier cutoffs still show it | –                                            | cancellation requires effective paid = 0                       |
| Transaction **corrected** (with payments)     | new total applies retroactively to `transaction_date` period | –                                                    | –                                       | as-of recalculated with the new total                                             | –                                            | snapshot kept in `transaction_corrections`; `after_total ≥ EP` |
| Transaction edited (no payments)              | new values apply retroactively                               | –                                                    | –                                       | –                                                                                 | –                                            | `updated_by` only                                              |
| Expense corrected                             | –                                                            | –                                                    | –                                       | –                                                                                 | new amount/date/category apply retroactively |                                                                |
| Expense soft-deleted                          | –                                                            | –                                                    | –                                       | –                                                                                 | removed from its period                      | recoverable; reason and actor kept                             |

Consequence: **Omzet, Pengeluaran, Kas diterima, Pengembalian are current-state flow figures** (a closed period can change when records are corrected); **Piutang is a point-in-time position** reconstructed from payment dates and correction instants. Reports are always generated live and display "Dihitung pada" (generation time) so exports can be dated. The all-time identity `Σ Kas diterima − Σ Pengembalian = Σ EP` over all transactions holds at any time.

## 4. Worked examples

Generation date for the examples: **2026-12-12**. Products: Kopi Arabika Rp5.000, Aren Rp8.000, Dukuh Rp15.000, Mahoni Rp3.000 (sale prices snapshot on items).

**Transactions**

| Id  | Date       | Buyer                | Items                                           | Delivery | Total     |
| --- | ---------- | -------------------- | ----------------------------------------------- | -------- | --------- |
| T1  | 2026-11-28 | CV Kopi Serayu       | 1.200 Kopi × 5.000                              | 0        | 6.000.000 |
| T2  | 2026-12-03 | Kelompok Tani Makmur | 500 Aren × 8.000                                | 0        | 4.000.000 |
| T3  | 2026-12-04 | Bu Rina              | 300 Kopi × 5.000 + 100 Aren × 8.000 = 2.300.000 | 200.000  | 2.500.000 |
| T4  | 2026-12-05 | Pak Joko             | 150 Aren × 8.000 = 1.200.000                    | 150.000  | 1.350.000 |
| T5  | 2026-12-02 | Mas Fajar            | 40 Dukuh × 15.000                               | 0        | 600.000   |
| T6  | 2026-12-06 | Bu Sri               | 200 Kopi × 5.000                                | 0        | 1.000.000 |
| T7  | 2026-12-01 | Pak Darto            | 250 Mahoni × 3.000                              | 0        | 750.000   |

**Payments, refunds, cancellations**

| Record | Transaction | Amount    | Date               | Event                                                                                      |
| ------ | ----------- | --------- | ------------------ | ------------------------------------------------------------------------------------------ |
| P1     | T1          | 3.000.000 | paid_on 2026-11-28 | deposit when recording                                                                     |
| P2     | T1          | 1.500.000 | 2026-12-05         | second payment (other month)                                                               |
| P3     | T1          | 1.500.000 | 2026-12-10         | final settlement                                                                           |
| P4     | T3          | 1.000.000 | 2026-12-04         | deposit                                                                                    |
| P5     | T4          | 1.000.000 | 2026-12-05         | typed wrongly; **voided 2026-12-06** ("nominal sebenarnya 1.350.000")                      |
| P6     | T4          | 1.350.000 | 2026-12-05         | recorded 2026-12-06 after the void                                                         |
| P7     | T5          | 600.000   | 2026-12-02         | paid; later **cancelled 2026-12-08**, **refund R1 600.000 on 2026-12-08** (money returned) |
| P8     | T6          | 1.000.000 | 2026-12-06         | paid in full                                                                               |
| –      | T7          | none      | –                  | unpaid; **cancelled 2026-12-09** ("dibatalkan pembeli")                                    |

**Expenses:** E1 2026-12-05 Polybag 850.000; E2 2026-12-04 Transportasi 150.000; E2b duplicate of E2 (150.000) **soft-deleted 2026-12-09**; E3 2026-12-03 Pupuk recorded 600.000, **corrected to 650.000 on 2026-12-09**; E4 2026-11-30 Benih 800.000.

### 4.1 Payment status and overpayment (T1)

After P1: EP = 3.000.000 → _DP_ (outstanding 3.000.000). After P2: 4.500.000 → _DP_ (1.500.000 left). After P3: 6.000.000 → _Lunas_. A further payment of any amount is rejected (`EP + amount > total`). T2 and T7 are _Belum dibayar_. Recording P6 while P5 is still active is rejected (1.000.000 + 1.350.000 > 1.350.000), so P5 is voided first.

### 4.2 Report: Desember 2026 (2026-12-01 … 12-31)

| Metric                | Calculation                                                                                                                            | Result                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Omzet                 | T2 4.000.000 + T3 2.500.000 + T4 1.350.000 + T6 1.000.000 (T5, T7 cancelled → excluded)                                                | **8.850.000**                  |
| Kas diterima          | P2 1.500.000 + P3 1.500.000 + P4 1.000.000 + P6 1.350.000 + P7 600.000 + P8 1.000.000 (P1 is November; P5 voided)                      | **6.950.000**                  |
| Pengembalian          | R1 600.000                                                                                                                             | 600.000 → Kas bersih 6.350.000 |
| Pengeluaran           | E1 850.000 + E2 150.000 + E3 650.000 (E2b deleted)                                                                                     | **1.650.000**                  |
| Selisih operasional   | 8.850.000 − 1.650.000                                                                                                                  | **7.200.000**                  |
| Piutang (as of 12-31) | T2 4.000.000 + T3 (2.500.000 − 1.000.000) 1.500.000; T4 0 (P5 void on/before cutoff, P6 pays it); T5, T7 cancelled before cutoff; T6 0 | **5.500.000** (2 transaksi)    |
| Jumlah transaksi      | T2, T3, T4, T6                                                                                                                         | 4                              |
| Penjualan per bibit   | Aren 750 (500+100+150) = 6.000.000; Kopi 300 + 200 = 500 = 2.500.000; Ongkos kirim 350.000                                             | total 8.850.000 ✓              |

### 4.3 Report: November 2026 (2026-11-01 … 11-30)

Omzet T1 6.000.000; Kas diterima P1 3.000.000 (P2, P3 fall in December); Pengeluaran E4 800.000; Selisih 5.200.000. **Piutang as of 11-30** = T1 6.000.000 − payments with `paid_on ≤ 11-30` (P1 3.000.000) = **3.000.000**, although T1 is fully paid today: a past period is not rewritten by later payments.

### 4.4 Report: Mingguan 2026-12-01 … 12-06 (generated 12-12)

| Metric                | Result                      | Why                                                                                                                                                                                                                            |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Omzet                 | 8.850.000                   | T2, T3, T4, T6; T5 and T7 are excluded **even though they were cancelled after the week ended** (cancellation is a current-state correction of omzet)                                                                          |
| Kas diterima          | 5.450.000                   | P2 1.500.000, P4 1.000.000, P6 1.350.000, P7 600.000, P8 1.000.000 (P3 is 12-10)                                                                                                                                               |
| Pengembalian          | 0                           | R1 is 12-08                                                                                                                                                                                                                    |
| Pengeluaran / Selisih | 1.650.000 / 7.200.000       | E1, E2, E3 (corrected)                                                                                                                                                                                                         |
| Piutang (as of 12-06) | **6.250.000** (3 transaksi) | T2 4.000.000 + T3 1.500.000 + **T7 750.000** (cancelled 12-09, after the cutoff, so it was outstanding on 12-06); T4: P5 voided on 12-06 ⇒ excluded, P6 ⇒ 0; T5: cancel/refund on 12-08 are after the cutoff, paid 600.000 ⇒ 0 |

The Dashboard on 12-12 shows Piutang **5.500.000** (T2 + T3; T7 is cancelled now). The 750.000 difference from the weekly report is exactly T7, which was cancelled after the week's cutoff.

### 4.5 Dashboard (2026-12-12, December to date)

Pemasukan 8.850.000; Pengeluaran 1.650.000; Selisih operasional 7.200.000; Transaksi tercatat 4; Piutang 5.500.000 (T2, T3; both oldest-first); compared with November: Pemasukan (8.850.000 − 6.000.000) / 6.000.000 = 47,5 % → "Naik 48%"; Pengeluaran (1.650.000 − 800.000) / 800.000 = 106,25 % → "Naik 106%". Bibit terlaris: Aren 750, Kopi 500, Mahoni 0 (T7 cancelled), Dukuh 0 (T5 cancelled).

### 4.6 Later corrections and previously reported periods

| Scenario                                                                                               | Before                                                                                                                                                  | After                                                                                                                                                             | Effect                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desember report generated on 12-07 (T5, T7 not yet cancelled, E2b and E3 uncorrected, P3 not yet paid) | Omzet 10.200.000 (8.850.000 + T5 600.000 + T7 750.000); Pengeluaran 1.750.000 (850.000 + 150.000 + 150.000 + 600.000); Selisih 8.450.000; Kas 5.450.000 | regenerated 12-12: Omzet 8.850.000; Pengeluaran 1.650.000; Selisih 7.200.000; Kas 6.950.000                                                                       | Omzet −1.350.000 (cancellations), Pengeluaran −100.000 (−150.000 duplicate deleted, +50.000 correction), Selisih −1.250.000; Kas +1.500.000 is the new payment P3 and the refund R1 appears as Pengembalian |
| **Void after period end:** P5 voided in January instead of 12-06                                       | Dec Kas included 1.000.000                                                                                                                              | Dec Kas −1.000.000 (retroactive void); Dec Piutang as of 12-31 still counts P5 as active, so T4 would show 1.350.000 − (1.000.000 + 1.350.000) < 0 → clamped to 0 | shows why the void and its replacement should be entered together                                                                                                                                           |
| **Refund after period end:** R1 on 2027-01-05                                                          | Dec Pengembalian 600.000                                                                                                                                | Dec Pengembalian 0; Jan Pengembalian 600.000; Dec Piutang unaffected (T5 not cancelled as of 12-31, paid 600.000)                                                 | refunds land in the month the cash left                                                                                                                                                                     |
| **Cancellation after period end** (T7 on 2027-01-05)                                                   | Dec Omzet includes T7                                                                                                                                   | Dec Omzet −750.000 (retroactive), Dec Piutang as of 12-31 still includes T7 750.000                                                                               | omzet is current-state, piutang is point-in-time                                                                                                                                                            |
| **Transaction correction** T3 delivery 200.000 → 250.000 (EP 1.000.000 ≤ new total 2.550.000)          | Omzet Dec 8.850.000, Piutang 5.500.000                                                                                                                  | Omzet 8.900.000; Piutang 5.550.000                                                                                                                                | snapshot row records old total 2.500.000 and new total 2.550.000, reason and actor                                                                                                                          |
| **Expense corrected/deleted**                                                                          | E3 600.000                                                                                                                                              | E3 650.000; E2b removed                                                                                                                                           | only Pengeluaran and Selisih of the expense's own period change                                                                                                                                             |

### 4.7 Cancelling a transaction that has received money (T5)

1. Dialog on T5 (EP = 600.000) lists active payment P7 and requires a choice per payment: _Batalkan catatan (void)_ if the payment was recorded incorrectly, or _Dikembalikan ke pembeli (refund)_ with date and reason. 2. The admin chooses refund: R1 600.000 on 2026-12-08 → EP = 0. 3. Cancellation reason, actor and instant are stored; status = `dibatalkan`. 4. Effects: Omzet drops by 600.000 for 2026-12-02's period; Kas diterima keeps P7 600.000 in December; Pengembalian shows 600.000 in the refund month; Piutang 0. Had P7 been _voided_ instead (never actually received), Kas diterima would drop by 600.000 and no Pengembalian would appear.

## 5. Presentation mapping

| UI label (existing)                   | Source                                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------------------------- |
| Pemasukan (Dashboard card) / Omzet    | Omzet                                                                                       |
| Pengeluaran                           | Pengeluaran                                                                                 |
| Laba bersih → **Selisih operasional** | Selisih operasional                                                                         |
| Belum dibayar / Belum lunas           | Piutang (definition per surface)                                                            |
| Kas diterima, Pengembalian            | new secondary lines in the report stat area and export (existing `StatCard`/table patterns) |
| Rekap per jenis bibit                 | Penjualan per bibit + Ongkos kirim                                                          |

## 6. Test cases required (Phase 10)

The dataset in §4 is the canonical fixture for the financial test suite: every figure in §4.1–§4.7 becomes an assertion against `ReportQuery`, the Dashboard and the exports, plus overpayment rejection, concurrent payment (two parallel requests that together exceed the total), void/refund invariants, cancellation with and without payments, correction guard, and clamp behavior.
