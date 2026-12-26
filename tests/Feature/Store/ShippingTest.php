<?php

use App\Models\BusinessSettings;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Shipping\ShippingRate;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['services.biteship.key' => 'biteship_test.fake']);
});

/** @return array<string, mixed> */
function areaRow(string $id, string $province, string $district = 'Cilongok'): array
{
    return [
        'id' => $id,
        'administrative_division_level_1_name' => $province,
        'administrative_division_level_2_name' => 'Banyumas',
        'administrative_division_level_3_name' => $district,
        'postal_code' => 53162,
    ];
}

/** @return array<string, mixed> */
function priceRow(string $courier, string $service, int $price): array
{
    return [
        'courier_code' => $courier,
        'courier_service_code' => $service,
        'courier_name' => strtoupper($courier),
        'courier_service_name' => 'Reguler',
        'duration' => '2 - 3 days',
        'price' => $price,
    ];
}

/** @param  list<array<string, mixed>>  $pricing */
function fakeRates(array $pricing = []): void
{
    Http::fake(['api.biteship.com/v1/rates/couriers' => Http::response([
        'success' => true,
        'pricing' => $pricing === [] ? [priceRow('sicepat', 'reg', 52000), priceRow('jne', 'reg', 48000)] : $pricing,
    ])]);
}

function deliveryOn(): BusinessSettings
{
    $settings = BusinessSettings::current();
    $settings->forceFill([
        'delivery_enabled' => true,
        'origin_area_id' => 'ORIGIN',
        'origin_label' => 'Cilongok, Banyumas, Jawa Tengah 53162',
        'origin_postal_code' => '53162',
        'courier_codes' => ['jne', 'sicepat'],
    ])->save();

    return $settings;
}

/** A logged-in buyer with a complete Java address and the given cart. */
function deliveryBuyer(Product $product, int $quantity = 10): Customer
{
    $customer = actingAsBuyer();
    $customer->forceFill([
        'address' => 'Jl. Melati 12', 'area_id' => 'DEST', 'province' => 'Jawa Tengah',
        'city' => 'Banyumas', 'district' => 'Purwokerto Timur', 'postal_code' => '53114',
    ])->save();
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => $quantity]);

    return $customer;
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function deliveryPayload(array $overrides = []): array
{
    return [
        'submission_token' => (string) Str::uuid(), 'receiving_method' => 'delivery', 'note' => null,
        'courier_code' => 'jne', 'courier_service_code' => 'reg', 'shipping_price' => 48000,
        ...$overrides,
    ];
}

/** Runs the partial reload the checkout page makes when delivery is picked. */
function assertRates(Closure $assert): void
{
    test()->get(route('checkout'))->assertInertia(fn (Assert $page) => $page
        ->missing('rates')
        ->reloadOnly('rates', $assert));
}

test('area search goes through the server and returns Java only', function () {
    deliveryOn();
    Http::fake(['api.biteship.com/v1/maps/areas*' => Http::response(['success' => true, 'areas' => [
        areaRow('JATENG', 'Jawa Tengah'),
        areaRow('JAKARTA', 'DKI Jakarta'),
        areaRow('BALI', 'Bali'),
        areaRow('SUMUT', 'Sumatera Utara'),
    ]])]);
    actingAsBuyer();

    $this->getJson(route('customer.areas', ['q' => 'cilongok']))->assertOk()->assertExactJson([
        'areas' => [
            ['value' => 'JATENG', 'label' => 'Cilongok, Banyumas, Jawa Tengah 53162'],
            ['value' => 'JAKARTA', 'label' => 'Cilongok, Banyumas, DKI Jakarta 53162'],
        ],
        'message' => null,
    ]);
    // The same words again, however they are typed, cost nothing.
    $this->getJson(route('customer.areas', ['q' => '  Cilongok ']))->assertOk();

    Http::assertSentCount(1);
    Http::assertSent(fn (Request $request) => $request->hasHeader('Authorization', 'biteship_test.fake')
        && $request['countries'] === 'ID' && $request['input'] === 'cilongok' && $request['type'] === 'single');
});

