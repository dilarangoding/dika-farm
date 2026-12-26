<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAccountRequest;
use App\Http\Requests\Admin\UpdatePasswordRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function show(): Response
    {
        $user = Auth::guard('web')->user();

        return Inertia::render('admin/account', [
            'user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email],
        ]);
    }

    public function update(UpdateAccountRequest $request): RedirectResponse
    {
        $user = $request->user('web');
        $email = $request->string('email')->toString();

        if ($email !== $user->email && ! Hash::check($request->string('current_password')->toString(), $user->password)) {
            throw ValidationException::withMessages(['current_password' => 'Kata sandi saat ini salah.']);
        }

        $user->forceFill(['name' => $request->string('name')->toString(), 'email' => $email])->save();

        return back()->with('success', 'Akun diperbarui.');
    }

    public function updatePassword(UpdatePasswordRequest $request): RedirectResponse
    {
        $user = $request->user('web');
        $user->forceFill(['password' => $request->string('password')->toString()])->save();

        Auth::guard('web')->logoutOtherDevices($request->string('password')->toString());

        return back()->with('success', 'Kata sandi diperbarui.');
    }
}
