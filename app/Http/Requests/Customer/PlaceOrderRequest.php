<?php

namespace App\Http\Requests\Customer;

use App\Enums\ReceivingMethod;
use App\Support\Shipping\DeliveryChoice;
use Illuminate\Validation\Rule;

/**
 * No price or total is taken from the client. `shipping_price` is what the buyer was shown,
 * used only to notice that the server's price has changed since.
 */
class PlaceOrderRequest extends CustomerRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'submission_token' => ['required', 'string', 'uuid'],
            'receiving_method' => ['required', Rule::enum(ReceivingMethod::class)],
            'courier_code' => ['required_if:receiving_method,delivery', 'nullable', 'string', 'max:30'],
            'courier_service_code' => ['required_if:receiving_method,delivery', 'nullable', 'string', 'max:30'],
            'shipping_price' => ['required_if:receiving_method,delivery', 'nullable', 'integer', 'min:1'],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'required_if' => 'Pilih kurir dan layanan dulu.',
            'uuid' => 'Muat ulang halaman lalu coba lagi.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['receiving_method' => 'Metode penerimaan', 'note' => 'Catatan', 'submission_token' => 'Data pesanan'];
    }

    public function deliveryChoice(): ?DeliveryChoice
    {
        if ($this->enum('receiving_method', ReceivingMethod::class) !== ReceivingMethod::Delivery) {
            return null;
        }

        return new DeliveryChoice(
            $this->string('courier_code')->toString(),
            $this->string('courier_service_code')->toString(),
            $this->integer('shipping_price'),
        );
    }
}
