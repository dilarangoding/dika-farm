# Phase 10 Implementation Checkpoint

Persistent checkpoint of the backend implementation and frontend integration (authorized from commit `2b86ec4`). **Implementation is complete. Automated verification passed on 2026-12-12:** 138 tests (922 assertions), Pint, PHPStan with a 512 MB memory limit, TypeScript, frontend formatting/lint and the production build. Browser and manual workflow checks remain pending. The owner has run local setup/migrations; this repair task only migrates the isolated test schema.

## 1. Status

| Batch | Scope                                                               | Status                                                    |
| ----- | ------------------------------------------------------------------- | --------------------------------------------------------- |
| B1    | Foundation, authentication, account, error pages, MySQL test schema | Implemented                                               |
| B2    | Settings, contacts, products, photos, public catalog                | Implemented                                               |
| B3    | Sales, payments, refunds, cancellation, corrections, expenses       | Implemented                                               |
| B4    | `ReportQuery`, Dashboard, reports, CSV and PDF export               | Implemented                                               |
| B5    | Articles (TipTap), gallery, testimonials, public content            | Implemented                                               |
| B6    | Integration review, docs, release readiness                         | Implemented; automated checks pass; manual checks pending |

Current batch: none (all implemented). Remaining: browser/manual verification (`COMPONENT_VERIFICATION.md` § Phase 10), production data entry (§8).

## 2. Approvals used

A-1 `barryvdh/laravel-dompdf` 3.1.2 (PDF export); A-2 TipTap v3 (`@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-image`); A-3 dedicated MySQL schema `dikafarm_testing` (connection `mysql_testing`; `phpunit.xml` forces it; `tests/TestCase.php` refuses to boot unless the default connection is `mysql_testing`, its database ends in `_testing` and differs from `DB_DATABASE`). No other dependency was added.

## 3. Technical decisions (beyond the design documents)

- Admin form props (`settings`, `product`) use the exact snake_case payload field names; list/display props are camelCase.
- `SaveProductRequest` serves create and update (one class instead of two).
- Users are soft-deleted (`SoftDeletes`) = deactivated; the auth provider therefore excludes them; the `active` middleware is kept as an explicit second layer.
- Login rate limiting is implemented in `LoginRequest` (5/min per email+IP, 20/h per IP), not as a route throttle, so lockout shows the validation message.
- Financial invariants: all mutations in `App\Actions\Finance\*` run in `DB::transaction` and lock `transactions` → `payments` → `payment_refunds` with `FOR UPDATE`; `lockedEffectivePaid()` re-reads under the lock. Duplicate submissions are idempotent through `submission_token` (unique index + pre-check).
- CHECK constraints (MySQL only) cover totals, positive amounts, all-or-none void/cancel/delete metadata. Columns used in CHECKs use plain `NO ACTION` foreign keys (MySQL forbids CHECK on columns with CASCADE/SET NULL actions).
- Article body-image upload answers JSON (`POST /admin/artikel/gambar`) because the editor uploads through Inertia `useHttp`; the article form posts the document as a JSON **string** (`body`) next to the multipart cover file. The server stores a normalized document (`ArticleDocument::normalize`), adds `src` URLs only on output.
- `Inertia::defer` is used for the Dashboard (`dashboard`) and report (`report`) aggregates.
- Report math lives only in `App\Reports\ReportQuery` (PHP evaluation of per-transaction as-of rules; SQL sums for flows). Dashboard, report page, CSV and PDF read it.
- Tests: `tests/Concurrency` uses `DatabaseTruncation` and a second connection to prove row locking; everything else uses `RefreshDatabase`. `withoutVite()` is applied globally.
- `tests/Feature/FixtureRemovalTest.php` is the fixture-removal gate (no page/layout/admin/public component imports a fixture module). It fails while any fixture import remains.

## 4. Migrations (apply in this order, `php artisan migrate`)

users `deleted_at`; `business_settings` (+ the single empty row); `contacts`; `articles`; `products`; `product_images`; cross FK `articles.promoted_product_id`; `transactions`; `transaction_items`; `payments`; `payment_refunds`; `transaction_corrections`; `expenses`; `gallery_photos`; `testimonials`. **Not applied** to the development database.

## 5. Known limitations

- Original design PNGs were never inspected; new screens (Detail Transaksi, Ubah Transaksi dialogs, Akun, error pages) compose existing components without a design reference.
- Article "Pratinjau" stays unavailable (no design); no view counter (not approved).
- Password recovery stays unavailable (reset through an administrator and Artisan).
- EXIF/GPS metadata is not stripped from uploads.
- Reports are computed live without caching; the as-of receivable is evaluated in PHP (fine for hundreds of transactions per year).
- Expense restore and user (de)activation are Artisan-only.
- TikTok has no icon in the brand set; it appears as text.
- Browser-only behavior (TipTap editor, Inertia `useHttp`, popovers, sheets) is unverified.

## 6. Setup and verification commands (run by the owner)

```bash
# 1. Create the isolated test schema in the existing MySQL container (non-destructive; fresh volumes do it automatically)
docker compose exec mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -e "CREATE DATABASE IF NOT EXISTS dikafarm_testing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; GRANT ALL PRIVILEGES ON dikafarm_testing.* TO \"$MYSQL_USER\"@\"%\"; FLUSH PRIVILEGES;"'
# (.env: DB_TEST_DATABASE=dikafarm_testing, DB_TEST_USERNAME/PASSWORD = the same credentials as DB_USERNAME/PASSWORD)

# 2. Install and migrate the development database (explicit authorization given only to prepare, not to run)
composer install && npm install
php artisan migrate
php artisan dikafarm:create-admin          # first administrator (prompts for password)
php artisan storage:link
php artisan wayfinder:generate

# 3. Automated verification
vendor/bin/pint --format agent
php artisan test --compact                 # Unit + Feature + Concurrency on dikafarm_testing
composer types:check                       # PHPStan with --memory-limit=512M
npm run types:check && npm run check && npm run build
```

Cron for `media:prune` and the scheduler: `* * * * * cd /path/to/app && php artisan schedule:run >> /dev/null 2>&1`.

## 7. Resume instructions

All work is committed locally on `main`. To continue: read this file, `docs/PROGRESS.md`, and run §6. Fix failures in the area they point to (never skip or delete tests). Nothing is pushed.

## 8. Production-readiness (outside code)

Real business settings and WhatsApp numbers entered in `/admin/pengaturan-kontak` (contacts stay inactive until valid and activated); first administrator; HTTPS + `SESSION_SECURE_COOKIE=true`, `APP_DEBUG=false`; database backups and a restore test; PHP `upload_max_filesize`/`post_max_size` ≥ 6 MB; `storage:link`; scheduler cron; owner acceptance of the report definitions with a real month; domain/DNS; log rotation.

## 9. Commits

See `git log` from `2b86ec4`; the final report lists the hashes.
