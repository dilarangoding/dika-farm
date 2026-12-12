<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\GalleryPhoto;
use App\Models\Testimonial;
use App\Support\MediaStorage;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('public/gallery', [
            'photos' => GalleryPhoto::query()->where('is_visible', true)->orderBy('position')->orderBy('id')->get()->map(fn (GalleryPhoto $photo) => [
                'id' => $photo->id,
                'url' => MediaStorage::url($photo->path),
                'caption' => $photo->caption,
                'category' => $photo->category->value,
            ])->all(),
            'testimonials' => Testimonial::query()->where('is_visible', true)->orderBy('position')->orderBy('id')->get()
                ->map(fn (Testimonial $t) => ['id' => $t->id, 'name' => $t->name, 'descriptor' => $t->descriptor, 'quote' => $t->quote])->all(),
        ]);
    }
}
