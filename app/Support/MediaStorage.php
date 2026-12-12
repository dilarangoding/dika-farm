<?php

namespace App\Support;

use Closure;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\File;
use Illuminate\Validation\ValidationException;

/**
 * Stores validated images on the configured disk under generated filenames and
 * removes them only when no record references them (docs: BACKEND_ARCHITECTURE §8).
 */
class MediaStorage
{
    private const ALLOWED_TYPES = [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP];

    public function disk(): Filesystem
    {
        return Storage::disk((string) config('dikafarm.media_disk', 'public'));
    }

    public static function url(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        return Storage::disk((string) config('dikafarm.media_disk', 'public'))->url($path);
    }

    /**
     * Validation rules for an uploaded image field (type, size, decoded content, dimensions).
     *
     * @return array<int, mixed>
     */
    public static function imageRules(): array
    {
        return [
            File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max((int) config('dikafarm.media.max_kilobytes')),
            function (string $attribute, mixed $value, Closure $fail): void {
                if ($value instanceof UploadedFile && ! self::hasValidImageContent($value)) {
                    $fail('Berkas harus berupa gambar JPEG, PNG, atau WebP yang valid (maks. 8000 × 8000 px).');
                }
            },
        ];
    }

    /** The client MIME/extension is never trusted: the decoded image header decides. */
    public static function hasValidImageContent(UploadedFile $file): bool
    {
        $info = @getimagesize($file->getRealPath());

        if ($info === false || ! in_array($info[2], self::ALLOWED_TYPES, true)) {
            return false;
        }

        $max = (int) config('dikafarm.media.max_dimension');

        return $info[0] <= $max && $info[1] <= $max;
    }

    /**
     * Store an image under $directory and return its relative path.
     *
     * @throws ValidationException
     */
    public function store(UploadedFile $file, string $directory, string $field = 'image'): string
    {
        if (! self::hasValidImageContent($file)) {
            throw ValidationException::withMessages([$field => 'Berkas harus berupa gambar JPEG, PNG, atau WebP yang valid.']);
        }

        $path = $this->disk()->putFile($directory, $file);

        if ($path === false) {
            throw ValidationException::withMessages([$field => 'Gambar gagal disimpan. Coba lagi.']);
        }

        return $path;
    }

    /** Whether any record references the relative path. */
    public function referenced(string $path): bool
    {
        if (DB::table('product_images')->where('path', $path)->exists()
            || DB::table('articles')->where('cover_path', $path)->exists()) {
            return true;
        }

        if (Schema::hasTable('gallery_photos') && DB::table('gallery_photos')->where('path', $path)->exists()) {
            return true;
        }

        return DB::table('articles')->whereRaw('CAST(body AS CHAR) LIKE ?', ['%'.basename($path).'%'])->exists();
    }

    /** Delete files that no record references (call after the owning transaction committed). */
    public function deleteIfUnreferenced(string ...$paths): void
    {
        foreach (array_unique($paths) as $path) {
            if ($path !== '' && ! $this->referenced($path)) {
                $this->disk()->delete($path);
            }
        }
    }

    /** Delete freshly stored files after a failure (they are not yet referenced). */
    public function discard(string ...$paths): void
    {
        $this->deleteIfUnreferenced(...$paths);
    }

    /**
     * Delete stored files older than the configured age that nothing references.
     *
     * @return int number of deleted files
     */
    public function prune(): int
    {
        $threshold = now()->subHours((int) config('dikafarm.media.prune_after_hours'))->getTimestamp();
        $deleted = 0;

        foreach (['products', 'articles', 'gallery'] as $directory) {
            foreach ($this->disk()->allFiles($directory) as $path) {
                if ($this->disk()->lastModified($path) < $threshold && ! $this->referenced($path)) {
                    $this->disk()->delete($path);
                    $deleted++;
                }
            }
        }

        return $deleted;
    }
}
