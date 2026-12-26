<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateShippingSettingsRequest;
use App\Models\BusinessSettings;
use App\Support\Shipping\AreaDirectory;
use App\Support\Shipping\ShippingRates;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ShippingSettingsController extends Controller
{
    public function show(ShippingRates $rates): Response
    {
        $settings = BusinessSettings::current();
        $couriers = (array) config('dikafarm.shipping.couriers');

        return Inertia::render('admin/shipping', [
            'isConfigured' => $rates->isConfigured(),
            'isEnabled' => $settings->delivery_enabled,
            'origin' => $settings->origin_area_id === null
                ? null
                : ['value' => $settings->origin_area_id, 'label' => (string) $settings->origin_label],
            'couriers' => $settings->enabledCourierCodes(),
            'courierOptions' => array_map(
                fn (string $code, array $courier) => ['code' => $code, ...$courier],
                array_keys($couriers),
                array_values($couriers),
            ),
        ]);
    }

    public function update(UpdateShippingSettingsRequest $request, AreaDirectory $areas): RedirectResponse
    {
        $settings = BusinessSettings::current();

        $settings->forceFill([
            ...$request->originAttributes($settings, $areas),
            'delivery_enabled' => $request->boolean('delivery_enabled'),
            'courier_codes' => array_values($request->validated('courier_codes', [])),
            'updated_by' => $request->user('web')->id,
        ])->save();

        return back()->with('success', 'Pengaturan pengiriman disimpan.');
    }
}
