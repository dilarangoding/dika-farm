<?php

namespace App\Support\Shipping;

/** A district with its postal code, as the provider identifies it. */
final readonly class ShippingArea
{
    public function __construct(
        public string $id,
        public string $province,
        public string $city,
        public string $district,
        public string $postalCode,
    ) {}

    /** For example "Cilongok, Banyumas, Jawa Tengah 53162". */
    public function label(): string
    {
        return self::format($this->district, $this->city, $this->province, $this->postalCode);
    }

    public static function format(?string $district, ?string $city, ?string $province, ?string $postalCode): string
    {
        return trim(implode(', ', array_filter([$district, $city, $province])).' '.$postalCode);
    }

    /** @return array{id: string, province: string, city: string, district: string, postalCode: string} */
    public function toArray(): array
    {
        return ['id' => $this->id, 'province' => $this->province, 'city' => $this->city, 'district' => $this->district, 'postalCode' => $this->postalCode];
    }

    /** @param  array{id: string, province: string, city: string, district: string, postalCode: string}  $row */
    public static function fromArray(array $row): self
    {
        return new self($row['id'], $row['province'], $row['city'], $row['district'], $row['postalCode']);
    }
}
