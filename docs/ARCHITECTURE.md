# Architecture

Status: **proposed** (Phase 1). Repository facts are in `PROJECT.md`.

## Principles
- Design system → tokens → components → playground → pages, strictly in that order (`ROADMAP.md`).
- One responsive implementation per page. Composition over duplication.
- UI primitives carry no business logic; mock data never lives in components.
- Add structure only when it has a first occupant: no empty directories, no pass-through wrappers.

## Frontend layout (`resources/js`, alias `@/`)
| Path | Responsibility |
|---|---|
| `components/ui/` | Generic primitives (Button, Badge, Input, Chip, Dropdown, Switch, …). No DikaFarm domain knowledge. |
| `components/shared/` | DikaFarm-specific, used by both public and admin (e.g. status badges mapping, Logo, price/date formatting display, WhatsApp button). |
| `components/public/` | Public-only (SiteHeader, SiteFooter, MobileMenu, ProductCard, ArticleCard, TestimonialCard, StepItem, FloatingWhatsApp). |
| `components/admin/` | Admin-only (AdminSidebar, AdminBottomNav, StatCard, report segments, data tables). |
| `layouts/` | `PublicLayout`, `AdminLayout` (+ auth/login layout when that page is requested). |
| `pages/` | Inertia pages composing the above; mock data imported from a separate location. |
| `lib/` | Existing `utils.ts` (`cn`); formatters (IDR, Indonesian dates) when first needed. |
| `types/` | Shared TS types. |
| `resources/css/app.css` | Tailwind import + `@theme` tokens (colors, fonts, type scale, radii, shadows, breakpoints). |

Proposed, not yet created: mock data location (suggest `resources/js/mocks/`, decide in Phase 5), playground route (Phase 4, dev-only: registered only when `app()->environment('local')`).

## Approved technical decisions (Phase 2)
| Area | Decision | Install timing |
|---|---|---|
| Interactive components | Radix UI primitives for complex interactions (Dropdown/Select, Popover, Dialog/Sheet, Switch, RadioGroup, Tabs, …); Tailwind implements the DikaFarm visual design. Do not adopt another design system or install the whole shadcn/ui collection. Prefer native HTML when it meets interaction and a11y needs. | Phase 3, per authorized batch |
| Icons | Lucide React, mapped to the 31 documented icons (`DESIGN_SYSTEM.md` §Icons); no decorative extras. | Phase 3 |
| Variants | Plain TypeScript variant maps + existing `cn()`. No `cva` unless a concrete need is shown and approved. | – |
| Calendar | React DayPicker as foundation. Disabled-date rules are configurable props; none inferred from designs. | Phase 3 (DatePicker batch) |
| Charts | Recharts preferred. Deferred until the admin reporting task is authorized. | Phase 7 |
| Code quality | Follow existing TS/Vite/lint/format conventions; no separate lint/format config for UI components. (Note: `vite.config.ts` currently ignores `resources/js/components/ui/*` for lint/fmt — inherited from the starter; left unchanged, flagged for review in Phase 3.) | – |
| Typography | Plus Jakarta Sans via the existing `laravel-vite-plugin` `fonts` mechanism (implemented). | done |
| Generic components vs business rules | Stepper min/max/step, calendar disabled dates, prices, quantities, availability restrictions are props supplied by callers; never embedded in `components/ui`. | – |

Dependencies deferred (none installed in Phase 2): `@radix-ui/*`, `lucide-react`, `react-day-picker` (+ a date utility if DayPicker requires one), `recharts`.

## C-01 implementation notes
- `vite.config.ts`: removed the `resources/js/components/ui/*` entries from `lint.ignorePatterns` and `fmt.ignorePatterns` (components are project-owned, so they follow the same checks). No separate lint/format config added.
- `resources/js/lib/utils.ts`: `cn()` now uses `extendTailwindMerge` with the DikaFarm `text`, `radius` and `shadow` theme keys; otherwise `text-label` + `text-white` would be merged as two text colors and the font size dropped. Add new custom size/radius/shadow tokens to that list when extending the `@theme` block.
- Style helpers that are not components (`button-styles.ts`, `field-styles.ts`) live in separate files from the `.tsx` components, to keep component files exporting only components (React Fast Refresh convention). Lint was not run, so this is precautionary.
- Dependency added: `lucide-react` 1.90.0 (npm; `package.json` and `package-lock.json`). Radix not installed (no C-01 component needs it).

