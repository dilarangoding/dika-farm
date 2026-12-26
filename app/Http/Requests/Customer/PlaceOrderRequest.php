<?php

namespace App\Http\Requests\Customer;

use Illuminate\Validation\Rule;

/** Nothing about money is read from the client: no price, shipping or total. */
class PlaceOrderRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'submission_token' => ['required', 'string', 'uuid'],
            // Delivery opens with shipping rates.
            'receiving_method' => ['required', Rule::in(['pickup'])],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'receiving_method.in' => 'Pengiriman belum tersedia. Pilih ambil di kebun.',
            'uuid' => 'Muat ulang halaman lalu coba lagi.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['receiving_method' => 'Metode penerimaan', 'note' => 'Catatan', 'submission_token' => 'Data pesanan'];
    }
}
