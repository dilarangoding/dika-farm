<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\TransactionRules;
use App\Models\Transaction;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTransactionRequest extends FormRequest
{
    use TransactionRules;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * Items, delivery charge and date are validated only when the transaction
     * has no active payments; otherwise they are rejected by the action.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Transaction $transaction */
        $transaction = $this->route('transaction');

        $rules = $this->buyerRules();

        if (! $transaction->hasActivePayments()) {
            $rules += [
                'transaction_date' => $this->businessDateRules(),
                ...$this->chargeRules(),
                ...$this->itemRules(),
            ];
        } else {
            $rules += [
                'items' => ['missing'],
                'delivery_charge' => ['missing'],
                'transaction_date' => ['missing'],
            ];
        }

        return $rules;
    }
}
