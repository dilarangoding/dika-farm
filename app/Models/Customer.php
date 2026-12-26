<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\TransactionSource;
use App\Support\Shipping\AreaDirectory;
use App\Support\Shipping\ShippingArea;
use Database\Factories\CustomerFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rules\Password;

/**
 * A buyer of the online store. Kept apart from `users`, which are administrators.
 *
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string $phone Normalized digits, see `PhoneNumber::normalize()`.
 * @property string $password
 * @property string|null $remember_token
 * @property string|null $address
 * @property string|null $area_id
 * @property string|null $province
 * @property string|null $city
 * @property string|null $district
 * @property string|null $postal_code
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'phone', 'password', 'address'])]
#[Hidden(['password', 'remember_token'])]
class Customer extends Authenticatable
{
    /** @use HasFactory<CustomerFactory> */
    use HasFactory;

    /** @return HasMany<CartItem, $this> */
    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class)->orderBy('id');
    }

    /** @return HasMany<Transaction, $this> */
    public function orders(): HasMany
    {
        return $this->hasMany(Transaction::class)->where('source', TransactionSource::Online->value);
    }

    /** The oldest order still waiting for payment; a buyer may have only one. */
    public function unpaidOrder(): ?Transaction
    {
        return $this->orders()->where('order_status', OrderStatus::MenungguBayar->value)->oldest('id')->first();
    }

    public function areaLabel(): ?string
    {
        return $this->area_id === null ? null : ShippingArea::format($this->district, $this->city, $this->province, $this->postal_code);
    }

    /** The full address as an order stores it; null until both parts are filled in and inside Java. */
    public function deliveryAddress(): ?string
    {
        if (blank($this->address) || $this->area_id === null || ! AreaDirectory::isServed($this->province)) {
            return null;
        }

        return $this->address.', '.$this->areaLabel();
    }

    /** The one place that sets how strong a buyer password must be. */
    public static function passwordRule(): Password
    {
        return Password::min(8);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }
}
