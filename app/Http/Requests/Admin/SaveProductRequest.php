<?php

namespace App\Http\Requests\Admin;

use App\Enums\Availability;
use App\Enums\ProductCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveProductRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', Rule::enum(ProductCategory::class)],
            'latin_name' => ['nullable', 'string', 'max:150'],
            'age_text' => ['nullable', 'string', 'max:80'],
            'height_text' => ['nullable', 'string', 'max:80'],
            'polybag_size' => ['nullable', 'string', 'max:60'],
            'short_description' => ['nullable', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:5000'],
            'benefit' => ['nullable', 'string', 'max:2000'],
            'traits' => ['nullable', 'string', 'max:2000'],
            'unit' => ['required', 'string', 'max:30'],
            'base_price' => ['required', 'integer', 'min:0', 'max:9999999999999'],
            'availability' => ['required', Rule::enum(Availability::class)],
            'is_listed' => ['required', 'boolean'],
            'is_featured' => ['required', 'boolean'],
            'show_bulk_whatsapp' => ['required', 'boolean'],
            'care_article_id' => ['nullable', 'integer', Rule::exists('articles', 'id')],
            'weight_grams' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'length_cm' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'width_cm' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'height_cm' => ['nullable', 'integer', 'min:1', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'Nama bibit',
            'category' => 'Kategori',
            'base_price' => 'Harga',
            'unit' => 'Satuan',
            'short_description' => 'Deskripsi singkat',
            'care_article_id' => 'Artikel panduan',
            'weight_grams' => 'Berat',
            'length_cm' => 'Panjang',
            'width_cm' => 'Lebar',
            'height_cm' => 'Tinggi',
        ];
    }
}
