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
}
