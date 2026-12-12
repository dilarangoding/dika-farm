<?php

namespace App\Http\Requests\Admin;

use App\Enums\GalleryCategory;
use App\Support\MediaStorage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveGalleryPhotoRequest extends FormRequest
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
            'image' => [$this->isMethod('POST') ? 'required' : 'prohibited', ...MediaStorage::imageRules()],
            'caption' => ['required', 'string', 'max:160'],
            'category' => ['required', Rule::enum(GalleryCategory::class)],
            'is_visible' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['image' => 'Foto', 'caption' => 'Keterangan', 'category' => 'Kategori'];
    }
}
