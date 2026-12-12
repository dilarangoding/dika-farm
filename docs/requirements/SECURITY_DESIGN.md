# Authentication, Authorization and Security Design (Phase 9D)

Design only; nothing is implemented. Uses built-in Laravel features (session guard, `Auth`, `RateLimiter`, validation, CSRF, `Storage`, hashing); **no authentication or permission package** (no Fortify, Breeze, Sanctum, Spatie). Decisions: D-24 to D-28, A-11. Data model: `DATABASE_DESIGN.md`.

## 1. Threat model (proportional)

A small business site with a public read-only surface and a single trusted admin group. Realistic risks: credential guessing, session theft/fixation, accidental public exposure of admin or dev routes, malicious file upload, XSS through article content, CSV formula injection in exports, double submission/concurrent writes corrupting money, leaking buyer personal data. Out of scope: multi-tenant isolation, payment fraud (no gateway), DDoS mitigation (infrastructure).

## 2. Authentication flow

| Step | Design |
|---|---|
| Guard | `web` session guard, `users` provider (existing). Login identifier: **email** (D-24; the login field is relabeled "Email"). |
| Route | `GET /admin/masuk` (guest only) renders the existing login page; `POST /admin/masuk` authenticates; `POST /admin/keluar` logs out. Unauthenticated requests to any `/admin/*` route redirect to `admin.login` (`redirectGuestsTo`); Inertia requests receive a 409/redirect handled by Inertia. |
| Login handler | `LoginRequest` validates `email`, `password`, `remember`; `Auth::attempt(['email' => …, 'password' => …, 'deleted_at' => null], $remember)`; on success `session()->regenerate()` then redirect to the intended URL or `admin.dashboard`; failure returns the generic error "Email atau kata sandi salah" (same message for unknown email, wrong password and deactivated account). |
| Rate limiting | Named limiter `login`: key `lower(email)|ip`; 5 attempts per minute plus 20 per hour per IP; lockout returns the validation error with remaining seconds; limiter cleared on success. Uses the existing database cache store. |
| Remember me | The existing "Ingat saya" box; remember duration 30 days (`Auth::setRememberDuration(43200)` minutes). |
| Logout | `POST` only (CSRF protected): `Auth::logout()`, `session()->invalidate()`, `session()->regenerateToken()`, redirect to login. Wired to the existing sidebar logout callback and the Akun page. |
| Sessions | `SESSION_DRIVER=database` (existing), lifetime 120 minutes idle, `SESSION_SECURE_COOKIE=true`, `SESSION_HTTP_ONLY=true`, `SESSION_SAME_SITE=lax` in production; `AuthenticateSession` middleware on the admin group so a password change invalidates other sessions. |
| Password management | Authenticated "change password" on the Akun page: requires current password, new password confirmation, `Password::min(10)->letters()->numbers()` (and `uncompromised()` only if outbound HTTP is acceptable); stored with the model's `hashed` cast (bcrypt/argon per Laravel default); after change, other sessions are logged out. No password hint/last-login tracking. |
| Password recovery | Deferred (D-25): no mail provider. An administrator resets another admin's password via the Artisan command. The "Lupa kata sandi?" control stays visibly unavailable. `password_reset_tokens` remains unused. |
| Account provisioning | **No public registration route exists.** Accounts are created only by `php artisan dikafarm:create-admin` (prompts for name, email, password; refuses duplicates) and deactivated/reactivated by `dikafarm:deactivate-admin`/`dikafarm:reactivate-admin` (or a combined command). The starter `DatabaseSeeder` "Test User" must not run in production (seeder guarded by `app()->isLocal()`). Deactivation sets `users.deleted_at`; deactivated users cannot log in and existing sessions are rejected by the `active` middleware. At least one active administrator must remain (command refuses to deactivate the last). |
| Account page (Akun) | New minimal page (existing admin card/input patterns): name, email read-only or editable, change password, logout. Email change requires current password. |