test('area search needs a login, three letters, and delivery switched on for buyers', function () {
    Http::fake(['api.biteship.com/v1/maps/areas*' => Http::response(['success' => true, 'areas' => [areaRow('A', 'Banten')]])]);

    $this->getJson(route('customer.areas', ['q' => 'serang']))->assertUnauthorized();

    actingAsBuyer();
    $this->getJson(route('customer.areas', ['q' => 'serang']))->assertNotFound();
    deliveryOn();
    $this->getJson(route('customer.areas', ['q' => 'se']))->assertJsonValidationErrors('q');
    Http::assertNothingSent();

    // The admin sets the origin before delivery can be switched on.
    BusinessSettings::current()->forceFill(['delivery_enabled' => false])->save();
    // The guard is named: the buyer requests above left `customer` as the default.
    $this->actingAs(User::factory()->create(), 'web');
    $this->getJson(route('admin.store.shipping.areas', ['q' => 'serang']))->assertOk()->assertJsonCount(1, 'areas');
});

test('a failing area search says so instead of breaking', function () {
    deliveryOn();
    Http::fake(['api.biteship.com/*' => Http::response(['success' => false, 'code' => 40200000], 402)]);
    actingAsBuyer();

    $this->getJson(route('customer.areas', ['q' => 'cilongok']))->assertOk()
        ->assertJsonPath('areas', [])
        ->assertJsonPath('message', 'Pencarian alamat sedang tidak bisa dipakai. Coba lagi nanti.');
});

test('area searches are limited per buyer', function () {
    deliveryOn();
    config(['dikafarm.shipping.searches_per_minute' => 2]);
    Http::fake(['api.biteship.com/*' => Http::response(['success' => true, 'areas' => []])]);
    actingAsBuyer();

    $this->getJson(route('customer.areas', ['q' => 'satu']))->assertOk();
    $this->getJson(route('customer.areas', ['q' => 'dua']))->assertOk();
    $this->getJson(route('customer.areas', ['q' => 'tiga']))->assertTooManyRequests();
});

test('a buyer saves only an area that a search returned, with the province from the server', function () {
    deliveryOn();
    Http::fake(['api.biteship.com/v1/maps/areas*' => Http::response(['success' => true, 'areas' => [
        areaRow('JATENG', 'Jawa Tengah', 'Purwokerto Timur'),
        areaRow('BALI', 'Bali'),
    ]])]);
    $customer = actingAsBuyer();
    $this->getJson(route('customer.areas', ['q' => 'timur']))->assertOk();

    // Made up, and outside Java even though the provider returned it.
    foreach (['KARANGAN', 'BALI'] as $areaId) {
        $this->put(route('customer.account.address'), ['address' => 'Jl. Melati 12', 'area_id' => $areaId, 'province' => 'Jawa Tengah'])
            ->assertSessionHasErrors('area_id');
    }
    expect($customer->fresh()->area_id)->toBeNull();

    $this->put(route('customer.account.address'), ['address' => 'Jl. Melati 12', 'area_id' => 'JATENG', 'province' => 'Bali'])
        ->assertSessionHasNoErrors();

    expect($customer->fresh()->only(['address', 'area_id', 'province', 'city', 'district', 'postal_code']))->toBe([
        'address' => 'Jl. Melati 12', 'area_id' => 'JATENG', 'province' => 'Jawa Tengah',
        'city' => 'Banyumas', 'district' => 'Purwokerto Timur', 'postal_code' => '53162',
    ]);

    // The stored area stays when the form sends it back after the search has been forgotten.
    cache()->flush();
    $this->put(route('customer.account.address'), ['address' => 'Jl. Mawar 3', 'area_id' => 'JATENG'])->assertSessionHasNoErrors();
    expect($customer->fresh()->district)->toBe('Purwokerto Timur');

    $this->put(route('customer.account.address'), ['address' => 'Jl. Mawar 3', 'area_id' => null])->assertSessionHasNoErrors();
    expect($customer->fresh()->only(['area_id', 'province']))->toBe(['area_id' => null, 'province' => null]);
});

test('the account page offers the area search only while delivery is on', function () {
    actingAsBuyer();

    $this->get(route('customer.account'))->assertInertia(fn (Assert $page) => $page->where('canSearchArea', false));
    deliveryOn();
    $this->get(route('customer.account'))->assertInertia(fn (Assert $page) => $page->where('canSearchArea', true));
    config(['services.biteship.key' => null]);
    $this->get(route('customer.account'))->assertInertia(fn (Assert $page) => $page->where('canSearchArea', false));
});

