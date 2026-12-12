<?php

namespace App\Http\Requests\Admin;

use App\Actions\Finance\TransactionLines;
use App\Http\Requests\Admin\Concerns\TransactionRules;
use Illuminate\Foundation\Http\FormRequest;

class StorePaymentRequest extends FormRequest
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
            'amount' => ['required', 'integer', 'min:1', 'max:'.TransactionLines::MAX_AMOUNT],
            'paid_on' => $this->businessDateRules(),
            'note' => ['nullable', 'string', 'max:255'],
        ];
    }
}
