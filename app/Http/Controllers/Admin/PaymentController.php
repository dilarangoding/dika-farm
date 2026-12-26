<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Finance\RecordPayment;
use App\Actions\Finance\RefundPayment;
use App\Actions\Finance\VoidPayment;
use App\Actions\Finance\VoidRefund;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReasonRequest;
use App\Http\Requests\Admin\RefundPaymentRequest;
use App\Http\Requests\Admin\StorePaymentRequest;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;

class PaymentController extends Controller
{
    public function store(StorePaymentRequest $request, Transaction $transaction, RecordPayment $record): RedirectResponse
    {
        $record->execute(
            $transaction,
            (int) $request->integer('amount'),
            $request->string('paid_on')->toString(),
            $request->input('note'),
            $request->string('submission_token')->toString(),
            $request->user('web'),
        );

        return back()->with('success', 'Pembayaran dicatat.');
    }

    public function void(ReasonRequest $request, Payment $payment, VoidPayment $void): RedirectResponse
    {
        $void->execute($payment, $request->string('reason')->toString(), $request->user('web'));

        return back()->with('success', 'Catatan pembayaran dibatalkan.');
    }

    public function refund(RefundPaymentRequest $request, Payment $payment, RefundPayment $refund): RedirectResponse
    {
        $refund->execute(
            $payment,
            (int) $request->integer('amount'),
            $request->string('refunded_on')->toString(),
            $request->string('reason')->toString(),
            $request->user('web'),
        );

        return back()->with('success', 'Pengembalian dana dicatat.');
    }

    public function voidRefund(ReasonRequest $request, PaymentRefund $refund, VoidRefund $void): RedirectResponse
    {
        $void->execute($refund, $request->string('reason')->toString(), $request->user('web'));

        return back()->with('success', 'Catatan pengembalian dibatalkan.');
    }
}
