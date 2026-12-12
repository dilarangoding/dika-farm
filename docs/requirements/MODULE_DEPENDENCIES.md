# Module Dependencies (Phase 9A)

Relationships between application modules, with evidence status. Conceptual only: **this is not an ERD or a schema**. Evidence and field detail: `BACKEND_DISCOVERY_AUDIT.md` (Audit). Requirement classes: `BUSINESS_REQUIREMENTS_DISCOVERY.md` (Requirements). Open decisions: `DISCOVERY_CHECKPOINT.md` (Checkpoint).

Status codes: **O** = OBSERVED in design or implementation · **P** = PROPOSED by this audit · **?** = OPEN/CONFLICT. No relationship below is CONFIRMED by the user.

## 1. Module list and dependency matrix

| Code | Module                                                    | Surfaces                                                        |
| ---- | --------------------------------------------------------- | --------------------------------------------------------------- |
| PRD  | Products (catalog data, availability, visibility, specs)  | admin Katalog Bibit/Ubah Bibit; public Katalog, Detail, Beranda |
| ORD  | Public ordering (WhatsApp hand-off)                       | `/pemesanan`, product CTAs, floating/inline WhatsApp            |
| SAL  | Sales transactions (+ items, delivery charge, fulfilment) | Catat Penjualan, Riwayat                                        |
| PAY  | Payments / settlement                                     | DP field, Tandai Lunas, "Belum lunas" lists                     |
| EXP  | Expenses                                                  | Pengeluaran                                                     |
| REP  | Reports and Dashboard (derived)                           | Laporan Keuangan, Dashboard                                     |
| ART  | Articles                                                  | admin Artikel/Tulis; public Artikel, Baca, Beranda              |
| GAL  | Gallery and testimonials                                  | admin Galeri & Testimoni; public Galeri, Beranda                |
| BIZ  | Business information and contacts                         | Pengaturan Kontak; public header/footer/Kontak/Tentang          |
| MED  | Media (images)                                            | product, article, gallery photos                                |
| ADM  | Administrative users / access                             | login, account, all `/admin/*`                                  |

Read as **row depends on column**.

| ↓ depends on →                                    | PRD                               | ORD       | SAL                          | PAY                           | EXP                      | REP | ART              | GAL | BIZ                                  | MED                    | ADM                    |
| ------------------------------------------------- | --------------------------------- | --------- | ---------------------------- | ----------------------------- | ------------------------ | --- | ---------------- | --- | ------------------------------------ | ---------------------- | ---------------------- |
| **PRD**                                           |                                   |           |                              |                               |                          |     | O (care article) |     |                                      | O (photos)             | P (access)             |
| **ORD**                                           | O (select, estimate)              |           | ? (hand-off to sale, BO-02)  |                               |                          |     |                  |     | O (recipients, pickup place, number) |                        |                        |
| **SAL**                                           | O (product select, price prefill) | ? (BO-02) |                              | O (status + DP in same form)  |                          |     |                  |     |                                      |                        | P (recorded-by, AU-05) |
| **PAY**                                           |                                   |           | O (belongs to a sale)        |                               |                          |     |                  |     |                                      |                        | P                      |
| **EXP**                                           |                                   |           |                              |                               |                          |     |                  |     |                                      |                        | P                      |
| **REP**                                           | O (per-seedling recap, filter)    |           | O (revenue, count, shipping) | O (receivable, status filter) | O (expenses, categories) |     |                  |     |                                      |                        | P                      |
| **ART**                                           | O (promoted product block)        |           |                              |                               |                          |     |                  |     |                                      | O (cover, body images) | P                      |
| **GAL**                                           |                                   |           |                              |                               |                          |     |                  |     |                                      | O (photos)             | P                      |
| **BIZ**                                           |                                   |           |                              |                               |                          |     |                  |     |                                      |                        | P                      |
| **MED**                                           |                                   |           |                              |                               |                          |     |                  |     |                                      |                        | P                      |
| **Public catalog/home** (view of PRD/ART/GAL/BIZ) | O                                 |           |                              |                               |                          |     | O                | O   | O                                    | O                      |                        |
| **Dashboard** (view of REP + PRD)                 | O (stock attention)               |           | O                            | O                             | O                        | O   |                  |     |                                      |                        | P                      |

Notes: public surfaces are read-only views of PRD, ART, GAL, BIZ, MED. Deleting a product must not remove sales history (O: dialog says history "tetap tersimpan di buku kas"), so SAL → PRD is a weak, snapshot-style link (Checkpoint PS-03, TX-02).

---

## 2. Application context diagram

