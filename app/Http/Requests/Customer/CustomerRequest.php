<?php

namespace App\Http\Requests\Customer;

use App\Models\Customer;
use App\Support\PhoneNumber;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Shared input rules of the buyer account forms. The application locale is
 * English, so every message shown to a buyer is written here in Indonesian.
 */
abstract class CustomerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function customer(): Customer
    {
        /** @var Customer $customer */
        $customer = $this->user('customer');

        return $customer;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'string' => ':attribute tidak valid.',
            'max' => ':attribute maksimal :max karakter.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.min' => 'Kata sandi minimal :min karakter.',
            'password.confirmed' => 'Ulangi kata sandi tidak sama.',
            'current_password.required' => 'Kata sandi sekarang wajib diisi.',
            'current_password.current_password' => 'Kata sandi sekarang salah.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'Nama',
            'email' => 'Email',
            'phone' => 'Nomor WhatsApp',
            'password' => 'Kata sandi',
            'address' => 'Alamat',
        ];
    }

    protected function lowercaseEmail(): void
    {
        $email = $this->input('email');

        if (is_string($email)) {
            $this->merge(['email' => Str::lower(trim($email))]);
        }
    }

    /**
     * Uniqueness is checked on the normalized number, so `08…` and `+628…` are one number.
     *
     * @return array<int, mixed>
     */
    protected function phoneRules(?Customer $ignore = null): array
    {
        return ['bail', 'required', 'string', 'max:30', function (string $attribute, mixed $value, Closure $fail) use ($ignore): void {
            $phone = PhoneNumber::normalize((string) $value);

            if ($phone === null) {
                $fail('Nomor WhatsApp tidak valid.');

                return;
            }

            $taken = Customer::query()
                ->where('phone', $phone)
                ->when($ignore, fn ($query) => $query->whereKeyNot($ignore->getKey()))
                ->exists();

            if ($taken) {
                $fail('Nomor WhatsApp sudah terdaftar.');
            }
        }];
    }

    /**
     * @return array<int, mixed>
     */
    protected function emailRules(?Customer $ignore = null): array
    {
        return ['bail', 'required', 'string', 'email', 'max:255', Rule::unique('customers', 'email')->ignore($ignore)];
    }

    /**
     * The validated profile fields, as stored.
     *
     * @return array{name: string, email: string, phone: string}
     */
    protected function profileAttributes(): array
    {
        return [
            'name' => $this->string('name')->toString(),
            'email' => $this->string('email')->toString(),
            'phone' => (string) PhoneNumber::normalize($this->string('phone')->toString()),
        ];
    }
}
