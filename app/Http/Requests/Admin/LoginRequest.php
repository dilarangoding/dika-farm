<?php

namespace App\Http\Requests\Admin;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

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

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['email' => 'Email', 'password' => 'Kata sandi'];
    }

    /**
     * Attempt to authenticate. Deactivated accounts are excluded by the
     * soft-delete scope; every failure shows the same generic message.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $credentials = ['email' => Str::lower($this->string('email')->toString()), 'password' => $this->string('password')->toString()];

        if (! Auth::guard('web')->attempt($credentials, $this->boolean('remember'))) {
            RateLimiter::hit($this->minuteKey(), 60);
            RateLimiter::hit($this->hourKey(), 3600);
            Log::warning('Admin login failed.', ['ip' => $this->ip()]);

            throw ValidationException::withMessages(['email' => 'Email atau kata sandi salah.']);
        }

        RateLimiter::clear($this->minuteKey());
    }

    /**
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        $perMinute = (int) config('dikafarm.login.max_attempts_per_minute');
        $perHour = (int) config('dikafarm.login.max_attempts_per_hour_per_ip');

        $minuteLocked = RateLimiter::tooManyAttempts($this->minuteKey(), $perMinute);
        $hourLocked = RateLimiter::tooManyAttempts($this->hourKey(), $perHour);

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
        return 'login|'.Str::lower($this->string('email')->toString()).'|'.$this->ip();
    }

    private function hourKey(): string
    {
        return 'login-ip|'.$this->ip();
    }
}