```mermaid
flowchart LR
    V([Visitor / buyer]) -->|browse, read, fill form| PW[Public website]
    A([Owner / admin]) -->|log in, record, publish| AW[Admin app]
    PW & AW --- BE[[Laravel + Inertia backend]]
    BE --- DB[(MySQL 8.4)]
    BE -. storage OPEN MD-01 .- FS[(Image storage)]
    PW -->|wa.me link with prefilled message| WA{{WhatsApp}}
    V -->|chats, agrees price, payment, delivery| WA
    WA -->|owner replies| A
    PW -->|directions link, OPEN| GM{{Google Maps}}
    PW -->|social link| IG{{Instagram}}
```

Observed: the hand-off to WhatsApp is the only outward integration; there is no payment gateway, email, map embed, analytics or object storage in the designs.

---

## 3. Proposed business workflows

### 3.1 Public ordering: alternatives (none selected; BO-01, BO-02)

```mermaid
flowchart TD
    subgraph A["A: WhatsApp hand-off only (matches approved copy)"]
        A1[Visitor fills form] --> A2[wa.me message opens in WhatsApp]
        A2 --> A3[Owner and buyer agree on price, shipping, payment]
        A3 --> A4[Owner records a sale manually in Catat Penjualan]
    end
    subgraph B["B: hand-off plus inquiry log"]
        B1[Visitor fills form] --> B2[Backend stores an inquiry record]
        B2 --> B3[wa.me opens]
        B3 --> B4[Owner records a sale manually, may link the inquiry]
    end
    subgraph C["C: public order entity"]
        C1[Visitor submits order] --> C2[Order stored with status]
        C2 --> C3[WhatsApp notification or link]
        C3 --> C4[Admin converts order to a sale or marks it cancelled]
    end
```

|                                                   | A    | B                          | C                                          |
| ------------------------------------------------- | ---- | -------------------------- | ------------------------------------------ |
| New tables beyond catalog                         | none | inquiry                    | order (+ items, status)                    |
| Public form change                                | none | submit action + validation | submit action, confirmation page (undrawn) |
| Contradicts approved copy ("data tidak disimpan") | no   | yes (copy must change)     | yes (copy must change)                     |
| Order vs sale distinct entities                   | no   | optional link              | yes (BO-02)                                |
| Reservation/stock side effects                    | none | none                       | needs rules (PS-01, PS-02)                 |

### 3.2 Sale, payment and reporting (PROPOSED reading of O-18 to O-28)

```mermaid
flowchart TD
    S[Sale recorded: items, delivery charge, receiving] --> P{Payment at recording?}
    P -->|Lunas| L[Settled: received = total]
    P -->|DP| D[Deposit recorded: received = DP]
    P -->|Belum Dibayar| U[Nothing received]
    D --> T[Tandai Lunas: settlement date + note, remainder paid]
    U --> T
    T --> L
    S --> O1[Order status: Disiapkan]
    O1 --> O2[Selesai]
    L & D & U --> R[Reports and Dashboard: query over sales, payments, expenses]
    E[Expense recorded] --> R
```

The order status chain (Disiapkan → Selesai) is independent of the payment chain in every design (two separate controls); cancellation has no state (TX-05).

### 3.3 Content publication

```mermaid
flowchart LR
    AD[Admin edits content] --> DR[Draft or hidden]
    DR -->|Terbitkan / switch on| PUB[Published or visible]
    PUB --> PW2[Public pages read published items only]
    PUB -->|Tampilkan di Beranda| HOME[Homepage sections]
```

Applies to articles (Draf/Terbit + publish date), products (visibility switches), testimonials (visibility), contacts (visibility). Gallery photos have no visibility control in the design.

---

## 4. Public-to-admin integration map

Which admin screen is the future source of each public surface, and what is currently missing.

| Public surface                                                | Source module / admin screen                                                                      | Integration today                                 | Gap                                                                                    |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Header tagline, footer description, address, hours, copyright | BIZ / Pengaturan Kontak (address, hours); tagline, description, copyright have **no admin field** | display fixtures in `public-site.ts`              | Which fields are editable; address/hours conflict (DC-10)                              |
| WhatsApp buttons, floating chooser, order recipients          | BIZ contacts (name, number, visibility)                                                           | verified list empty; display list paired by index | stable contact ids and order; number format (DC-12, DC-13)                             |
| Instagram/TikTok links                                        | BIZ social fields                                                                                 | empty `href`                                      | TikTok has no public slot; second handle ("Juga @wisnuuhandika") has no field          |
| Opening WhatsApp message                                      | BIZ opening-message template (`[nama bibit]`)                                                     | order message hard-coded separately               | one template or two (DC-10)                                                            |
| Homepage featured products (4)                                | PRD flags "Tampilkan di Beranda"                                                                  | `slice(0, 4)` of fixtures                         | flag, ordering, count (DC-06)                                                          |
| Katalog, Detail                                               | PRD (visibility "Tampil di katalog", availability, price, photos, specs)                          | fixtures                                          | category list, hidden items still listed today (DC-06)                                 |
| Detail "Lihat Cara Perawatan Bibit"                           | PRD related care article                                                                          | fixture slug                                      | one-to-one link only                                                                   |
| Detail bulk WhatsApp button                                   | PRD bulk-button flag                                                                              | local state                                       | –                                                                                      |
| Order form product list and estimate                          | PRD (name, price, availability)                                                                   | fixtures                                          | does availability block ordering (X-01)                                                |
| Homepage articles (2) / Daftar / Baca                         | ART (status, publish date, "Tampilkan di Beranda", category, summary, cover, body)                | fixtures                                          | author, reading time, product block are not editable; categories differ (DC-07, DC-08) |
| Baca Artikel product CTA                                      | ART → PRD                                                                                         | fixture `productSlug`                             | no admin field to choose the product                                                   |
| Galeri                                                        | GAL photos (caption, order)                                                                       | fixtures                                          | public category chips lack an admin field (DC-09)                                      |
| Testimonials (home 2, Galeri 3)                               | GAL testimonials (visibility)                                                                     | fixtures                                          | role/descriptor and ordering fields (DC-09)                                            |
| Tentang Kami, home copy, process steps, fulfilment notes      | none (code-owned copy)                                                                            | hard-coded                                        | confirm no admin editing needed (CM-07)                                                |

