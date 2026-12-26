<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Reports\ReportQuery;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $name = Auth::guard('web')->user()->name;

        return Inertia::render('admin/dashboard', [
            'greetingName' => $name,
            'dashboard' => Inertia::defer(fn () => ReportQuery::dashboard()),
        ]);
    }
}
