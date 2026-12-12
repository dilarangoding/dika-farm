<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * Administrative product edit preview (`/admin/katalog-bibit/{slug}/ubah`,
 * local environment only: the route group applies EnsureLocalEnvironment).
 *
 * PROVISIONAL: accepts the same temporary slugs as the public product detail;
 * unknown slugs answer 404. Replace with model binding and authorization in the
 * backend phase.
 */
class AdminProductEditController extends Controller
{
    public function __invoke(string $slug): Response
    {
        abort_unless(in_array($slug, ProductDetailController::SAMPLE_SLUGS, true), 404);

        return Inertia::render('admin/catalog-edit', ['slug' => $slug]);
    }
}
