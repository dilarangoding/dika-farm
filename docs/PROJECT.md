# DikaFarm — Project

## Product context (from design references only)
DikaFarm is a seedling nursery ("Pembibitan Cilongok sejak 2007", Cilongok, Banyumas) selling seedlings (Kopi Arabika, Aren, Mahoni, Dukuh, Sengon, Mangklid, …) priced per polybag. Two surfaces:
- **Public website** — catalog, product detail, order form that hands off to WhatsApp, profile/process, gallery & testimonials, articles, location & contact. Mobile-first (360 px), Indonesian language.
- **Admin app** — bookkeeping ("Buku kas": record sales, transaction history, operating expenses, financial reports) and website content (seedling catalog, articles, gallery & testimonials, contact settings). Login page exists in mobile design.

Business rules (payments, order lifecycle, roles) are **not** specified here; they are Phase 9 work. Do not infer them from visuals.

## Verified technology stack (inspected 2026-12-12)
| Area | Fact |
|---|---|
| PHP / Laravel | PHP 8.5.13, Laravel Framework 13.46.0 (`composer.json`: `^13.17`) |
| Inertia | `inertiajs/inertia-laravel ^3.0`, `@inertiajs/react ^3.0.0`, `@inertiajs/vite ^3.0.0` |
| Frontend | React 19.2, TypeScript 5.7 (strict, `@/*` → `resources/js/*`, `jsx: react-jsx`), React Compiler enabled in Vite |
| Styling | Tailwind CSS 4.3.5 via `@tailwindcss/vite`; CSS-first config (`resources/css/app.css`, `@theme`); no `tailwind.config.js` |
| Build | Vite aliased to `vite-plus` (`npm run dev/build/check/types:check`); `laravel-vite-plugin` 3.1; Wayfinder plugin (`formVariants: true`) |
| Utilities installed | `clsx`, `tailwind-merge` (`cn()` in `resources/js/lib/utils.ts`) |
| Routing | `laravel/wayfinder ^0.1.14`; single route `/` → `welcome` page |
| Dev tooling | Pest 5, Pint, Larastan (phpstan), Laravel Boost 2.2 (MCP + skills) |
| Database | MySQL 8.4 in Docker Compose (`compose.yaml`, service `mysql`, volume `mysql-data`, published on `127.0.0.1:${DB_PORT:-3306}`); Laravel/PHP/Vite run natively. Default connection `mysql`; credentials in the git-ignored `.env` (placeholders in `.env.example`). Tests still use in-memory sqlite via `phpunit.xml`. Only default users/cache/jobs migrations; model `User` only |
| Not installed | Auth/starter kit, shadcn/ui, Radix UI, any component/icon/date/chart library, `class-variance-authority` |
| Fonts | Vite `fonts:` config (`laravel-vite-plugin`, Bunny provider, `@fonts` in `app.blade.php`) loads Plus Jakarta Sans 400/600/700/800 (changed in Phase 2 from Instrument Sans) |
| Existing frontend | `pages/welcome.tsx` (starter), `lib/utils.ts`, `types/{auth,index,global.d,vite-env.d}.ts`; no components/layouts |
| Lint/format quirk | `vite.config.ts` excludes `resources/js/components/ui/*` from lint and fmt (shadcn convention) |
| Agent setup | Boost-managed `AGENTS.md`, skills mirrored in `.agents/`, `.claude/`, `.pi/`; `.ai/rules` absent; `.gitignore` ignores agent files and `AGENTS.md`/`CLAUDE.md` |
| Repo | Not a git repository at inspection time |

Secrets in `.env` were not read.