## 3. Authorization boundaries

All administrators are equal (D-24): one boundary, **authenticated and active**. No roles, permissions, policies or gates in v1; authorization is the route-group middleware `['auth', 'active']` (custom `EnsureUserIsActive` checks `deleted_at` and logs out otherwise). Because every admin action is allowed for every admin, adding policies later is additive; model methods already record actors (`created_by`…) so roles can be layered without data migration. Public routes are unauthenticated and read-only: **no public POST/PUT/DELETE endpoint exists** (D-01), so public CSRF, spam protection and rate limits for writes are not needed.

Route access matrix:

| Group | Middleware | Methods |
|---|---|---|
| Public pages (`/`, `/katalog-bibit…`, `/pemesanan`, `/tentang-kami`, `/galeri`, `/kontak`, `/artikel…`) | `web` | GET only |
| Admin login | `web`, `guest`, `throttle:login` (POST) | GET/POST |
| Admin (`/admin/*`) | `web`, `auth`, `active`, `AuthenticateSession` | all admin verbs |
| Exports | admin group + `throttle:exports` (30/min) | GET |
| Component playground `/dev/components` | registered only when `app()->environment('local')` + controller 404 check (unchanged) | GET |

## 4. Production route protection (transition from the temporary gate)

| Today | Phase 10 |
|---|---|
| `if (app()->environment('local')) { Route::middleware(EnsureLocalEnvironment::class)->prefix('admin')… }` | Admin routes are registered **unconditionally** inside `Route::middleware(['auth','active'])->prefix('admin')->name('admin.')`; the login routes sit outside the `auth` group in a `guest` group. |
| `EnsureLocalEnvironment` | Kept only for the playground (rename optional); removed from admin routes. |
| Hard-coded account card (`adminAccountPlaceholder`) | Replaced by `auth.user` shared prop (id, name, email only). |
| Route cache concern | no environment-dependent route registration remains for admin, so `route:cache` is safe; the playground keeps its two-layer local guard. |

Verification: an automated test enumerates `Route::getRoutes()` and asserts every route whose name starts with `admin.` (except `admin.login` and its POST) carries `auth` and `active`, that no admin route accepts unauthenticated access (302 to login), that deactivated users are rejected, and that `/dev/components` is 404 outside `local`. Deployment checklist: `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` set, HTTPS enforced, secure cookies, `storage:link` created, `.env` not web-accessible.

## 5. CSRF and request hardening

- Laravel `web` middleware group CSRF protection stays on for all non-GET requests; Inertia sends the `X-XSRF-TOKEN`; an expired token (419) is handled by an Inertia error page/redirect back with "Sesi berakhir, muat ulang halaman" (existing Callout pattern).
- Mutations use POST/PUT/PATCH/DELETE only; state-changing GET routes are forbidden (exports are read-only GETs).
- Security headers middleware on every response: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (admin) / `SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal; `Strict-Transport-Security` set by the web server/proxy. A Content-Security-Policy is a Phase 10 stretch item, not required (inline Vite dev scripts and Bunny fonts need allow-listing).
- Mass assignment: models use explicit `#[Fillable]`; monetary and status fields (`total_amount`, `items_total`, `order_status`, actor columns) are never fillable from requests.
- Trusted proxies configured for the production host so secure-cookie and URL generation are correct.

## 6. Request validation

Form Requests per mutation (see Architecture §6). Global rules: money inputs are digits-only integers within `1 … 9_999_999_999_999`; quantities positive integers ≤ 100 000 000; dates `Y-m-d`; `paid_on`/`refunded_on` not later than Jakarta today; strings trimmed with length caps from `DATABASE_DESIGN.md`; enums validated with `Rule::enum`; phone numbers normalized then validated; URLs `https` only; article body validated against a node/mark whitelist (§8); all totals and statuses recomputed on the server, client-submitted `total`, `payment_status`, `order_status` transitions outside allowed ones are ignored or rejected. Error responses use Laravel validation errors (Inertia `errors` bag) with Indonesian messages from `lang/id` (or a single `validation` override file).

