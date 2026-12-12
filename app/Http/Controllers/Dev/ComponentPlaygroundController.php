<?php

namespace App\Http\Controllers\Dev;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Development-only component playground (`/dev/components`).
 *
 * The route is only registered in the local environment, but this check also
 * runs per request: with a cached route list the registration decision was
 * made at cache time, so the handler must refuse to render anywhere else. A
 * controller (not a closure) keeps `php artisan route:cache` possible.
 */
class ComponentPlaygroundController extends Controller
{
    public function __invoke(): Response
    {
        abort_unless(app()->environment('local'), 404);

        return Inertia::render('dev/components');
    }
}
