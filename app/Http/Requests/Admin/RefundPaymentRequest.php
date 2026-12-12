<?php

namespace App\Http\Requests\Admin;

use App\Actions\Finance\TransactionLines;
use App\Http\Requests\Admin\Concerns\TransactionRules;
use Illuminate\Foundation\Http\FormRequest;

class RefundPaymentRequest extends FormRequest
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
            'amount' => ['required', 'integer', 'min:1', 'max:'.TransactionLines::MAX_AMOUNT],
            'refunded_on' => $this->businessDateRules(),
            'reason' => ['required', 'string', 'max:255'],
        ];
    }
}
