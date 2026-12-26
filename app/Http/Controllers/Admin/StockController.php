<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Stock\AdjustStock;
use App\Enums\StockReason;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdjustStockRequest;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StockController extends Controller
{
    private const HISTORY_LIMIT = 50;

    public function index(): Response
    {
        $products = Product::query()->active()
            ->with(['stockMovements' => fn ($query) => $query->limit(self::HISTORY_LIMIT)->with(['user', 'transaction'])])
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/stock', [
            'items' => $products->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'unit' => $product->unit,
                'stock' => $product->stock,
                'availability' => $product->shownAvailability()->value,
                'weightGrams' => $product->weight_grams,
                'movements' => $product->stockMovements->map(fn (StockMovement $movement) => $this->movement($movement))->all(),
            ])->all(),
            'historyLimit' => self::HISTORY_LIMIT,
        ]);
    }

    public function adjust(AdjustStockRequest $request, Product $product, AdjustStock $adjust): RedirectResponse
    {
        abort_if($product->archived_at !== null, 404);

        $adjust->execute($product, $request->delta(), $request->validated('note'), $request->validated('submission_token'), $request->user('web'));

        return back()->with('success', 'Stok '.$product->name.' disimpan.');
    }

    /**
     * @return array<string, mixed>
     */
    private function movement(StockMovement $movement): array
    {
        // For a release the note records why it happened and belongs in the label.
        $released = $movement->reason === StockReason::Release;

        return [
            'id' => $movement->id,
            'label' => match ($movement->reason) {
                StockReason::Adjustment => 'Penyesuaian',
                StockReason::Sale => $movement->transaction?->isOnline() ? 'Pesanan '.$movement->transaction->order_code : 'Penjualan manual',
                StockReason::Release => 'Dikembalikan ('.$movement->note.')',
            },
            'at' => $movement->created_at->toIso8601String(),
            'actor' => $movement->user->name ?? 'Sistem',
            'note' => $released ? null : $movement->note,
            'delta' => $movement->delta,
            'balance' => $movement->balance_after,
        ];
    }
}
