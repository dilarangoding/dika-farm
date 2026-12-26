<?php

namespace App\Providers;

use App\Support\Payments\MidtransGateway;
use App\Support\Payments\PaymentGateway;
use App\Support\Shipping\BiteshipShippingRates;
use App\Support\Shipping\ShippingRates;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(PaymentGateway::class, MidtransGateway::class);
        $this->app->bind(ShippingRates::class, BiteshipShippingRates::class);
    }

    public function boot(): void
    {
        $this->configureDefaults();

        RateLimiter::for('exports', fn (Request $request) => Limit::perMinute(
            (int) config('dikafarm.export.throttle_per_minute'),
        )->by((string) $request->user('web')?->id));

        RateLimiter::for('payment', fn (Request $request) => Limit::perMinute(10)->by('payment|'.$request->user('customer')?->getAuthIdentifier()));

        // Loose: the provider retries, and every notification is checked by signature.
        RateLimiter::for('webhooks', fn (Request $request) => Limit::perMinute(120)->by('webhooks|'.$request->ip()));

        // Area searches cost money per call. Admin and buyer ids are counted apart.
        RateLimiter::for('area-search', function (Request $request): array {
            $key = $request->route()?->getName().'|'.$request->user()?->getAuthIdentifier();

            $limits = [
                Limit::perMinute((int) config('dikafarm.shipping.searches_per_minute'))->by('minute|'.$key),
                Limit::perDay((int) config('dikafarm.shipping.searches_per_day'))->by('day|'.$key),
            ];

            if ($request->routeIs('customer.*')) {
                $limits[] = Limit::perDay((int) config('dikafarm.shipping.searches_per_day_per_ip'))->by('ip|'.$request->ip());
                $limits[] = Limit::perDay((int) config('dikafarm.shipping.searches_per_day_all_buyers'))->by('all-buyers');
            }

            return $limits;
        });

        // Profile and password changes say whether an email or number is taken, and check a password.
        RateLimiter::for('account', fn (Request $request) => Limit::perMinute(10)->by('account|'.$request->user('customer')?->getAuthIdentifier()));
    }

    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