## 7. File-upload security

| Concern | Rule |
|---|---|
| Types | JPEG, PNG, WebP only; SVG/GIF/HEIC rejected |
| Size | ≤ 5 MB per image (`max:5120`); also check `upload_max_filesize`/`post_max_size` ≥ 6 MB in production |
| Content validation | `File::image()->types(['jpg','jpeg','png','webp'])->max('5mb')` **plus** server-side `getimagesize()` check that the decoded type matches the allowed set and dimensions ≤ 8000 × 8000 px (decompression-bomb guard); the client-provided MIME/extension is never trusted |
| Names | stored with a generated hash filename (`Storage::putFile`), never the client name; original name is not stored |
| Location | relative path on the configured disk (`public` by default) under `products/`, `articles/`, `gallery/`; no execution possible because only validated images are stored and the disk directory is not served through PHP |
| Access | public images are intentionally public; no private uploads in v1 |
| Ownership | a path is referenced by one record (I14); deletion only after commit and only when unreferenced |
| Failure | files are stored inside the request, DB work in a transaction; on exception the newly stored files are deleted in `catch`/`report`; a scheduled `media:prune` command removes unreferenced files older than 24 h |
| EXIF | not stripped in v1 (no image processing); GPS metadata exposure is a noted risk, owner informed |

## 8. XSS and content safety

React escapes text by default. Article `body` is stored as a structured JSON document (not HTML) and rendered by a small React renderer; the server validator rejects any node or mark outside the whitelist (`paragraph`, `heading` level 2, `bulletList`, `orderedList`, `listItem`, `blockquote`, `image` with a stored path under `articles/`, text with marks `bold`, `italic`; link marks only `https` if later approved). No `dangerouslySetInnerHTML` of user content. Business-setting URLs are validated and rendered as `rel="noopener noreferrer"` links; social handles are restricted to `[A-Za-z0-9._]`.

## 9. Exports

CSV cells beginning with `=`, `+`, `-`, `@`, tab or CR are prefixed with `'` (formula-injection guard) **only for text cells**, numeric cells are written as raw integers; files stream with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`; they require the admin group and the export limiter; filenames are generated (`laporan-keuangan-<period>-<from>_<to>.csv|pdf`), never from user input.

## 10. Sensitive data

Buyer names/phones and financial records are visible only in the admin; no public prop includes them. `auth.user` exposes id, name, email only. Passwords hashed; `password`, `remember_token` hidden. Logs: do not log request bodies for finance/auth routes; validation errors do not echo passwords (`dontFlash`). `.env`, database dumps and uploaded files are excluded from version control (existing). Backups of the MySQL volume are a production-readiness item (§12). Buyer phone numbers are stored normalized; no other personal data (addresses are free text on the transaction only).

## 11. Audit requirements

Actor + instant metadata only where decided (D-26/A-11): `created_by`/`updated_by` (transactions, expenses, payments created_by), `cancelled_by/at/reason`, `voided_by/at/reason` (payments, refunds), `deleted_by/at/reason` (expenses), `corrected_by` + snapshot (corrections), `archived_by` (products), `updated_by` (settings). No generic activity log. Actor FKs are RESTRICT and users are only deactivated, so history survives account removal. Sensitive operations (login failures) are logged to the standard Laravel log without credentials.

## 12. Production-readiness requirements (outside code)

HTTPS and secure cookies; `APP_DEBUG=false`; real `APP_KEY`; first administrator created by command; owner enters business settings (address, hours, Instagram, **real WhatsApp numbers**, which stay inactive until valid and activated); products, photos and initial content entered by the owner; database backups and restore test; PHP upload limits; `storage:link`; queue/scheduler decision (only needed for `media:prune`; can be a cron); log rotation; domain/DNS; a documented deactivation procedure.
