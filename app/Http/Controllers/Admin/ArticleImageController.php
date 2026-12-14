<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreArticleImageRequest;
use App\Support\MediaStorage;
use Illuminate\Http\JsonResponse;

class ArticleImageController extends Controller
{
    public function store(StoreArticleImageRequest $request, MediaStorage $media): JsonResponse
    {
        $path = $media->store($request->file('image'), 'articles/body');

        return response()->json(['path' => $path, 'url' => MediaStorage::url($path)], 201);
    }
}