## Local database (infrastructure)
- `compose.yaml` runs only MySQL 8.4 (utf8mb4, healthcheck, named volume). Start: `docker compose up -d --wait`; stop: `docker compose down` (data kept; `-v` deletes it).
- Setup: copy `.env.example` to `.env`, set `DB_PASSWORD` and `DB_ROOT_PASSWORD`, then `docker compose up -d --wait` and `php artisan migrate`. Compose refuses to start if either password is unset. The port is bound to localhost only; change `DB_PORT` if 3306 is taken (Laravel reads the same variable).
- Session, cache and queue still use the `database` driver, so they now live in MySQL. `composer setup` now requires the container to be running first.
- `database/database.sqlite` is no longer used by the app; it is left in place (ignored by git).

## C-02 notes
- Dependency added: `@radix-ui/react-tabs` 1.2.4 (npm), only for `Tabs`. Switch, RadioCard, SegmentedControl and QuantityStepper use native elements (checkbox/radio/buttons/number input) because they already provide the needed semantics, keyboard behavior and form submission; no other Radix package was installed.
- SegmentedControl is a radio group (value selection) and Tabs are content tabs: deliberately separate components.
- No new tokens or tailwind-merge entries were needed.

## C-03 notes
- Dependencies added (npm): `@radix-ui/react-select` 2.4.4 (value selection), `@radix-ui/react-popover` 1.3.4 (anchored non-modal panels), `@radix-ui/react-dialog` 1.3.4 (Modal and BottomSheet), `react-day-picker` 10.0.2 (Calendar). react-day-picker pulls its own `date-fns` ^4.1 and `@date-fns/tz` ^1.4 as dependencies; nothing was installed separately. `@radix-ui/react-dropdown-menu` was **not** installed: no action menu exists in the references. Note: the installed DayPicker is v10 (API checked against its type definitions, not the v9 docs).
- Shared style/helpers outside component files: `ui/trigger-styles.ts` (Select/DatePicker/DateRangePopover trigger look), `lib/date.ts` (local-date parsing/formatting; no UTC).
- No new design tokens or tailwind-merge entries; C-01/C-02 components unchanged. The `.lucide` stroke rule applies to the Lucide icons in triggers and dialogs.

