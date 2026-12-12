<?php

use App\Http\Controllers\Dev\ComponentPlaygroundController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'public/home')->name('home');
Route::inertia('/katalog-bibit', 'public/catalog')->name('catalog');

/*
 * Development-only component playground. Guarded twice: the route is only
 * registered in the local environment, and the handler re-checks the
 * environment on every request and answers 404 elsewhere. The second check
 * matters when routes were cached while the environment was local: the cached
 * route list is then served in any environment, but never renders the page
 * outside local. See docs/ARCHITECTURE.md (Phase 4 playground).
 */
if (app()->environment('local')) {
    Route::get('/dev/components', ComponentPlaygroundController::class)->name('dev.components');
}
