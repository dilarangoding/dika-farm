<?php

namespace App\Http\Requests\Admin;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Support\ArticleDocument;
use App\Support\MediaStorage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * `body` is a JSON string of the editor document (it travels with the cover file as multipart).
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:160'],
            'category' => ['required', Rule::enum(ArticleCategory::class)],
            'summary' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string', 'max:2000000', 'json'],
            'cover' => ['nullable', ...MediaStorage::imageRules()],
            'remove_cover' => ['nullable', 'boolean'],
            'published_on' => ['nullable', 'date_format:Y-m-d'],
            'is_featured' => ['required', 'boolean'],
            'promoted_product_id' => ['nullable', 'integer', Rule::exists('products', 'id')],
            'status' => ['required', Rule::enum(ArticleStatus::class)],
        ];
    }

    /**
     * The validated and normalized document (throws a validation error for forbidden content).
     *
     * @return array<string, mixed>
     */
    public function document(): array
    {
        /** @var array<string, mixed> $decoded */
        $decoded = json_decode($this->string('body')->toString(), true) ?? [];

        return ArticleDocument::normalize($decoded);
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['title' => 'Judul', 'summary' => 'Ringkasan', 'body' => 'Isi artikel', 'cover' => 'Gambar sampul', 'published_on' => 'Tanggal terbit'];
    }
}
