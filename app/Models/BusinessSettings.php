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
    protected $attributes = ['id' => 1, 'order_min_quantity' => 1, 'order_quantity_step' => 1];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'order_min_quantity' => 'integer',
            'order_max_quantity' => 'integer',
            'order_quantity_step' => 'integer',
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
     * Shape of the shared `site` prop (SharedSite): settings plus active contacts.
     *
     * @return array<string, mixed>
     */
    public function toSharedSite(): array
    {
        return [
            'tagline' => $this->tagline,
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
