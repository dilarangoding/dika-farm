<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AdjustStockRequest extends FormRequest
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
            'submission_token' => ['required', 'uuid'],
            'direction' => ['required', Rule::in(['add', 'subtract'])],
            'quantity' => ['required', 'integer', 'min:1', 'max:1000000'],
            'note' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'quantity' => 'Jumlah',
            'note' => 'Catatan',
        ];
    }

    public function delta(): int
    {
        return $this->integer('quantity') * ($this->validated('direction') === 'add' ? 1 : -1);
    }
}
