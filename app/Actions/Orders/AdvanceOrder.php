<?php

namespace App\Actions\Orders;

use App\Enums\OrderStatus;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * The next step an administrator takes on a paid online order. None of these moves changes
 * stock or money; paying and expiring belong to the system, cancelling to `CancelTransaction`.
 */
class AdvanceOrder
{
    /**
     * @param  string|null  $trackingNumber  stored only when the order is shipped
     *
     * @throws ValidationException
     */
    public function execute(Transaction $order, OrderStatus $next, ?string $trackingNumber, User $actor): void
    {
        DB::transaction(function () use ($order, $next, $trackingNumber, $actor): void {
            $locked = Transaction::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            if (! $locked->isOnline() || ! $locked->order_status->canBecome($next, $locked->receiving_method)) {
                throw ValidationException::withMessages(['status' => 'Status pesanan tidak bisa diubah ke tahap itu. Muat ulang halaman.']);
            }

            if ($next === OrderStatus::Dikirim) {
                if (blank($trackingNumber)) {
                    throw ValidationException::withMessages(['tracking_number' => 'Nomor resi wajib diisi.']);
                }

                $locked->tracking_number = $trackingNumber;
            }

            $locked->order_status = $next;
            $locked->updated_by = $actor->id;
            $locked->save();
        });
    }
}
