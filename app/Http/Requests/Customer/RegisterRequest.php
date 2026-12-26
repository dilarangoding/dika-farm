<?php

namespace App\Http\Requests\Customer;

use App\Models\Customer;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class RegisterRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => $this->emailRules(),
            'phone' => $this->phoneRules(),
            'password' => ['required', 'string', 'confirmed', Customer::passwordRule()],
        ];
    }

    /**
     * Every attempt counts, including invalid ones, because the duplicate
     * messages tell whether an email or number is already registered.
     *
     * @throws ValidationException
     */
    protected function prepareForValidation(): void
    {
        $key = 'customer-register-ip|'.$this->ip();

        if (RateLimiter::tooManyAttempts($key, (int) config('dikafarm.registration.max_attempts_per_hour_per_ip'))) {
            $minutes = (int) ceil(RateLimiter::availableIn($key) / 60);

            throw ValidationException::withMessages([
                'email' => "Terlalu banyak percobaan daftar. Coba lagi dalam {$minutes} menit.",
            ]);
        }

        RateLimiter::hit($key, 3600);
        $this->lowercaseEmail();
    }

    /**
     * @return array{name: string, email: string, phone: string, password: string}
     */
    public function attributesForCustomer(): array
    {
        return [...$this->profileAttributes(), 'password' => $this->string('password')->toString()];
    }
}
