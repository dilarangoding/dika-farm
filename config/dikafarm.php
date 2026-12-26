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
];
