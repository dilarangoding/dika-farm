<?php

namespace App\Http\Controllers\Admin;

use App\Enums\GalleryCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReorderRequest;
use App\Http\Requests\Admin\SaveGalleryPhotoRequest;
use App\Http\Requests\Admin\SaveTestimonialRequest;
use App\Models\GalleryPhoto;
use App\Models\Testimonial;
use App\Support\MediaStorage;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/**
 * Admin gallery photos and testimonials (one page, two lists).
 */
class GalleryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/gallery', [
            'photos' => GalleryPhoto::query()->orderBy('position')->orderBy('id')->get()->map(fn (GalleryPhoto $photo) => [
                'id' => $photo->id,
                'url' => MediaStorage::url($photo->path),
                'caption' => $photo->caption,
                'category' => $photo->category->value,
                'isVisible' => $photo->is_visible,
                'position' => $photo->position,
            ])->all(),
            'testimonials' => Testimonial::query()->orderBy('position')->orderBy('id')->get()->map(fn (Testimonial $t) => [
                'id' => $t->id,
                'name' => $t->name,
                'descriptor' => $t->descriptor,
                'quote' => $t->quote,
                'isVisible' => $t->is_visible,
                'position' => $t->position,
            ])->all(),
            'categories' => array_map(fn (GalleryCategory $c) => $c->value, GalleryCategory::cases()),
        ]);
    }

    public function storePhoto(SaveGalleryPhotoRequest $request, MediaStorage $media): RedirectResponse
    {
        $path = $media->store($request->file('image'), 'gallery');

        try {
            GalleryPhoto::query()->create([
                'path' => $path,
                'caption' => $request->string('caption')->toString(),
                'category' => $request->string('category')->toString(),
                'is_visible' => $request->boolean('is_visible'),
                'position' => (int) GalleryPhoto::query()->max('position') + 1,
            ]);
        } catch (Throwable $e) {
            $media->discard($path);

            throw $e;
        }

        return back()->with('success', 'Foto ditambahkan.');
    }

    public function updatePhoto(SaveGalleryPhotoRequest $request, GalleryPhoto $photo): RedirectResponse
    {
        $photo->update($request->safe()->only(['caption', 'category', 'is_visible']));

        return back()->with('success', 'Foto disimpan.');
    }

    public function destroyPhoto(GalleryPhoto $photo, MediaStorage $media): RedirectResponse
    {
        $path = $photo->path;
        $photo->delete();
        $media->deleteIfUnreferenced($path);

        return back()->with('success', 'Foto dihapus.');
    }

    public function reorderPhotos(ReorderRequest $request): RedirectResponse
    {
        $this->reorder(GalleryPhoto::class, $request->ids());

        return back();
    }

    public function storeTestimonial(SaveTestimonialRequest $request): RedirectResponse
    {
        Testimonial::query()->create([...$request->validated(), 'position' => (int) Testimonial::query()->max('position') + 1]);

        return back()->with('success', 'Testimoni ditambahkan.');
    }

    public function updateTestimonial(SaveTestimonialRequest $request, Testimonial $testimonial): RedirectResponse
    {
        $testimonial->update($request->validated());

        return back()->with('success', 'Testimoni disimpan.');
    }

    public function destroyTestimonial(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->delete();

        return back()->with('success', 'Testimoni dihapus.');
    }

    public function reorderTestimonials(ReorderRequest $request): RedirectResponse
    {
        $this->reorder(Testimonial::class, $request->ids());

        return back();
    }

    /**
     * @param  class-string<Model>  $model
     * @param  list<int>  $ids
     */
    private function reorder(string $model, array $ids): void
    {
        DB::transaction(function () use ($model, $ids): void {
            foreach ($ids as $index => $id) {
                $model::query()->whereKey($id)->update(['position' => $index + 1]);
            }
        });
    }
}
