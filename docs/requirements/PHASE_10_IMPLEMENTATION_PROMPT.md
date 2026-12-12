# DikaFarm — Phase 10 Master Implementation Prompt

Paste this prompt (below the line) into a new agent session **only after the user explicitly authorizes Phase 10**. The user's authorization message should also state which dependency approvals are granted (A-1 PDF library, A-2 TipTap editor, A-3 MySQL test database); anything not stated as approved uses the documented fallback.

---

# DikaFarm — Phase 10: Backend Implementation and Integration

You are implementing the complete DikaFarm backend and integrating it with the existing, accepted Inertia + React frontend. Discovery and design are finished and approved; **do not repeat discovery and do not redesign the frontend.**

## 1. Authority and context

Start commit: the latest commit on `main` containing `docs/requirements/PHASE_10_IMPLEMENTATION_PROMPT.md`. The user approved the business baseline of `docs/requirements/DECISION_REGISTER.md` with the amendments recorded there (A-1…A-12). Those decisions are authoritative even though the original design PNGs were never inspected (a read hook blocks images; do not try to bypass it and do not claim to have inspected them; keep that limitation documented).

## 2. Read first (in this order)

1. `AGENTS.md`, `CLAUDE.md`, `.ai/rules` if present; activate the relevant skills (`laravel-best-practices`, `inertia-react-development`, `wayfinder-development`, `testing-best-practices`, `dikafarm-design-system` for any UI change, `tailwindcss-development` when styling).
2. `docs/requirements/DECISION_REGISTER.md` (approved decisions and amendments), `DATABASE_DESIGN.md`, `FINANCIAL_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `BACKEND_ARCHITECTURE.md`, `INERTIA_CONTRACTS.md`, `IMPLEMENTATION_ROADMAP.md`.
3. For evidence only when needed: `BACKEND_DISCOVERY_AUDIT.md`, `BUSINESS_REQUIREMENTS_DISCOVERY.md`, `MODULE_DEPENDENCIES.md`, `DISCOVERY_CHECKPOINT.md`.
4. `docs/DESIGN_SYSTEM.md`, `COMPONENTS.md`, `INTERACTIONS.md`, `PAGE_INVENTORY.md`, `PROGRESS.md`, `ROADMAP.md`.
   Use `search-docs` for Laravel/Inertia/Wayfinder APIs; confirm versions with `composer show`/`package.json` rather than assuming.

## 3. Non-negotiable rules

- Follow `AGENTS.md` fully: sibling conventions, `php artisan make:*` with `--no-interaction`, Form Requests, factories + seeders for new models, Pest tests, Pint (`vendor/bin/pint --dirty --format agent`) after PHP changes, no dependency changes except the approved ones, Conventional Commits, **no `Co-authored-by` or AI attribution, never push, never amend**, inspect `git status` first, never revert unrelated changes, update `docs/PROGRESS.md` after each batch.
- Design-system rules: reuse components, tokens only, visual completeness (documented UI stays visible, unavailable states are accessible), date selection only through `Calendar`/`DatePicker`/`DateRangePopover`, application date formatting, one responsive implementation per page, no redesign. New UI follows `INERTIA_CONTRACTS.md` §5.
- Architecture: Laravel monolith + Inertia; **no REST API, repositories, generic service layer, DTO framework, CQRS, event sourcing, queues/events without need, auth/permission/activity-log/media packages**.
- Money: `BIGINT UNSIGNED` integer Rupiah, never floats; totals and payment/order status are computed on the server; never trust client-submitted totals/status. Instants are UTC `DATETIME`; business dates are Asia/Jakarta `DATE`; use the `BusinessDate` helper, never `NOW()`/`CURDATE()`.
- Stored enum values are stable snake_case keys, never display labels.
- Do not load presentation fixtures as production data; delete fixture modules in the batch that replaces their consumers.

## 4. Approved business baseline (digest — the register is the source of truth)

- Public ordering is a WhatsApp hand-off: no public write endpoints, no stored orders, no customer accounts, no reservation. Public quantity rules are global settings (default min 1, max unlimited, step 1) and apply **only** to the public form, not to admin sales.
- Availability is manual: `tersedia`, `terbatas` (notice), `masa_semai` and `habis` (direct ordering disabled, WhatsApp inquiry stays). Admin sales are never blocked. No stock, deductions, reservations or batches. Visibility (`is_listed`, `is_featured`) is separate from availability. Products are archived, never deleted.
- A transaction has ≥ 1 items with snapshots (name, unit, quantity, unit price), buyer name/phone on the transaction, one delivery charge, order status `disiapkan|selesai|dibatalkan`. No customer table, no numbering, no discount/tax. Transactions are never deleted. Transactions with payments are protected; changes go through `CorrectTransaction` (reason, snapshot, new total ≥ effective paid). Cancellation requires reason/actor/instant and effective paid 0 (each payment voided or refunded).
- Payments are separate positive records, multiple per transaction, status derived, overpayment rejected, never deleted; void (incorrect record) ≠ refund (money returned); refunds are a separate table; concurrency protected by row locks and `submission_token`.
- Expenses: fixed seven categories, create/read/update/soft delete (reason, actor, instant), no approval or receipts, restore by Artisan command.
- Metrics (exact formulas in `FINANCIAL_SPECIFICATION.md`): Omzet, Kas diterima (+ Pengembalian), Piutang (Dashboard = all-time current; report = period scope as of period end), Pengeluaran, **Selisih operasional** = Omzet − Pengeluaran (never "Laba bersih"). Dashboard and reports share `ReportQuery`. CSV and PDF exports are in scope and use the same calculations.
- Business settings and contacts: one authoritative source; contacts have stable ids and normalized international WhatsApp numbers (`08…` → `628…`); never match by array position; unverified contacts stay inactive; production values are entered later through the admin.
- Media: JPEG/PNG/WebP, 5 MB, ≤ 5 product photos (first = cover), content validated server-side, generated filenames, relative paths on the configured disk, delete files only after commit and only if unreferenced, no orphan files after failures.
- Auth: Laravel session login by email, no registration, accounts created by Artisan command, no roles, rate-limited login, admin routes under `auth`+`active` in every environment; the playground stays local-only. Audit columns only where designed.

## 5. Execution plan

Execute the six batches of `docs/requirements/IMPLEMENTATION_ROADMAP.md` in order (B1 → B6), autonomously, without asking for per-table/controller/page approvals. For each batch:

1. Re-read its section (scope, migrations, backend, frontend, acceptance, tests).
2. Implement migrations (including CHECK constraints guarded for MySQL), models, factories, actions, Form Requests, controllers, routes, and the Inertia page contracts; replace fixtures page by page; regenerate Wayfinder after route changes.
3. Write/extend Pest tests first or alongside; the financial suite uses the canonical dataset of `FINANCIAL_SPECIFICATION.md` §4.
4. Run: the narrowest relevant `php artisan test --compact` while developing; at batch end the full suite, `vendor/bin/pint --dirty --format agent`, the project's type check, lint/format check and `npm run build` (use the scripts in `package.json`). A failing check is fixed, never skipped or deleted.
5. Prepare the manual verification checklist for the batch in `docs/COMPONENT_VERIFICATION.md` (new section) with procedures and `Not checked` status; do not claim manual checks passed.
6. Update `docs/PROGRESS.md` (and `ROADMAP.md`/`ARCHITECTURE.md` where facts change), commit locally with coherent atomic commits, and continue.
   Dependency approvals: use A-1/A-2/A-3 only if the user's authorization message grants them; otherwise implement the documented fallbacks and list them as limitations. Any other dependency needs explicit user approval: stop and ask only for that.

## 6. When to stop and ask

Only for: a dependency outside A-1–A-3; a material contradiction between approved decisions and the repository that makes a correct implementation impossible; an operation that would be destructive or outward-facing (pushing, dropping data, touching production). Otherwise decide routine technical matters yourself using existing conventions and record significant ones in `docs/ARCHITECTURE.md`.

## 7. Done means

All batches complete with their acceptance criteria met; full automated suite, Pint, type check, lint/format check and build green; no production import of deleted fixture modules; no admin route reachable without authentication; the manual checklists prepared; documentation current; everything committed locally.

## 8. Final report

Return one report with: batches completed and commit hashes; migrations and tables created; automated verification results (exact commands and outcomes); manual verification still required; dependency approvals used and fallbacks applied; deviations from the design documents and why; remaining production-readiness items (real contact data, first admin, backups, HTTPS, storage link, cron); known limitations; final `git status`.
