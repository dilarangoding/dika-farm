<?php

namespace App\Actions\Finance;

use App\Actions\Stock\ApplyStock;
use App\Actions\Stock\SyncTransactionStock;
use App\Enums\OrderStatus;
use App\Models\Payment;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SaveTransaction
{
    private const UNPROTECTED = ['buyer_name', 'buyer_phone', 'receiving_method', 'delivery_address', 'scheduled_date', 'order_status', 'note'];

    public function __construct(
        private readonly RecordPayment $recordPayment,
        private readonly ApplyStock $applyStock,
        private readonly SyncTransactionStock $syncStock,
    ) {}

    public function updateOrderStatus(Transaction $transaction, OrderStatus $status, User $actor): Transaction
    {
        return DB::transaction(function () use ($transaction, $status, $actor): Transaction {
            $locked = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->isCancelled()) {
                throw ValidationException::withMessages(['order_status' => 'Status pesanan transaksi yang dibatalkan tidak dapat diubah.']);
            }

            if ($locked->isOnline()) {
                throw ValidationException::withMessages(['order_status' => 'Status pesanan online tidak diubah dari sini.']);
            }

            $locked->order_status = $status;
            $locked->updated_by = $actor->id;
            $locked->save();

            return $locked;
        });
    }

    /**
     * @param  array<string, mixed>  $data  validated sale payload (see StoreTransactionRequest)
     *
     * @throws ValidationException
     */
    public function create(array $data, User $actor): Transaction
    {
        $token = $data['submission_token'] ?? null;

        if ($token !== null && ($existing = Transaction::query()->where('submission_token', $token)->first()) !== null) {
            return $existing;
        }

        try {
            return DB::transaction(function () use ($data, $actor, $token): Transaction {
                $this->applyStock->lock(array_map(intval(...), array_column($data['items'], 'product_id')));

                $lines = TransactionLines::build($data['items']);
                $deliveryCharge = (int) ($data['delivery_charge'] ?? 0);
                $total = TransactionLines::assertTotalWithinLimit($lines['items_total'], $deliveryCharge);

                $transaction = new Transaction;
                $transaction->fill(collect($data)->only(['transaction_date', 'buyer_name', 'buyer_phone', 'receiving_method', 'delivery_address', 'scheduled_date', 'note'])->all());
                $transaction->order_status = OrderStatus::from($data['order_status'] ?? OrderStatus::Disiapkan->value);
                $transaction->forceFill([
                    'items_total' => $lines['items_total'],
                    'delivery_charge' => $deliveryCharge,
                    'total_amount' => $total,
                    'submission_token' => $token,
                    'stock_applied' => true,
                    'created_by' => $actor->id,
                ])->save();

                foreach ($lines['rows'] as $row) {
                    TransactionItem::query()->create(['transaction_id' => $transaction->id, ...$row]);
                }

                $this->syncStock->execute($transaction, $actor);

                $amount = match ($data['payment_status'] ?? 'belum') {
                    'lunas' => $total,
                    'dp' => (int) ($data['deposit_amount'] ?? 0),
                    default => 0,
                };

                if (($data['payment_status'] ?? 'belum') === 'dp' && ($amount < 1 || $amount >= $total)) {
                    throw ValidationException::withMessages(['deposit_amount' => 'Uang muka harus lebih dari nol dan kurang dari total.']);
                }

                if ($amount > 0) {
                    $this->recordPayment->execute($transaction, $amount, $data['paid_on'] ?? $data['transaction_date'], null, null, $actor);
                }

                return $transaction;
            });
        } catch (UniqueConstraintViolationException $e) {
            if ($token !== null && ($existing = Transaction::query()->where('submission_token', $token)->first()) !== null) {
                return $existing;
            }

            throw $e;
        }
    }

    /**
     * Ordinary edit. With active payments only the unprotected fields may change.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function update(Transaction $transaction, array $data, User $actor): Transaction
    {
        return DB::transaction(function () use ($transaction, $data, $actor): Transaction {
            /** @var Transaction $locked */
            $locked = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->isCancelled()) {
                throw ValidationException::withMessages(['buyer_name' => 'Transaksi yang dibatalkan tidak dapat diubah.']);
            }

            if ($locked->isOnline()) {
                throw ValidationException::withMessages(['buyer_name' => 'Pesanan online tidak dapat diubah.']);
            }

            $protected = Payment::query()->where('transaction_id', $locked->id)->whereNull('voided_at')->lockForUpdate()->exists();

            if ($protected && array_intersect(array_keys($data), ['items', 'delivery_charge', 'transaction_date']) !== []) {
                throw ValidationException::withMessages(['items' => 'Transaksi sudah memiliki pembayaran. Gunakan koreksi untuk mengubah item, ongkos kirim, atau tanggal.']);
            }

            $locked->fill(collect($data)->only($protected ? self::UNPROTECTED : [...self::UNPROTECTED, 'transaction_date'])->except('order_status')->all());

            if (isset($data['order_status'])) {
                $locked->order_status = OrderStatus::from($data['order_status']);
            }

            if (! $protected) {
                $this->applyStock->lock(array_map(intval(...), [
                    ...TransactionItem::query()->where('transaction_id', $locked->id)->pluck('product_id')->all(),
                    ...array_column($data['items'], 'product_id'),
                ]));

                $lines = TransactionLines::build($data['items']);
                $deliveryCharge = (int) ($data['delivery_charge'] ?? 0);
                $total = TransactionLines::assertTotalWithinLimit($lines['items_total'], $deliveryCharge);

                TransactionItem::query()->where('transaction_id', $locked->id)->delete();
                foreach ($lines['rows'] as $row) {
                    TransactionItem::query()->create(['transaction_id' => $locked->id, ...$row]);
                }

                $locked->forceFill(['items_total' => $lines['items_total'], 'delivery_charge' => $deliveryCharge, 'total_amount' => $total]);
            }

            $locked->updated_by = $actor->id;
            $locked->save();

            if (! $protected) {
                $this->syncStock->execute($locked, $actor);
            }

            return $locked;
        });
    }
}
