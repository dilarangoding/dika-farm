<?php

namespace App\Http\Requests\Customer;

use App\Models\Customer;

class UpdatePasswordRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'current_password' => ['required', 'string', 'current_password:customer'],
            'password' => ['required', 'string', 'confirmed', Customer::passwordRule()],
        ];
    }
}
