<?php

return [

    /*
    | Business timezone. Instants are stored in UTC; business dates (DATE
    | columns) are Asia/Jakarta calendar dates. All "today" and cutoff logic
    | goes through App\Support\BusinessDate.
    */
    'timezone' => 'Asia/Jakarta',

    /* Disk used for uploaded images (products, articles, gallery). */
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

    'remember_minutes' => 43200,
];
