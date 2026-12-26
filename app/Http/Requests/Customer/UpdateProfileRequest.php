<?php

namespace App\Http\Requests\Customer;

class UpdateProfileRequest extends CustomerRequest
{
    /**
     * The email is the login and there is no password reset, so changing it
     * asks for the current password, as the admin account page does.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $emailChanged = $this->input('email') !== $this->customer()->email;

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => $this->emailRules($this->customer()),
            'phone' => $this->phoneRules($this->customer()),
            'current_password' => $emailChanged
                ? ['required', 'string', 'current_password:customer']
                : ['exclude'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->lowercaseEmail();
    }

    /**
     * @return array{name: string, email: string, phone: string}
     */
    public function attributesForCustomer(): array
    {
        return $this->profileAttributes();
    }
}
