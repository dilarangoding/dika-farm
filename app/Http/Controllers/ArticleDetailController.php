<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * Article detail page (`/artikel/{slug}`).
 *
 * PROVISIONAL: there is no article storage yet, so the accepted slugs mirror
 * the temporary frontend sample data (resources/js/components/public/sample-articles.ts).
 * Unknown slugs answer 404. Replace with model binding in the backend phase.
 */
class ArticleDetailController extends Controller
{
    /** @var list<string> */
    private const SAMPLE_SLUGS = [
        'cara-merawat-bibit-kopi-arabika',
        'menanam-aren-jarak-tanam-dan-pemupukan-awal',
        'jadwal-penyiraman-bibit-di-musim-kemarau',
        'mengenal-kopi-arabika-untuk-kebun-dataran-tinggi',
    ];

    public function __invoke(string $slug): Response
    {
        abort_unless(in_array($slug, self::SAMPLE_SLUGS, true), 404);

        return Inertia::render('public/article-detail', ['slug' => $slug]);
    }
}
