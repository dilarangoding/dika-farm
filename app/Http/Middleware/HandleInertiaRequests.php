<?php

namespace App\Http\Middleware;

use App\Models\BusinessSettings;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            // Each guard is named: the default guard follows the route's `auth:*` middleware.
            'auth' => [
                'user' => fn () => Auth::guard('web')->user()?->only(['id', 'name', 'email']),
                'customer' => fn () => Auth::guard('customer')->user()?->only(['id', 'name', 'email']),
            ],
            // Number of different products in the buyer's cart, for the header badge.
            'cartCount' => function (): int {
                /** @var Customer|null $customer */
                $customer = Auth::guard('customer')->user();

                return $customer?->cartItems()->count() ?? 0;
            },
            'site' => fn () => $request->is('admin', 'admin/*') || $request->is('dev/*')
                ? null
                : BusinessSettings::current()->toSharedSite(),
            'flash' => fn () => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ];
    }
}
