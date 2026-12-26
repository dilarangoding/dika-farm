<?php

namespace App\Http\Controllers;

use App\Actions\Orders\CheckPayment;
use App\Models\Transaction;
use App\Support\Payments\PaymentGateway;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Payment notifications. A genuine one only says "look at this order": the status that
 * counts is the one asked from Midtrans.
 */
class MidtransWebhookController extends Controller
{
    public function __invoke(Request $request, PaymentGateway $gateway, CheckPayment $check): Response
    {
        abort_unless($gateway->isGenuine($request->all()), 403);

        $order = Transaction::query()
            ->where('order_code', (string) $request->input('order_id'))
            ->first();

        // Unknown orders include the dashboard's test notification.
        if ($order === null) {
            return response()->noContent(200);
        }

        // 503 makes Midtrans send it again.
        abort_unless($check->execute($order), 503);

        return response()->noContent(200);
    }
}
