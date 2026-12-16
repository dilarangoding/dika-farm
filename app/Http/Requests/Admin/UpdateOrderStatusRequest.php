<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderStatusRequest extends FormRequest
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
            'order_status' => ['required', Rule::in(['disiapkan', 'selesai'])],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return ['order_status' => 'Status pesanan'];
    }
}
