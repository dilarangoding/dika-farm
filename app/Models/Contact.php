<?php

namespace App\Models;

use App\Support\PhoneNumber;
use Database\Factories\ContactFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $name
 * @property string|null $role
 * @property string|null $description
 * @property string|null $whatsapp_number
 * @property bool $is_active
 * @property int $position
 */
#[Fillable(['name', 'role', 'description', 'whatsapp_number', 'is_active', 'position'])]
class Contact extends Model
{
    /** @use HasFactory<ContactFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'position' => 'integer'];
    }

    /**
     * Active contacts with a number, in display order.
     *
     * @param  Builder<Contact>  $query
     * @return Builder<Contact>
     */
    public function scopeOnSite(Builder $query): Builder
    {
        return $query->where('is_active', true)->whereNotNull('whatsapp_number')->orderBy('position')->orderBy('id');
    }

    public function displayNumber(): ?string
    {
        return PhoneNumber::display($this->whatsapp_number);
    }
}
