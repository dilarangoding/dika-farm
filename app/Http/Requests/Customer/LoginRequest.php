<?php

namespace App\Http\Requests\Customer;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

/** Same limits as the admin login, counted under separate keys. */
class LoginRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->lowercaseEmail();
    }

    /**
     * Every failure shows the same message.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $guard = Auth::guard('customer');
        $guard->setRememberDuration((int) config('dikafarm.remember_minutes'));

        if (! $guard->attempt($this->safe()->only(['email', 'password']), $this->boolean('remember'))) {
            RateLimiter::hit($this->minuteKey(), 60);
            RateLimiter::hit($this->hourKey(), 3600);
            Log::warning('Customer login failed.', ['ip' => $this->ip()]);

            throw ValidationException::withMessages(['email' => 'Email atau kata sandi tidak cocok.']);
        }

        RateLimiter::clear($this->minuteKey());
    }

    /**
     * @throws ValidationException
     */
    private function ensureIsNotRateLimited(): void
    {
        $minuteLocked = RateLimiter::tooManyAttempts($this->minuteKey(), (int) config('dikafarm.login.max_attempts_per_minute'));
        $hourLocked = RateLimiter::tooManyAttempts($this->hourKey(), (int) config('dikafarm.login.max_attempts_per_hour_per_ip'));

        if (! $minuteLocked && ! $hourLocked) {
            return;
        }

        event(new Lockout($this));

        $seconds = max(
            $minuteLocked ? RateLimiter::availableIn($this->minuteKey()) : 0,
            $hourLocked ? RateLimiter::availableIn($this->hourKey()) : 0,
        );

        throw ValidationException::withMessages([
            'email' => "Terlalu banyak percobaan masuk. Coba lagi dalam {$seconds} detik.",
        ]);
    }

    private function minuteKey(): string
    {
        return 'customer-login|'.$this->string('email')->toString().'|'.$this->ip();
    }

    private function hourKey(): string
    {
        return 'customer-login-ip|'.$this->ip();
    }
}