test('the admin sets the origin from a search and picks couriers before switching delivery on', function () {
    Http::fake(['api.biteship.com/v1/maps/areas*' => Http::response(['success' => true, 'areas' => [areaRow('ORIGIN', 'Jawa Tengah')]])]);
    $payload = ['delivery_enabled' => true, 'origin_area_id' => 'ORIGIN', 'courier_codes' => ['jne']];

    $this->put(route('admin.store.shipping.update'), $payload)->assertRedirect(route('admin.login'));
    $admin = actingAsAdmin();

    // Not searched yet, so unknown.
    $this->put(route('admin.store.shipping.update'), $payload)->assertSessionHasErrors('origin_area_id');
    $this->getJson(route('admin.store.shipping.areas', ['q' => 'cilongok']))->assertOk();

    $this->put(route('admin.store.shipping.update'), [...$payload, 'courier_codes' => []])->assertSessionHasErrors('delivery_enabled');
    $this->put(route('admin.store.shipping.update'), [...$payload, 'origin_area_id' => null])->assertSessionHasErrors('delivery_enabled');
    // Instant couriers cannot be switched on.
    $this->put(route('admin.store.shipping.update'), [...$payload, 'courier_codes' => ['gojek']])->assertSessionHasErrors('courier_codes.0');
    expect(BusinessSettings::current()->deliveryReady())->toBeFalse();

    $this->put(route('admin.store.shipping.update'), $payload)->assertSessionHasNoErrors();

    $settings = BusinessSettings::current();
    expect($settings->only(['delivery_enabled', 'origin_area_id', 'origin_label', 'origin_postal_code', 'courier_codes', 'updated_by']))->toBe([
        'delivery_enabled' => true, 'origin_area_id' => 'ORIGIN', 'origin_label' => 'Cilongok, Banyumas, Jawa Tengah 53162',
        'origin_postal_code' => '53162', 'courier_codes' => ['jne'], 'updated_by' => $admin->id,
    ]);

    $this->get(route('admin.store.shipping'))->assertInertia(fn (Assert $page) => $page
        ->component('admin/shipping')
        ->where('isEnabled', true)
        ->where('origin', ['value' => 'ORIGIN', 'label' => 'Cilongok, Banyumas, Jawa Tengah 53162'])
        ->where('couriers', ['jne']));
});

test('checkout prices delivery from the cart weight, and reuses the answer', function () {
    deliveryOn();
    fakeRates();
    $product = sellable(stock: 100, price: 5000);
    $product->forceFill(['weight_grams' => 200, 'length_cm' => 15])->save();
    deliveryBuyer($product, 10);

    $options = fn (Assert $reload) => $reload
        ->where('rates.message', null)
        ->has('rates.options', 2)
        ->where('rates.options.0', [
            'value' => 'jne:reg', 'courierCode' => 'jne', 'serviceCode' => 'reg', 'courier' => 'JNE',
            'service' => 'Reguler', 'estimate' => 'Estimasi 2–3 hari', 'price' => 48000,
        ]);

    assertRates($options);
    assertRates($options);

    Http::assertSentCount(1);
    Http::assertSent(fn (Request $request) => $request['origin_area_id'] === 'ORIGIN'
        && $request['destination_area_id'] === 'DEST'
        && $request['couriers'] === 'jne,sicepat'
        && $request['items'] === [['name' => $product->name, 'value' => 5000, 'quantity' => 10, 'weight' => 200, 'length' => 15]]);
});

