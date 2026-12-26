<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\TransactionRules;
use Illuminate\Foundation\Http\FormRequest;

class CancelOnlineOrderRequest extends FormRequest
{
    use TransactionRules;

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
            'reason' => ['required', 'string', 'max:255'],
            // Required only when money has to be returned; the controller knows that.
            'refunded_on' => $this->businessDateRules(required: false),
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'reason.required' => 'Alasan pembatalan wajib diisi.',
            'reason.max' => 'Alasan pembatalan paling banyak :max karakter.',
            'refunded_on.date_format' => 'Tanggal pengembalian tidak valid.',
        ];
    }
}
