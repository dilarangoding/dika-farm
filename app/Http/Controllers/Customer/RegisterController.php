<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\RegisterRequest;
use App\Models\Customer;
use App\Support\IntendedUrl;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class RegisterController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('public/register');
    }

    public function store(RegisterRequest $request): RedirectResponse
    {
        $customer = Customer::query()->create($request->attributesForCustomer());

        Auth::guard('customer')->login($customer);
        $request->session()->regenerate();

        return redirect()->to(IntendedUrl::pull($request, forAdmin: false, fallback: route('customer.account')));
    }
}