test('a delivery order stores the server price, the courier and the address of that day', function () {
    deliveryOn();
    fakeRates();
    $product = sellable(stock: 100, price: 5000);
    $customer = deliveryBuyer($product, 10);

    $this->post(route('checkout.store'), deliveryPayload(['delivery_charge' => 1, 'delivery_address' => 'Bali']))
        ->assertSessionHasNoErrors();

    $order = Transaction::sole();
    expect($order->receiving_method->value)->toBe('delivery')
        ->and([$order->items_total, $order->delivery_charge, $order->total_amount])->toBe([50000, 48000, 98000])
        ->and($order->delivery_address)->toBe('Jl. Melati 12, Purwokerto Timur, Banyumas, Jawa Tengah 53114')
        ->and([$order->courier_code, $order->courier_service_code, $order->courier_label])->toBe(['jne', 'reg', 'JNE · Reguler'])
        ->and($order->shipping_weight_grams)->toBe(3000)
        ->and($order->destination_area_id)->toBe('DEST')
        ->and($product->fresh()->stock)->toBe(90)
        ->and($customer->cartItems()->count())->toBe(0);

    $this->get(route('customer.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page
        ->where('order.method', 'delivery')
        ->where('order.courier', ['name' => 'JNE · Reguler'])
        ->where('order.shippingCost', 48000));
});

test('a changed price or a vanished service sends the buyer back without an order', function (array $overrides, string $message) {
    deliveryOn();
    fakeRates();
    $product = sellable(stock: 100);
    $customer = deliveryBuyer($product);

    $this->post(route('checkout.store'), deliveryPayload($overrides))->assertSessionHasErrors(['shipping' => $message]);

    expect(Transaction::count())->toBe(0)->and($customer->cartItems()->count())->toBe(1)->and($product->fresh()->stock)->toBe(100);
})->with([
    'stale price' => [['shipping_price' => 40000], 'Ongkir berubah. Periksa lagi, lalu buat pesanan.'],
    'free shipping made up' => [['shipping_price' => 1], 'Ongkir berubah. Periksa lagi, lalu buat pesanan.'],
    'unknown service' => [['courier_service_code' => 'yes'], 'Layanan kurir itu tidak tersedia lagi. Pilih yang lain.'],
]);

test('delivery needs a courier choice', function () {
    deliveryOn();
    Http::fake();
    deliveryBuyer(sellable(stock: 100));

    $this->post(route('checkout.store'), deliveryPayload(['courier_code' => null, 'shipping_price' => null]))
        ->assertSessionHasErrors(['courier_code', 'shipping_price']);
    $this->post(route('checkout.store'), deliveryPayload(['shipping_price' => 0]))->assertSessionHasErrors('shipping_price');

    Http::assertNothingSent();
});

test('switched off delivery is not offered and is refused', function () {
    deliveryOn()->forceFill(['delivery_enabled' => false])->save();
    Http::fake();
    deliveryBuyer(sellable(stock: 100));

    $this->get(route('checkout'))->assertInertia(fn (Assert $page) => $page->where('delivery', ['isOn' => false, 'problem' => null]));
    $this->post(route('checkout.store'), deliveryPayload())
        ->assertSessionHasErrors(['receiving_method' => 'Pengiriman belum tersedia. Pilih ambil di kebun.']);

    expect(Transaction::count())->toBe(0);
    Http::assertNothingSent();
});

test('a product without a weight cannot be sent', function () {
    deliveryOn();
    Http::fake();
    $product = sellable(stock: 100);
    $product->forceFill(['weight_grams' => null])->save();
    deliveryBuyer($product);
    $problem = $product->name.' belum bisa dikirim. Pilih ambil di kebun.';

    $this->get(route('checkout'))->assertInertia(fn (Assert $page) => $page->where('delivery', ['isOn' => true, 'problem' => $problem]));
    $this->post(route('checkout.store'), deliveryPayload())->assertSessionHasErrors(['receiving_method' => $problem]);

    expect(Transaction::count())->toBe(0);
    Http::assertNothingSent();
});

test('delivery needs a full address inside Java', function (array $attributes) {
    deliveryOn();
    Http::fake();
    deliveryBuyer(sellable(stock: 100))->forceFill($attributes)->save();

    $this->get(route('checkout'))->assertInertia(fn (Assert $page) => $page->where('recipient.isComplete', false));
    $this->post(route('checkout.store'), deliveryPayload())
        ->assertSessionHasErrors(['shipping' => 'Lengkapi alamat pengiriman di halaman Akun.']);

    expect(Transaction::count())->toBe(0);
    Http::assertNothingSent();
})->with([
    'no street' => [['address' => null]],
    'no area' => [['area_id' => null]],
    'outside Java' => [['province' => 'Bali']],
]);

test('a provider failure is explained and never becomes free shipping', function (Closure $fake, string $message) {
    deliveryOn();
    Http::fake(['api.biteship.com/*' => $fake()]);
    $product = sellable(stock: 100);
    $customer = deliveryBuyer($product);

    assertRates(fn (Assert $reload) => $reload->where('rates', ['options' => [], 'message' => $message]));
    $this->post(route('checkout.store'), deliveryPayload(['shipping_price' => 48000]))->assertSessionHasErrors(['shipping' => $message]);

    expect(Transaction::count())->toBe(0)->and($customer->cartItems()->count())->toBe(1);
})->with([
    'no courier' => [fn () => Http::response(['success' => false, 'code' => 40001010], 400), 'Belum ada kurir untuk alamat ini. Pilih ambil di kebun.'],
    'courier not activated' => [fn () => Http::response(['success' => false, 'code' => 40001070], 400), 'Ongkir belum bisa dihitung. Coba lagi, atau pilih ambil di kebun.'],
    'no balance' => [fn () => Http::response(['success' => false, 'code' => 40200000], 402), 'Ongkir belum bisa dihitung. Coba lagi, atau pilih ambil di kebun.'],
    'server error' => [fn () => Http::response('', 500), 'Ongkir belum bisa dihitung. Coba lagi, atau pilih ambil di kebun.'],
    'timeout' => [fn () => fn () => throw new ConnectionException('timed out'), 'Ongkir belum bisa dihitung. Coba lagi, atau pilih ambil di kebun.'],
    'zero price only' => [fn () => Http::response(['success' => true, 'pricing' => [priceRow('jne', 'reg', 0)]]), 'Belum ada kurir untuk alamat ini. Pilih ambil di kebun.'],
    'courier we did not ask for' => [fn () => Http::response(['success' => true, 'pricing' => [priceRow('gojek', 'instant', 9000)]]), 'Belum ada kurir untuk alamat ini. Pilih ambil di kebun.'],
]);

test('a failure is logged without anything about the buyer', function () {
    deliveryOn();
    Http::fake(['api.biteship.com/*' => Http::response(['success' => false, 'code' => 40200000, 'error' => 'balance'], 402)]);
    Log::spy();
    deliveryBuyer(sellable(stock: 100));

    $this->post(route('checkout.store'), deliveryPayload())->assertSessionHasErrors('shipping');

    Log::shouldHaveReceived('warning')->once()->with('Shipping request failed.', ['operation' => 'rates', 'status' => 402, 'code' => 40200000]);
});

test('price requests are limited per buyer', function () {
    deliveryOn();
    fakeRates();
    config(['dikafarm.shipping.quotes_per_hour' => 1]);
    $product = sellable(stock: 100);
    $customer = deliveryBuyer($product);

    assertRates(fn (Assert $reload) => $reload->where('rates.message', null));
    // A different cart is a new, paid request.
    $customer->cartItems()->update(['quantity' => 11]);
    assertRates(fn (Assert $reload) => $reload->where('rates.message', 'Terlalu sering menghitung ongkir. Coba lagi nanti, atau pilih ambil di kebun.'));

    Http::assertSentCount(1);
});

test('the estimate shows one number when both ends of the range are the same', function (string $duration, string $shown) {
    expect((new ShippingRate('jne', 'reg', 'JNE', 'Reguler', $duration, 1000))->estimate())->toBe($shown);
})->with([
    ['2 - 3 days', 'Estimasi 2–3 hari'],
    ['1 - 1 days', 'Estimasi 1 hari'],
    ['1 - 10 days', 'Estimasi 1–10 hari'],
    ['3 - 6 hours', 'Estimasi 3–6 jam'],
    ['', ''],
]);

test('public delivery copy follows what checkout can actually ship', function () {
    $product = sellable(attributes: ['weight_grams' => 1200]);
    $unweighed = sellable(attributes: ['weight_grams' => null]);
    $ships = fn (Product $item) => $this->get(route('product', $item))->assertOk()->viewData('page')['props']['shipsFromCheckout'];

    expect($ships($product))->toBeFalse();
    $this->get(route('contact'))->assertInertia(fn (Assert $page) => $page->where('site.onlineDelivery', false));

    deliveryOn();

    expect($ships($product))->toBeTrue()->and($ships($unweighed))->toBeFalse();
    $this->get(route('contact'))->assertInertia(fn (Assert $page) => $page->where('site.onlineDelivery', true));
});

test('free accounts cannot add up to an unlimited bill for area searches', function (string $limit) {
    deliveryOn();
    config(["dikafarm.shipping.{$limit}" => 1]);
    Http::fake(['api.biteship.com/*' => Http::response(['success' => true, 'areas' => []])]);

    actingAsBuyer();
    $this->getJson(route('customer.areas', ['q' => 'satu']))->assertOk();
    actingAsBuyer();
    $this->getJson(route('customer.areas', ['q' => 'dua']))->assertTooManyRequests();

    Http::assertSentCount(1);
})->with(['searches_per_day_per_ip', 'searches_per_day_all_buyers']);

test('free accounts cannot add up to an unlimited bill for prices', function (string $limit) {
    deliveryOn();
    fakeRates();
    config(["dikafarm.shipping.{$limit}" => 1]);
    $product = sellable(stock: 100);

    deliveryBuyer($product);
    assertRates(fn (Assert $reload) => $reload->where('rates.message', null));
    // Another account with another cart, so the cached price cannot answer.
    deliveryBuyer($product, 11);
    assertRates(fn (Assert $reload) => $reload->where('rates.message', 'Terlalu sering menghitung ongkir. Coba lagi nanti, atau pilih ambil di kebun.'));

    Http::assertSentCount(1);
})->with(['quotes_per_day_per_ip', 'quotes_per_day_all_buyers']);
