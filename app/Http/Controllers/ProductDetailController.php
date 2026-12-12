<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * Product detail page (`/katalog-bibit/{slug}`).
 *
 * PROVISIONAL: there is no product storage yet, so the accepted slugs mirror
 * the temporary frontend sample data (resources/js/components/public/sample-products.ts).
 * Unknown slugs answer 404. Replace with model binding in the backend phase.
 */
class ProductDetailController extends Controller
{
    /** @var list<string> */
    private const SAMPLE_SLUGS = [
        'kopi-arabika',
        'aren',
        'mahoni',
        'dukuh',
        'mangklid',
        'sengon',
    ];

    public function __invoke(string $slug): Response
    {
        abort_unless(in_array($slug, self::SAMPLE_SLUGS, true), 404);

        return Inertia::render('public/product-detail', ['slug' => $slug]);
    }
}
