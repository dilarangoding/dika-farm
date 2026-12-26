<?php

return [

    'timezone' => 'Asia/Jakarta',

    'media_disk' => env('DIKAFARM_MEDIA_DISK', 'public'),

    'media' => [
        'max_kilobytes' => 5120,
        'max_dimension' => 8000,
        'max_product_images' => 5,
        'prune_after_hours' => 24,
    ],

    'export' => [
        'throttle_per_minute' => 30,
    ],

    'login' => [
        'max_attempts_per_minute' => 5,
        'max_attempts_per_hour_per_ip' => 20,
    ],

    'registration' => [
        'max_attempts_per_hour_per_ip' => 10,
    ],

    'remember_minutes' => 43200,

    'orders' => [
        'payment_hours' => 24,
    ],

    'midtrans' => [
        'server_key' => env('MIDTRANS_SERVER_KEY'),
        'client_key' => env('MIDTRANS_CLIENT_KEY'),
        'is_production' => (bool) env('MIDTRANS_IS_PRODUCTION', false),

        // Virtual accounts and QRIS only. A channel also has to be active on the account.
        'enabled_payments' => ['bca_va', 'bni_va', 'bri_va', 'permata_va', 'cimb_va', 'echannel', 'other_va', 'other_qris'],
    ],

    'shipping' => [
        // Province names as the provider returns them. Every other area is dropped.
        'provinces' => ['DKI Jakarta', 'Banten', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur'],

        // Couriers the admin can switch on. Instant couriers need map coordinates, so none is listed.
        'couriers' => [
            'jne' => ['name' => 'JNE', 'services' => 'Reguler, esok hari, kargo'],
            'jnt' => ['name' => 'J&T', 'services' => 'Reguler'],
            'sicepat' => ['name' => 'SiCepat', 'services' => 'Reguler, hemat, kargo'],
            'anteraja' => ['name' => 'AnterAja', 'services' => 'Reguler, same day'],
            'tiki' => ['name' => 'TIKI', 'services' => 'Ekonomi, reguler, esok hari'],
            'ninja' => ['name' => 'Ninja Xpress', 'services' => 'Reguler'],
            'lion' => ['name' => 'Lion Parcel', 'services' => 'Reguler, paket besar'],
            'idexpress' => ['name' => 'ID Express', 'services' => 'Reguler, truk'],
            'pos' => ['name' => 'POS Indonesia', 'services' => 'Reguler, esok hari'],
            'wahana' => ['name' => 'Wahana', 'services' => 'Reguler'],
            'sap' => ['name' => 'SAP Express', 'services' => 'Reguler, esok hari, kargo'],
        ],

        // The provider charges per call, so results are reused and calls are limited.
        'area_cache_seconds' => 86400,
        'rate_cache_seconds' => 600,
        'searches_per_minute' => 20,
        'searches_per_day' => 200,
        'quotes_per_hour' => 30,
        // The limits above are per account, and accounts are free. These bound the bill per day:
        // for one network address, and for every buyer together.
        'searches_per_day_per_ip' => 300,
        'searches_per_day_all_buyers' => 2000,
        'quotes_per_day_per_ip' => 100,
        'quotes_per_day_all_buyers' => 1000,
    ],
];
