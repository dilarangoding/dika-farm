<?php

namespace App\Http\Requests\Admin;

use App\Models\BusinessSettings;
use App\Support\Shipping\AreaDirectory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Validator;

class UpdateShippingSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'delivery_enabled' => ['required', 'boolean'],
            'origin_area_id' => ['nullable', 'string', 'max:50'],
            'courier_codes' => ['present', 'array'],
            'courier_codes.*' => ['string', 'distinct', Rule::in(array_keys((array) config('dikafarm.shipping.couriers')))],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($this->boolean('delivery_enabled') && ($this->input('origin_area_id') === null || $this->input('courier_codes', []) === [])) {
                $validator->errors()->add('delivery_enabled', 'Isi alamat asal dan pilih minimal satu kurir dulu.');
            }
        }];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['origin_area_id' => 'Alamat asal', 'courier_codes' => 'Kurir'];
    }

    /**
     * Label and postal code come from the server's own search result.
     *
     * @return array<string, string|null>
     *
     * @throws ValidationException
     */
    public function originAttributes(BusinessSettings $settings, AreaDirectory $areas): array
    {
        $areaId = $this->validated('origin_area_id');

        if ($areaId === null) {
            return ['origin_area_id' => null, 'origin_label' => null, 'origin_postal_code' => null];
        }

        if ($areaId === $settings->origin_area_id) {
            return [];
        }

        $area = $areas->find($areaId) ?? throw ValidationException::withMessages([
            'origin_area_id' => 'Cari lagi kecamatannya, lalu pilih dari daftar.',
        ]);

        return ['origin_area_id' => $area->id, 'origin_label' => $area->label(), 'origin_postal_code' => $area->postalCode];
    }
}
