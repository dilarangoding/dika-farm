<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

/*
 * Development-only component playground. Registered only in the local
 * environment; with `php artisan route:cache` the decision is frozen at cache
 * time, so never cache routes in a local environment that is deployed.
 */
if (app()->environment('local')) {
    Route::inertia('/dev/components', 'dev/components')->name('dev.components');
}