Admin-internal integration: Dashboard "Belum lunas" and "Bibit terlaris" read SAL/PAY; "Stok perlu perhatian" reads PRD availability; report filters read PRD (seedling) and PAY (status).

---

## 5. Cross-module data relationships (conceptual)

| Relationship                                                                       | Cardinality (proposed)            | Status                                                    | Notes                                                                    |
| ---------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------ |
| Sale has items; each item references a product and carries quantity and unit price | 1 → many; item → product many → 1 | O (items, qty, price in form); P (snapshot of name/price) | history must survive product deletion (O, `delete-product-modal.tsx:25`) |
| Sale has a delivery charge                                                         | 1 : 1 (single agreed amount)      | O                                                         | included in revenue (derived)                                            |
| Sale has payments (DP, settlement)                                                 | 1 → 0..n                          | O (DP + settlement); P (ledger rows)                      | PY-01; payment status derived                                            |
| Sale has an order status                                                           | 1 : 1                             | O (Disiapkan/Selesai)                                     | cancellation state ?                                                     |
| Sale references a buyer (name, optional phone)                                     | stored on sale                    | P (no customer entity)                                    | TX-03                                                                    |
| Expense has category                                                               | many → 1 of fixed list            | O                                                         | ER-02                                                                    |
| Reports aggregate sales, payments, expenses                                        | derived                           | O (fixture arithmetic)                                    | RP-01…RP-08                                                              |
| Product has ordered images (first = cover)                                         | 1 → 0..5                          | O (≤5, first = cover)                                     | MD-01                                                                    |
| Product has a care article                                                         | many → 0..1                       | O                                                         | article → product block is the reverse link, separately drawn            |
| Article has cover and body images                                                  | 1 → 0..1 cover, 0..n body         | O (cover); ? (body image button disabled)                 | MD-02                                                                    |
| Article promotes a product                                                         | many → 0..1                       | O (public final)                                          | no admin field                                                           |
| Homepage features products / articles / testimonials                               | flags                             | O                                                         | counts fixed (4 / 2 / 2)                                                 |
| Gallery photo has caption, order                                                   | n                                 | O                                                         | category ?                                                               |
| Testimonial has visibility                                                         | n                                 | O                                                         | order ?                                                                  |
| Business info is a single record; contacts are an ordered list                     | 1 ; 1 → n                         | O/P                                                       | contact needs stable id                                                  |
| Admin user performs actions                                                        | –                                 | ?                                                         | no created-by evidence (AU-05)                                           |
| Public order ↔ sale                                                                | none / 1 → 0..1                   | ?                                                         | BO-01, BO-02                                                             |

---

## 6. Unresolved dependencies

1. **Order ↔ sale link** (BO-01/02): determines whether any public data enters the database.
2. **Availability ↔ ordering ↔ stock** (PS-01/02): a manual label affects only display; a stock-derived or order-blocking status couples PRD, ORD, SAL.
3. **Product ↔ history on deletion/price change** (PS-03, TX-02): snapshot or reference.
4. **Payment ↔ report date basis** (PY-01, RP-01): payment dates exist only if payments are records.
5. **Article ↔ product** (CM-03): two independent one-way links are drawn; admin can set only one of them.
6. **Visibility flags ↔ public lists** (PS-04, CM-06): meaning of "Tampil di beranda" vs "Tampil di katalog" and ordering of featured items.
7. **Contacts ↔ public shell** (CM-08): identity, visibility, ordering and number format.
8. **Media ↔ everything with images** (MD-01): storage, limits, removal and cleanup.
9. **Users ↔ records** (AU-01, AU-05): whether records carry an author.
10. **Report filters ↔ expenses**: "Semua bibit" cannot filter expenses; the effect of seedling and payment-status filters on the four stats is undefined (RP-07).
