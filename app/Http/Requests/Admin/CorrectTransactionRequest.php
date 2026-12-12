<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\TransactionRules;
use Illuminate\Foundation\Http\FormRequest;

class CorrectTransactionRequest extends FormRequest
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
            'transaction_date' => $this->businessDateRules(),
            ...$this->chargeRules(),
            ...$this->itemRules(),
        ];
    }

    /**
     * @return array{reason: string, transaction_date: string, delivery_charge: int, items: list<array{product_id: int|string, quantity: int|string, unit_price: int|string}>}
     */
    public function payload(): array
    {
        $data = $this->validated();

        return [
            'reason' => $data['reason'],
            'transaction_date' => $data['transaction_date'],
            'delivery_charge' => (int) ($data['delivery_charge'] ?? 0),
            'items' => array_values($data['items']),
        ];
    }
}
