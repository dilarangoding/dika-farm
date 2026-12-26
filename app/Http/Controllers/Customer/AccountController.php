<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\UpdateAddressRequest;
use App\Http\Requests\Customer\UpdatePasswordRequest;
use App\Http\Requests\Customer\UpdateProfileRequest;
use App\Models\Customer;
use App\Support\PhoneNumber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

/** A buyer only ever reads and changes their own record: no route takes a customer id. */
class AccountController extends Controller
{
    public function show(Request $request): Response
    {
        /** @var Customer $customer */
        $customer = $request->user('customer');

        return Inertia::render('public/account', [
            'customer' => [
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => PhoneNumber::display($customer->phone),
                'address' => $customer->address ?? '',
            ],
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $request->customer()->update($request->attributesForCustomer());

        return back()->with('success', 'Profil disimpan.');
    }

    public function updateAddress(UpdateAddressRequest $request): RedirectResponse
    {
        $request->user('customer')->update($request->validated());

        return back()->with('success', 'Alamat disimpan.');
    }

    public function updatePassword(UpdatePasswordRequest $request): RedirectResponse
    {
        $password = $request->string('password')->toString();
        $request->user('customer')->update(['password' => $password]);

        Auth::guard('customer')->logoutOtherDevices($password);

        return back()->with('success', 'Kata sandi diperbarui.');
    }
}
