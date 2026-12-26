<?php

namespace App\Http\Requests\Customer;

use Illuminate\Validation\Rule;

class AddToCartRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'product_id' => ['bail', 'required', 'integer', Rule::exists('products', 'id')],
            'quantity' => ['bail', 'required', 'integer', 'min:1', 'max:1000000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'integer' => ':attribute harus berupa bilangan bulat.',
            'quantity.min' => 'Jumlah minimal :min.',
            'quantity.max' => 'Jumlah terlalu besar.',
            'product_id.exists' => 'Bibit tidak ditemukan.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['product_id' => 'Bibit', 'quantity' => 'Jumlah'];
    }
}
