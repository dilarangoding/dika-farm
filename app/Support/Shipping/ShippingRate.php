<?php

namespace App\Support\Shipping;

/** One courier service and its price for one shipment. */
final readonly class ShippingRate
{
    public function __construct(
        public string $courierCode,
        public string $serviceCode,
        public string $courierName,
        public string $serviceName,
        public string $duration,
        public int $price,
    ) {}

    /** For example "JNE · Reguler". */
    public function label(): string
    {
        return $this->courierName.' · '.$this->serviceName;
    }

    /** The provider writes "2 - 3 days". */
    public function estimate(): string
    {
        if ($this->duration === '') {
            return '';
        }

        // A range with the same ends ("1 - 1 days") is a single number.
        $duration = preg_replace('/^(\d+) - \1(?=\D|$)/', '$1', $this->duration);

        return 'Estimasi '.str_ireplace([' - ', 'days', 'day', 'hours', 'hour'], ['–', 'hari', 'hari', 'jam', 'jam'], $duration);
    }

    /** @return array{courierCode: string, serviceCode: string, courierName: string, serviceName: string, duration: string, price: int} */
    public function toArray(): array
    {
        return [
            'courierCode' => $this->courierCode,
            'serviceCode' => $this->serviceCode,
            'courierName' => $this->courierName,
            'serviceName' => $this->serviceName,
            'duration' => $this->duration,
            'price' => $this->price,
        ];
    }

    /** @param  array{courierCode: string, serviceCode: string, courierName: string, serviceName: string, duration: string, price: int}  $row */
    public static function fromArray(array $row): self
    {
        return new self($row['courierCode'], $row['serviceCode'], $row['courierName'], $row['serviceName'], $row['duration'], $row['price']);
    }
}
