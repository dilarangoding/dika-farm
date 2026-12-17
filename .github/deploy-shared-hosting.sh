#!/usr/bin/env bash
set -Eeuo pipefail

app_dir=/home/bixitest/bixitestudio.site
deploy_root=/home/bixitest/.dikafarm-deploy
php_bin=/usr/local/bin/php
release_dir=$(cd -- "$(dirname -- "$0")" && pwd)
lock_dir="$deploy_root/lock"

if [[ "$release_dir" != "$deploy_root/"* || ! -f "$release_dir/application.tar.gz" ]]; then
    echo 'Run this script from an uploaded deployment directory.' >&2
    exit 1
fi

mkdir "$lock_dir" || { echo 'Another deploy is running; inspect the deployment lock.' >&2; exit 1; }
trap 'rmdir "$lock_dir"' EXIT
trap 'echo "Deployment failed. If maintenance has started, it remains enabled; fix the error and rerun the workflow." >&2' ERR

if [[ ! -f "$app_dir/.env" ]]; then
    echo "Create $app_dir/.env with production settings, a stable APP_KEY, database credentials and INERTIA_SSR_ENABLED=false, then rerun." >&2
    exit 1
fi

mkdir -p "$release_dir/application"
tar -xzf "$release_dir/application.tar.gz" -C "$release_dir/application"
staging_dir="$release_dir/application"

mkdir -p "$app_dir"/storage/{app/{private,public},framework/{cache/data,sessions,views},logs}
mkdir -p "$app_dir/bootstrap/cache" "$app_dir/public"
chmod 600 "$app_dir/.env"
ln -s "$app_dir/.env" "$staging_dir/.env"
ln -s "$app_dir/storage" "$staging_dir/storage"

cd "$staging_dir"
"$php_bin" <<'PHP'
<?php
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (! $app->environment("production") || config("app.debug") || config("inertia.ssr.enabled") || config("app.maintenance.driver") !== "file") {
    fwrite(STDERR, "Use APP_ENV=production, APP_DEBUG=false, INERTIA_SSR_ENABLED=false and APP_MAINTENANCE_DRIVER=file.\n");
    exit(1);
}
try {
    $app->make("encrypter");
} catch (Throwable $exception) {
    fwrite(STDERR, "Production APP_KEY is missing or invalid. Check the saved server APP_KEY.\n");
    exit(1);
}
try {
    $app->make("db")->connection()->getPdo();
} catch (Throwable $exception) {
    $driverCode = $exception instanceof PDOException ? (int) ($exception->errorInfo[1] ?? 0) : 0;
    fwrite(STDERR, "Production database connection failed (driver code: {$driverCode}). Check DB_HOST, DB_DATABASE, DB_USERNAME, DB_PASSWORD and cPanel database privileges.\n");
    exit(1);
}
fwrite(STDOUT, "Production APP_KEY and database connection are valid.\n");
PHP

if [[ -e "$app_dir/public/storage" && ! -L "$app_dir/public/storage" ]]; then
    echo 'public/storage is a real directory. Preserve its uploads before replacing it with a symlink.' >&2
    exit 1
fi

"$php_bin" artisan down --render=errors::503 --retry=60 --no-interaction

for directory in app config resources routes vendor; do
    mkdir -p "$app_dir/$directory"
    rsync -a --delete "$staging_dir/$directory/" "$app_dir/$directory/"
done

rsync -a --delete --exclude=/cache/ "$staging_dir/bootstrap/" "$app_dir/bootstrap/"
mkdir -p "$app_dir/database"
rsync -a --delete --exclude='*.sqlite*' "$staging_dir/database/" "$app_dir/database/"
rsync -a --delete --exclude=/storage --exclude=/.well-known/ \
    --exclude=/.user.ini --exclude=/php.ini \
    "$staging_dir/public/" "$app_dir/public/"
rsync -a "$staging_dir/artisan" "$staging_dir/composer.json" \
    "$staging_dir/composer.lock" "$staging_dir/.env.example" "$app_dir/"

cd "$app_dir"
rm -f bootstrap/cache/*.php
"$php_bin" artisan package:discover --no-interaction
"$php_bin" artisan migrate --force --no-interaction
"$php_bin" artisan storage:link --force --no-interaction
"$php_bin" artisan optimize --no-interaction
"$php_bin" artisan queue:restart --no-interaction
"$php_bin" artisan up --no-interaction

rm -rf -- "$staging_dir"
rm -f -- "$release_dir/application.tar.gz"
echo 'Deployment complete. No seeders were run; .env and uploaded media were preserved.'
