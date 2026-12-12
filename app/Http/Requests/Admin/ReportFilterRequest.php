<?php

namespace App\Http\Requests\Admin;

use App\Enums\PaymentStatus;
use App\Reports\ReportQuery;
use App\Reports\ReportRange;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Query parameters shared by the report page and its exports.
 */
class ReportFilterRequest extends FormRequest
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
            'period' => ['nullable', Rule::in(ReportRange::PERIODS)],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'month' => ['nullable', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
            'year' => ['nullable', 'regex:/^\d{4}$/'],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
            'product' => ['nullable', 'integer', Rule::exists('products', 'id')],
            'payment' => ['nullable', Rule::enum(PaymentStatus::class)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['to.after_or_equal' => 'Tanggal akhir tidak boleh sebelum tanggal awal.'];
    }

    public function reportQuery(): ReportQuery
    {
        return new ReportQuery(
            ReportRange::fromInput($this->validated()),
            $this->filled('product') ? $this->integer('product') : null,
            $this->filled('payment') ? PaymentStatus::from($this->string('payment')->toString()) : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function filters(): array
    {
        $range = ReportRange::fromInput($this->validated());

        return [
            'period' => $range->period,
            'date' => $this->input('date', $range->from),
            'month' => substr($range->from, 0, 7),
            'year' => substr($range->from, 0, 4),
            'from' => $range->from,
            'to' => $range->to,
            'product' => $this->filled('product') ? $this->integer('product') : null,
            'payment' => $this->input('payment'),
        ];
    }
}
