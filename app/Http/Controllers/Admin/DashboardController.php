<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Reports\ReportQuery;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $name = auth()->user()->name;

        return Inertia::render('admin/dashboard', [
            'greetingName' => $name,
            'dashboard' => Inertia::defer(fn () => ReportQuery::dashboard()),
        ]);
    }
}
