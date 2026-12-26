<?php

namespace App\Http\Requests\Customer;

use App\Support\Shipping\AreaDirectory;
use Illuminate\Validation\ValidationException;

class UpdateAddressRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'address' => ['nullable', 'string', 'max:500'],
            'area_id' => ['nullable', 'string', 'max:50'],
        ];
    }

    /**
     * The district, city, province and postal code come from the server's own search
     * result, never from the client.
     *
     * @return array<string, string|null>
     *
     * @throws ValidationException
     */
    public function addressAttributes(AreaDirectory $areas): array
    {
        $attributes = ['address' => $this->validated('address')];
        $areaId = $this->validated('area_id');

        // Not sent, or unchanged: the stored area stays.
        if (! $this->has('area_id') || ($areaId !== null && $areaId === $this->customer()->area_id)) {
            return $attributes;
        }

        if ($areaId === null) {
            return [...$attributes, 'area_id' => null, 'province' => null, 'city' => null, 'district' => null, 'postal_code' => null];
        }

        $area = $areas->find($areaId) ?? throw ValidationException::withMessages([
            'area_id' => 'Cari lagi kecamatannya, lalu pilih dari daftar.',
        ]);

        return [
            ...$attributes,
            'area_id' => $area->id,
            'province' => $area->province,
            'city' => $area->city,
            'district' => $area->district,
            'postal_code' => $area->postalCode,
        ];
    }
}
