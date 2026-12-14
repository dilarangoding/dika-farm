<?php

namespace App\Http\Controllers\Dev;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class ComponentPlaygroundController extends Controller
{
    public function __invoke(): Response
    {
        abort_unless(app()->environment('local'), 404);

        return Inertia::render('dev/components');
    }
}