## C-04 notes
- `components/shared/` now exists (Logo, WhatsAppButton, StatusBadge): application-specific presentation built from `ui` primitives, no backend dependencies. `lib/whatsapp.ts` holds the click-to-chat URL builder for reuse by later components.
- New folder `resources/images/` (Laravel's conventional location, imported through Vite) holds the logo. This is a new directory under `resources/`, not a new base folder; flagged here for visibility.
- No dependencies added; no changes to C-01–C-03 or to tokens.

## C-05 notes
- `components/public/` now exists (SiteHeader, MobileMenu, SiteFooter, FloatingWhatsApp, ProductCard, ArticleCard, TestimonialCard, StepItem, SectionMarker + the `NavigationItem` type). Props are component-local types; no shared domain model, API client or data fetching. Internal links use Inertia `Link` with consumer-supplied `href`s; no routes were created and the welcome page is unchanged.
- One existing line changed: `layout-container` in `app.css` (see `COMPONENTS.md` §C-05). No dependencies added.

## C-06 notes
- `components/admin/` now exists (AdminSidebar, AdminBottomNav, StatCard, `navigation.ts` types). Admin navigation is a separate type from the public one (icons and groups). No stores, contexts, API clients, routes or auth state; no dependencies added.
- One token changed: `--container-sidebar` 260 → 248 px (see `COMPONENTS.md` §C-06 for the conflict).
- Phase 3 is implementation-complete for the documented inventory (reconciliation in `COMPONENTS.md`).

## Phase 4 playground (development only)
- **Route and environment protection (Phase 4C):** `/dev/components` (name `dev.components`) is registered in `routes/web.php` only when the application environment is `local`, and its invokable controller (`app/Http/Controllers/Dev/ComponentPlaygroundController.php`) calls `abort_unless(app()->environment('local'), 404)` on every request. Both are server-side checks (not `APP_DEBUG`, not frontend visibility); no authentication, no database query of its own, no environment data exposed; the URL is unchanged. A controller is used instead of a closure so that `route:cache` stays possible. **Route-cache implications:** `php artisan route:cache` evaluates the `if` once, in the environment it runs in. Cached in `local`, the route is baked into the cache and would otherwise be served in every environment that uses that cache file (`bootstrap/cache/routes-v7.php`); the request-time check then still returns 404 outside `local`. Cached in production/staging, the route is simply absent (404). **Deployment requirements:** run `route:cache` (and `optimize`) only in the target environment's build/deploy, never copy a cache file built locally; `APP_ENV` must not be `local` on production and staging; run `php artisan route:clear` after switching `APP_ENV` on a machine that had cached routes. These commands were not run in Phase 4C. The page's code still ships in the Vite build (pages are bundled) but is unreachable without the route.
- **Structure:** `resources/js/pages/dev/components.tsx` (Inertia page; `?only=<id>` renders one embed for iframes) · `components/dev/playground-layout.tsx` (header + section navigation) · `showcase-section.tsx` (`ShowcaseSection`, `Example`, `ViewportFrame`, `NavigationGuard`, `CssVarValue`) · `fixtures.ts` (placeholder data) · `embeds.tsx` (iframe content) · `showcases/{foundation,foundational,interactive-controls,date-and-overlays,shared,public,admin,verification}.tsx`. Demonstration state is local to each showcase; production components and their APIs are unchanged; there is no component registry beyond one section list in the page.
- **Fixtures:** all placeholder: fictional phone numbers (valid in syntax but never to be contacted), generated SVG placeholder images (`placeholderImage`), neutral Indonesian sample text, `/dev/components?fixture=…` link targets. No assets were added to the repository.
- **Navigation protection (Phase 4C):** `NavigationGuard` (development showcase code only) cancels `click` (mouse, Enter on a focused link, Ctrl/Cmd/Shift-click) and `auxclick` (middle-click "open in new tab") for any anchor, in the capture phase, using `preventDefault` only (component handlers such as menu closing still run; Inertia honors `defaultPrevented`), and reports the destination. React events cross portals, so Popover/Dialog content is covered. It wraps every preview that can contain links, including the iframe embeds of FloatingWhatsApp (report shown sticky at the top of the frame). `ViewportFrame` iframes also carry `sandbox="allow-scripts allow-same-origin"` (no popups, no top-level navigation, no forms) as a backstop. Not interceptable: the browser's right-click "Open link in new tab". Production components are unchanged by this.
- **Responsive inspection:** Tailwind breakpoints follow the viewport, so a narrow `div` is not a phone. `ViewportFrame` renders an iframe of the same page in `?only=` mode at 320/375/390/768/1024/1440 px (inspection targets, not design breakpoints); browser responsive mode works too. `fixed` components (FloatingWhatsApp) are shown only inside iframes.
- **Not included:** Storybook or any new dependency, a second implementation of components, production routes, navigation entries, layouts.

## Version-control handling (applied after Phase 2; originally proposed)
Current `.gitignore` ignores `/.agents`, `/.claude`, `/.codex`, `/.pi`, `/AGENTS.md`, `/CLAUDE.md`; the repo is not initialized. Generated/local: Boost-copied skills, `.mcp.json`, `.codex/config.toml`, `.pi/mcp.json`, `.agents/mcp_config.json`, `.claude/settings.local.json`. Project-owned: `AGENTS.md` (project block outside the Boost block), `CLAUDE.md`, `docs/`, `.agents/skills/dikafarm-design-system/`, `.claude/skills/dikafarm-design-system/`.
Applied change (also removed the `/boost.json` ignore, since it is shared Boost configuration):
1. Delete the `/AGENTS.md` and `/CLAUDE.md` lines.
2. Replace `/.agents` and `/.claude` with:
```
/.agents/*
!/.agents/skills/
/.agents/skills/*
!/.agents/skills/dikafarm-design-system/
/.claude/*
!/.claude/skills/
/.claude/skills/*
!/.claude/skills/dikafarm-design-system/
```
3. Keep `/.codex`, `/.pi`, `.mcp.json` ignored.
Open risks: `php artisan boost:update` (runs on `composer update`) rewrites the Boost block in `AGENTS.md` and may re-sync skills — verify it leaves the `<dikafarm-project-rules>` block and the custom skill untouched (the skill is not listed in `boost.json`). The two skill copies must stay identical.

## Other open decisions
- Mock-data location (suggest `resources/js/mocks/`, decide in Phase 5).
- Chart/stat-card details and Modal/Sheet/Table specs (finals only) — decide when their batches are authorized.
