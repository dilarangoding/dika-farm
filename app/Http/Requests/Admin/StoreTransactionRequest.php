<?php

namespace App\Http\Requests\Admin;

use App\Actions\Finance\TransactionLines;
use App\Http\Requests\Admin\Concerns\TransactionRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransactionRequest extends FormRequest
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
            'submission_token' => ['required', 'uuid'],
            'transaction_date' => $this->businessDateRules(),
            ...$this->buyerRules(),
            ...$this->chargeRules(),
            ...$this->itemRules(),
            'payment_status' => ['required', Rule::in(['belum', 'dp', 'lunas'])],
            'deposit_amount' => ['nullable', 'required_if:payment_status,dp', 'integer', 'min:1', 'max:'.TransactionLines::MAX_AMOUNT],
            'paid_on' => $this->businessDateRules(required: false),
        ];
    }
}
