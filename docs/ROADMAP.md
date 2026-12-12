# Roadmap

Mandatory sequence. Never advance automatically; each phase (and each page) needs explicit approval. Status lives in `PROGRESS.md`.

| Phase | Name | Scope |
|---|---|---|
| 0 | Project Initialization | Inspect repo; establish persistent context (AGENTS/CLAUDE/docs/skill). |
| 1 | Design System Discovery | Analyze references; docs, component inventory, interaction specs, rules. |
| 2 | Design Tokens | Centralized tokens + global styling in `resources/css/`; font switch. No components. |
| 3 | Reusable Components | UI primitives, shared, public, admin components, in dependency order, in approved batches. No pages. |
| 4 | Component Playground | Dev-only page using the real components (variants, sizes, states, responsive). Not exposed in production. |
| 5 | Public Desktop Slicing | One public page per prompt/approval. |
| 6 | Public Mobile Slicing | Adapt each implemented public page to mobile design; reuse components/layouts. One page per approval. |
| 7 | Admin Desktop Slicing | One admin page per prompt/approval. |
| 8 | Admin Mobile Slicing | Adapt each implemented admin page; one page per approval. **Implemented in one authorized session by static review (all 18 references, incl. login preview); awaiting manual verification (AM-01–AM-20).** |
| 9 | Backend Discovery | Confirm business requirements, data models, authorization, workflows. |
| 10 | Backend Implementation & Integration | Implement approved backend and integrate with frontend. |

Phase 8 status: administrative mobile and the final frontend reconciliation are implemented by static review (`ARCHITECTURE.md` § Phase 8, with the consolidated Phase 9 handoff). Phase 9 — Backend Discovery is **not authorized**.

Phase 4 status: the playground and the verification checklist (`COMPONENT_VERIFICATION.md`) are implemented. The user gave a general confirmation that the components work satisfactorily; individual checks are not recorded as passed. Phase 4C (component corrections and stabilization) is implemented and awaits manual reinspection (`COMPONENT_VERIFICATION.md` § Phase 4C). Phase 5 requires explicit authorization.

Phase 5A (PublicLayout) was manually inspected by the user and confirmed working satisfactorily (general confirmation). Phase 5B (Beranda desktop) was manually inspected by the user and confirmed working satisfactorily (general confirmation). Phase 5C (Katalog Bibit desktop) was manually inspected and accepted by the user (general confirmation). **Admin desktop is implemented by static review (Phase 7C consolidated the former 7C–7F: catalog, articles, gallery/testimonials, contact settings, reconciliation) and awaits manual verification; deferred/undrawn items are listed in `ARCHITECTURE.md` § Admin desktop reconciliation. The next implementation phase is Phase 8 — Complete Admin Mobile (not authorized).** Phase 7B — Pengeluaran and Laporan Keuangan (HTML/CSS charts, no dependency; Mingguan report and export actions unavailable) is **implemented by static review** and awaits manual verification; Phase 7C (Administrative Catalog Management) is not authorized. Phase 7A — Admin Desktop foundation and sales (AdminLayout with a temporary local-only access boundary, Dashboard, Catat Penjualan, Riwayat Transaksi, the Tandai Lunas overlay) is **implemented by static review** and awaits manual verification; "Detail Transaksi" was not implemented because no final exists; next batch 7B: Pengeluaran and Laporan Keuangan (not authorized). Phase 6 — Public Mobile is **implemented by static review** (all public pages responsive in their existing components) and awaits manual verification (`COMPONENT_VERIFICATION.md` § Phase 6); Phase 7 — Admin Desktop is not authorized. Public Desktop Batch 3 (Kontak routing investigation, 5H Daftar Artikel, 5I Baca Artikel, navigation audit) is implemented by static review: **public desktop implementation is complete (all nine finals)**, manual verification pending. The next phase is Phase 6 — Public Mobile (not authorized; one shared implementation per page, adapt each page to its mobile final). Public Desktop Batch 2 (5F Tentang Kami, 5G Galeri & Testimoni, 5J Kontak, plus the order-form recipient-card correction) is implemented by static review and awaits manual verification; Batch 3 (Article Listing and Detail) is not authorized. Public Desktop Batch 1 (5D Detail Produk, 5E Formulir Pemesanan, incl. the Homepage → Katalog → Detail → Formulir flow) is implemented by static review and awaits manual verification (status in `PROGRESS.md`). Phase 5C.1 (inline WhatsApp buttons keep their appearance when no contact exists) is implemented by static review and awaits manual verification; Phase 5D (Product Detail) is not authorized.

Status note: Phase 3 component implementation is complete for the design-system-documented inventory (C-01–C-06, not runtime-verified); see `COMPONENTS.md` for the final reconciliation and `PROGRESS.md` for the verification backlog. Phase 4 requires explicit authorization.

Open decisions to resolve before the phase that needs them: `ARCHITECTURE.md` § Decisions required.

Phase 8.1 (final frontend corrections: public header/footer/floating presentation, design-system calendars in `DateRangePopover`, date-selection audit, new permanent rules) is implemented by static review and awaiting manual verification (`COMPONENT_VERIFICATION.md` § Phase 8.1). It is the last frontend checkpoint; Phase 9 — Backend Discovery is **not authorized**.
