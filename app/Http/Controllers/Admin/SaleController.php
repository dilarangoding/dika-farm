<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Finance\SaveTransaction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTransactionRequest;
use App\Models\Product;
use App\Support\BusinessDate;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SaleController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('admin/sales-create', [
            'products' => Product::query()->active()->orderBy('name')->get()->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'unit' => $product->unit,
                'price' => $product->base_price,
                'availability' => $product->availability->value,
                'stock' => $product->stock,
            ])->all(),
            'today' => BusinessDate::today(),
        ]);
    }

    public function store(StoreTransactionRequest $request, SaveTransaction $save): RedirectResponse
    {
        $transaction = $save->create($request->payload(), $request->user('web'));

        return redirect()->route('admin.transactions.show', $transaction)->with('success', 'Penjualan dicatat.');
    }
}
