<?php

namespace App\Http\Requests\Admin;

use App\Actions\Finance\TransactionLines;
use App\Enums\ExpenseCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveExpenseRequest extends FormRequest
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
            'expense_date' => ['required', 'date_format:Y-m-d'],
            'category' => ['required', Rule::enum(ExpenseCategory::class)],
            'amount' => ['required', 'integer', 'min:1', 'max:'.TransactionLines::MAX_AMOUNT],
            'description' => ['required', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['expense_date' => 'Tanggal', 'category' => 'Kategori', 'amount' => 'Nominal', 'description' => 'Keterangan'];
    }
}
