<?php

namespace App\Http\Requests\Customer;

class UpdateCartRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'max:100'],
            'items.*.slug' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000000'],
        ];
    }

    /**
     * @return array<string, int> quantity by product slug
     */
    public function quantities(): array
    {
        /** @var list<array{slug: string, quantity: int|string}> $items */
        $items = $this->validated('items');

        return array_map(intval(...), array_column($items, 'quantity', 'slug'));
    }
}
