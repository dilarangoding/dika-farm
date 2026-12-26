<?php

namespace App\Http\Controllers\Customer;

use App\Actions\Orders\ChangeCart;
use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\AddToCartRequest;
use App\Http\Requests\Customer\UpdateCartRequest;
use App\Models\Customer;
use App\Models\Product;
use App\Support\CartContents;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Every route works on the logged-in buyer's own cart: none takes a customer or item id. */
class CartController extends Controller
{
    public function show(Request $request): Response
    {
        return Inertia::render('public/cart', CartContents::for($this->customer($request)));
    }

    public function store(AddToCartRequest $request, ChangeCart $cart): RedirectResponse
    {
        $product = Product::query()->findOrFail($request->integer('product_id'));

        $cart->add($request->customer(), $product, $request->integer('quantity'));

        return back()->with('success', $product->name.' ditambahkan ke keranjang.');
    }

    public function update(UpdateCartRequest $request, ChangeCart $cart): RedirectResponse
    {
        $cart->update($request->customer(), $request->quantities());

        return back();
    }

    public function destroy(Request $request, Product $product, ChangeCart $cart): RedirectResponse
    {
        $cart->remove($this->customer($request), $product);

        return back();
    }

    private function customer(Request $request): Customer
    {
        /** @var Customer $customer */
        $customer = $request->user('customer');

        return $customer;
    }
}
