<?php

namespace App\Http\Controllers;

use App\Models\BusinessSettings;
use App\Support\Shipping\AreaDirectory;
use App\Support\Shipping\ShippingArea;
use App\Support\Shipping\ShippingException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** District search for the admin's origin and a buyer's address. The provider key stays on the server. */
class ShippingAreaController extends Controller
{
    public function __invoke(Request $request, AreaDirectory $areas): JsonResponse
    {
        $query = $request->validate(['q' => ['required', 'string', 'min:3', 'max:60']])['q'];

        // Buyers have nothing to search for while delivery is off.
        abort_if($request->routeIs('customer.*') && ! BusinessSettings::current()->deliveryReady(), 404);

        try {
            $found = $areas->search($query);
        } catch (ShippingException) {
            return response()->json(['areas' => [], 'message' => 'Pencarian alamat sedang tidak bisa dipakai. Coba lagi nanti.']);
        }

        return response()->json([
            'areas' => array_map(fn (ShippingArea $area) => ['value' => $area->id, 'label' => $area->label()], $found),
            'message' => null,
        ]);
    }
}
