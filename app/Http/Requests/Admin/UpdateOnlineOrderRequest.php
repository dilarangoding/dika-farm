<?php

namespace App\Http\Requests\Admin;

use App\Enums\OrderStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOnlineOrderRequest extends FormRequest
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
            // Which of these the order may take next is decided by `OrderStatus`.
            'status' => ['required', Rule::enum(OrderStatus::class)->only([
                OrderStatus::Disiapkan, OrderStatus::SiapDiambil, OrderStatus::Dikirim, OrderStatus::Selesai,
            ])],
            'tracking_number' => ['nullable', 'required_if:status,'.OrderStatus::Dikirim->value, 'string', 'max:60'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'tracking_number.required_if' => 'Nomor resi wajib diisi.',
            'tracking_number.max' => 'Nomor resi paling banyak :max karakter.',
        ];
    }
}
