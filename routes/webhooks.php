<?php

use App\Http\Controllers\MidtransWebhookController;
use Illuminate\Support\Facades\Route;

// Outside the `web` group: no session, no CSRF token, no login. Each caller proves itself.
Route::post('/webhooks/midtrans', MidtransWebhookController::class)
    ->middleware('throttle:webhooks')
    ->name('webhooks.midtrans');
