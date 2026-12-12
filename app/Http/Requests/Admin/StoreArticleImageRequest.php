<?php

namespace App\Http\Requests\Admin;

use App\Support\MediaStorage;
use Illuminate\Foundation\Http\FormRequest;

class StoreArticleImageRequest extends FormRequest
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
        return ['image' => ['required', ...MediaStorage::imageRules()]];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['image' => 'Gambar'];
    }
}
