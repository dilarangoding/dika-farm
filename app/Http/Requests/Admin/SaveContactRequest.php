<?php

namespace App\Http\Requests\Admin;

use App\Models\Contact;
use App\Support\PhoneNumber;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class SaveContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Contact|null $contact */
        $contact = $this->route('contact');

        return [
            'name' => ['required', 'string', 'max:80'],
            'role' => ['nullable', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:160'],
            'whatsapp' => ['nullable', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) use ($contact): void {
                $normalized = PhoneNumber::normalize((string) $value);

                if ($normalized === null) {
                    $fail('Nomor WhatsApp tidak valid.');

                    return;
                }

                $taken = Contact::query()->where('whatsapp_number', $normalized)
                    ->when($contact !== null, fn ($query) => $query->whereKeyNot($contact->id))
                    ->exists();

                if ($taken) {
                    $fail('Nomor WhatsApp sudah dipakai kontak lain.');
                }
            }],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /** @return list<\Closure(Validator): void> */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->boolean('is_active') && ! $validator->errors()->has('whatsapp') && PhoneNumber::normalize($this->input('whatsapp')) === null) {
                    $validator->errors()->add('is_active', 'Kontak hanya dapat diaktifkan dengan nomor WhatsApp yang valid.');
                }
            },
        ];
    }

    /** Normalized number or null. */
    public function normalizedNumber(): ?string
    {
        return PhoneNumber::normalize($this->input('whatsapp'));
    }
}
