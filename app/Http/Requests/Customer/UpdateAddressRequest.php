<?php

namespace App\Http\Requests\Customer;

class UpdateAddressRequest extends CustomerRequest
{
    /**
     * Text only for now; the delivery area is filled in with the shipping work.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return ['address' => ['nullable', 'string', 'max:500']];
    }
}
