<?php

namespace App\Models;

use Database\Factories\BusinessSettingsFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * The single business settings record (id = 1).
 *
 * @property int $id
 * @property int|null $updated_by
 * @property string|null $tagline
 * @property string|null $description
 * @property string|null $location_name
 * @property string|null $address
 * @property string|null $hours_text
 * @property string|null $directions_url
 * @property string|null $instagram_handle
 * @property string|null $tiktok_handle
 * @property string|null $copyright
 * @property string|null $opening_message_template
 * @property string|null $order_message_template
 * @property int $order_min_quantity
 * @property int|null $order_max_quantity
 * @property int $order_quantity_step
 * @property bool $delivery_enabled
 * @property string|null $origin_area_id
 * @property string|null $origin_label
 * @property string|null $origin_postal_code
 * @property list<string>|null $courier_codes
 */
#[Fillable([
    'tagline', 'description', 'location_name', 'address', 'hours_text', 'directions_url',
    'instagram_handle', 'tiktok_handle', 'copyright', 'opening_message_template',
    'order_message_template', 'order_min_quantity', 'order_max_quantity', 'order_quantity_step',
])]
class BusinessSettings extends Model
{
    /** @use HasFactory<BusinessSettingsFactory> */
    use HasFactory;

    protected $table = 'business_settings';

    public $incrementing = false;

    /** @var array<string, mixed> */
    protected $attributes = ['id' => 1, 'order_min_quantity' => 1, 'order_quantity_step' => 1, 'delivery_enabled' => false];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'order_min_quantity' => 'integer',
            'order_max_quantity' => 'integer',
            'order_quantity_step' => 'integer',
            'delivery_enabled' => 'boolean',
            'courier_codes' => 'array',
        ];
    }

    public static function current(): self
    {
        return self::query()->firstOrCreate(['id' => 1]);
    }

    /** @return array{min: int, max: int|null, step: int} */
    public function orderQuantityRules(): array
    {
        return ['min' => $this->order_min_quantity, 'max' => $this->order_max_quantity, 'step' => $this->order_quantity_step];
    }

    /**
     * Switched-on couriers that the application still offers.
     *
     * @return list<string>
     */
    public function enabledCourierCodes(): array
    {
        return array_values(array_intersect(array_keys((array) config('dikafarm.shipping.couriers')), $this->courier_codes ?? []));
    }

    /** Delivery is on, and there is somewhere to ship from and someone to ship with. */
    public function deliveryReady(): bool
    {
        return $this->delivery_enabled && $this->origin_area_id !== null && $this->enabledCourierCodes() !== [];
    }

    /**
     * Shape of the shared `site` prop (SharedSite): settings plus active contacts.
     *
     * @return array<string, mixed>
     */
    public function toSharedSite(): array
    {
        return [
            'tagline' => $this->tagline,
            // Public copy about delivery follows what checkout actually offers.
            'onlineDelivery' => $this->deliveryReady(),
            'description' => $this->description,
            'locationName' => $this->location_name,
            'address' => $this->address,
            'hours' => $this->hours_text,
            'directionsUrl' => $this->directions_url,
            'instagram' => $this->instagram_handle
                ? ['handle' => $this->instagram_handle, 'url' => 'https://www.instagram.com/'.$this->instagram_handle]
                : null,
            'tiktok' => $this->tiktok_handle
                ? ['handle' => $this->tiktok_handle, 'url' => 'https://www.tiktok.com/@'.$this->tiktok_handle]
                : null,
            'copyright' => $this->copyright,
            'contacts' => Contact::query()->onSite()->get()->map(fn (Contact $contact) => [
                'id' => $contact->id,
                'name' => $contact->name,
                'role' => $contact->role,
                'description' => $contact->description,
                'whatsapp' => (string) $contact->whatsapp_number,
                'display' => (string) $contact->displayNumber(),
            ])->all(),
        ];
    }
}
