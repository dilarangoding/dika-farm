<?php

namespace App\Actions\Finance;

use App\Actions\Stock\ApplyStock;
use App\Actions\Stock\SyncTransactionStock;
use App\Models\Transaction;
use App\Models\TransactionCorrection;
use App\Models\TransactionItem;
use App\Models\User;
use App\Support\Rupiah;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CorrectTransaction
{
    public function __construct(
        private readonly ApplyStock $applyStock,
        private readonly SyncTransactionStock $syncStock,
    ) {}

    /**
     * @param  array{transaction_date: string, delivery_charge: int|string, items: list<array{product_id: int|string, quantity: int|string, unit_price: int|string}>}  $data
     *
     * @throws ValidationException
     */
    public function execute(Transaction $transaction, array $data, string $reason, User $actor): Transaction
    {
        return DB::transaction(function () use ($transaction, $data, $reason, $actor): Transaction {
            /** @var Transaction $locked */
            $locked = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->isCancelled()) {
                throw ValidationException::withMessages(['reason' => 'Transaksi yang dibatalkan tidak dapat dikoreksi.']);
            }

            if ($locked->isOnline()) {
                throw ValidationException::withMessages(['reason' => 'Pesanan online tidak dapat dikoreksi.']);
            }

            $existing = TransactionItem::query()->where('transaction_id', $locked->id)->orderBy('position')->get();
            $this->applyStock->lock(array_map(intval(...), [...$existing->pluck('product_id')->all(), ...array_column($data['items'], 'product_id')]));

            $snapshots = $existing->mapWithKeys(fn (TransactionItem $item) => [$item->product_id => ['name' => $item->product_name, 'unit' => $item->unit]])->all();

            $lines = TransactionLines::build($data['items'], $snapshots);
            $deliveryCharge = (int) $data['delivery_charge'];
            $total = TransactionLines::assertTotalWithinLimit($lines['items_total'], $deliveryCharge);

            $effectivePaid = $locked->lockedEffectivePaid();

            if ($total < $effectivePaid) {
                throw ValidationException::withMessages([
                    'items' => 'Total baru tidak boleh lebih kecil dari pembayaran efektif ('.Rupiah::format($effectivePaid).').',
                ]);
            }

            TransactionCorrection::query()->create([
                'transaction_id' => $locked->id,
                'reason' => $reason,
                'before_snapshot' => [
                    'transaction_date' => $locked->transaction_date,
                    'delivery_charge' => $locked->delivery_charge,
                    'items' => $existing->map(fn (TransactionItem $item) => [
                        'product_id' => $item->product_id,
                        'product_name' => $item->product_name,
                        'unit' => $item->unit,
                        'quantity' => $item->quantity,
                        'unit_price' => $item->unit_price,
                    ])->all(),
                ],
                'before_total' => $locked->total_amount,
                'after_total' => $total,
                'corrected_by' => $actor->id,
                'created_at' => now(),
            ]);

            TransactionItem::query()->where('transaction_id', $locked->id)->delete();
            foreach ($lines['rows'] as $row) {
                TransactionItem::query()->create(['transaction_id' => $locked->id, ...$row]);
            }

            $locked->forceFill([
                'transaction_date' => $data['transaction_date'],
                'items_total' => $lines['items_total'],
                'delivery_charge' => $deliveryCharge,
                'total_amount' => $total,
                'updated_by' => $actor->id,
            ])->save();

            $this->syncStock->execute($locked, $actor);

            return $locked;
        });
    }
}
