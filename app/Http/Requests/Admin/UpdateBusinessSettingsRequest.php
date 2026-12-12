<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBusinessSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        foreach (['instagram_handle', 'tiktok_handle'] as $field) {
            if (is_string($this->input($field))) {
                $this->merge([$field => ltrim(trim($this->input($field)), '@')]);
            }
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'tagline' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
            'location_name' => ['nullable', 'string', 'max:120'],
            'address' => ['nullable', 'string', 'max:255'],
            'hours_text' => ['nullable', 'string', 'max:120'],
            'directions_url' => ['nullable', 'string', 'max:500', 'url:https'],
            'instagram_handle' => ['nullable', 'string', 'max:60', 'regex:/^[A-Za-z0-9._]+$/'],
            'tiktok_handle' => ['nullable', 'string', 'max:60', 'regex:/^[A-Za-z0-9._]+$/'],
            'copyright' => ['nullable', 'string', 'max:160'],
            'opening_message_template' => ['nullable', 'string', 'max:500'],
            'order_message_template' => ['nullable', 'string', 'max:1000'],
            'order_min_quantity' => ['required', 'integer', 'min:1', 'max:100000000'],
            'order_max_quantity' => ['nullable', 'integer', 'gte:order_min_quantity', 'max:100000000'],
            'order_quantity_step' => ['required', 'integer', 'min:1', 'max:100000000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'directions_url' => 'Tautan petunjuk arah',
            'instagram_handle' => 'Instagram',
            'tiktok_handle' => 'TikTok',
            'order_min_quantity' => 'Jumlah minimum',
            'order_max_quantity' => 'Jumlah maksimum',
            'order_quantity_step' => 'Kelipatan jumlah',
        ];
    }
}
