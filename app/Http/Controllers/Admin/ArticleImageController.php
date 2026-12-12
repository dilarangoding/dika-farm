<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreArticleImageRequest;
use App\Support\MediaStorage;
use Illuminate\Http\JsonResponse;

/**
 * Body-image upload for the article editor. Answers JSON because the editor
 * uploads through Inertia's standalone HTTP client (useHttp) and needs the
 * stored path synchronously. Unreferenced uploads are removed by media:prune.
 */
class ArticleImageController extends Controller
{
    public function store(StoreArticleImageRequest $request, MediaStorage $media): JsonResponse
    {
        $path = $media->store($request->file('image'), 'articles/body');

        return response()->json(['path' => $path, 'url' => MediaStorage::url($path)], 201);
    }
}
