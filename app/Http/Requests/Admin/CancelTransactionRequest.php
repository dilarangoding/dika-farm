<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\TransactionRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CancelTransactionRequest extends FormRequest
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
            'resolutions' => ['nullable', 'array', 'max:100'],
            'resolutions.*.payment_id' => ['required', 'integer'],
            'resolutions.*.action' => ['required', Rule::in(['void', 'refund'])],
            'resolutions.*.refunded_on' => ['nullable', 'required_if:resolutions.*.action,refund', ...$this->businessDateRules(required: false)],
            'resolutions.*.reason' => ['required', 'string', 'max:255'],
        ];
    }
}
