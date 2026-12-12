<?php

namespace App\Support;

use Illuminate\Validation\ValidationException;

/**
 * Structured article body (ProseMirror-style JSON). Only whitelisted nodes,
 * marks and attributes are accepted; everything else is rejected, never
 * sanitized silently. Image paths must live under articles/.
 */
final class ArticleDocument
{
    private const BLOCKS = ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote', 'image'];

    private const MAX_NODES = 5000;

    private const MAX_DEPTH = 6;

    private const MAX_TEXT = 100000;

    private int $nodes = 0;

    private int $text = 0;

    /**
     * Validate and normalize a document. Returns it with only whitelisted attributes.
     *
     * @param  array<string, mixed>  $document
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public static function normalize(array $document): array
    {
        $instance = new self;

        if (($document['type'] ?? null) !== 'doc' || ! is_array($document['content'] ?? null) || $document['content'] === []) {
            throw self::invalid('Isi artikel tidak boleh kosong.');
        }

        $content = [];
        foreach ($document['content'] as $node) {
            $content[] = $instance->node($node, self::BLOCKS, 1);
        }

        return ['type' => 'doc', 'content' => $content];
    }

    /**
     * Reading time in minutes: max(1, ceil(words / 200)).
     *
     * @param  array<string, mixed>  $document
     */
    public static function readingMinutes(array $document): int
    {
        return max(1, (int) ceil(self::wordCount($document) / 200));
    }

    /** @param array<string, mixed> $document */
    public static function wordCount(array $document): int
    {
        $text = '';
        self::collect($document, $text);

        return count(preg_split('/\s+/u', trim($text), -1, PREG_SPLIT_NO_EMPTY) ?: []);
    }

    /**
     * @param  array<string, mixed>  $document
     * @return list<string>
     */
    public static function imagePaths(array $document): array
    {
        $paths = [];
        $walk = function (array $node) use (&$walk, &$paths): void {
            if (($node['type'] ?? null) === 'image' && isset($node['attrs']['path'])) {
                $paths[] = $node['attrs']['path'];
            }
            foreach ($node['content'] ?? [] as $child) {
                $walk($child);
            }
        };
        $walk($document);

        return array_values(array_unique($paths));
    }

    /**
     * Adds the public `src` URL to image nodes for rendering and editing (never stored).
     *
     * @param  array<string, mixed>  $document
     * @return array<string, mixed>
     */
    public static function withUrls(array $document): array
    {
        $walk = function (array $node) use (&$walk): array {
            if (($node['type'] ?? null) === 'image' && isset($node['attrs']['path'])) {
                $node['attrs']['src'] = MediaStorage::url($node['attrs']['path']);
            }
            if (isset($node['content'])) {
                $node['content'] = array_map($walk, $node['content']);
            }

            return $node;
        };

        return $walk($document);
    }

    /** @param array<string, mixed> $node */
    private static function collect(array $node, string &$text): void
    {
        if (($node['type'] ?? null) === 'text') {
            $text .= ' '.($node['text'] ?? '');
        }
        foreach ($node['content'] ?? [] as $child) {
            self::collect($child, $text);
        }
        if (in_array($node['type'] ?? null, ['paragraph', 'heading', 'listItem'], true)) {
            $text .= ' ';
        }
    }

    /**
     * @param  list<string>  $allowed
     * @return array<string, mixed>
     */
    private function node(mixed $node, array $allowed, int $depth): array
    {
        if (! is_array($node) || ! is_string($node['type'] ?? null)) {
            throw self::invalid('Struktur isi artikel tidak valid.');
        }

        if ($depth > self::MAX_DEPTH || ++$this->nodes > self::MAX_NODES) {
            throw self::invalid('Isi artikel terlalu kompleks.');
        }

        $type = $node['type'];

        if (! in_array($type, $allowed, true)) {
            throw self::invalid("Elemen \"{$type}\" tidak diizinkan dalam artikel.");
        }

        return match ($type) {
            'paragraph' => ['type' => 'paragraph'] + $this->inline($node),
            'heading' => $this->heading($node),
            'bulletList' => ['type' => 'bulletList', 'content' => $this->children($node, ['listItem'], $depth)],
            'orderedList' => $this->orderedList($node, $depth),
            'listItem' => ['type' => 'listItem', 'content' => $this->children($node, ['paragraph', 'bulletList', 'orderedList'], $depth)],
            'blockquote' => ['type' => 'blockquote', 'content' => $this->children($node, ['paragraph'], $depth)],
            'image' => $this->image($node),
            default => throw self::invalid("Elemen \"{$type}\" tidak diizinkan dalam artikel."),
        };
    }

    /**
     * @param  array<string, mixed>  $node
     * @param  list<string>  $allowed
     * @return list<array<string, mixed>>
     */
    private function children(array $node, array $allowed, int $depth): array
    {
        $content = $node['content'] ?? null;

        if (! is_array($content) || $content === []) {
            throw self::invalid('Struktur isi artikel tidak valid.');
        }

        return array_map(fn ($child) => $this->node($child, $allowed, $depth + 1), array_values($content));
    }

    /**
     * @param  array<string, mixed>  $node
     * @return array{content?: list<array<string, mixed>>}
     */
    private function inline(array $node): array
    {
        $content = [];

        foreach ($node['content'] ?? [] as $child) {
            if (! is_array($child) || ($child['type'] ?? null) !== 'text' || ! is_string($child['text'] ?? null)) {
                throw self::invalid('Elemen teks tidak valid.');
            }

            $this->text += mb_strlen($child['text']);
            if ($this->text > self::MAX_TEXT || ++$this->nodes > self::MAX_NODES) {
                throw self::invalid('Isi artikel terlalu panjang.');
            }

            $text = ['type' => 'text', 'text' => $child['text']];
            $marks = [];

            foreach ($child['marks'] ?? [] as $mark) {
                $name = is_array($mark) ? ($mark['type'] ?? null) : null;

                if (! in_array($name, ['bold', 'italic'], true)) {
                    throw self::invalid('Format teks "'.(is_string($name) ? $name : '?').'" tidak diizinkan.');
                }

                $marks[$name] = ['type' => $name];
            }

            if ($marks !== []) {
                $text['marks'] = array_values($marks);
            }

            $content[] = $text;
        }

        return $content === [] ? [] : ['content' => $content];
    }

    /**
     * @param  array<string, mixed>  $node
     * @return array<string, mixed>
     */
    private function heading(array $node): array
    {
        if ((int) ($node['attrs']['level'] ?? 0) !== 2) {
            throw self::invalid('Hanya judul tingkat 2 yang diizinkan.');
        }

        return ['type' => 'heading', 'attrs' => ['level' => 2]] + $this->inline($node);
    }

    /**
     * @param  array<string, mixed>  $node
     * @return array<string, mixed>
     */
    private function orderedList(array $node, int $depth): array
    {
        return ['type' => 'orderedList', 'content' => $this->children($node, ['listItem'], $depth)];
    }

    /**
     * @param  array<string, mixed>  $node
     * @return array<string, mixed>
     */
    private function image(array $node): array
    {
        $path = $node['attrs']['path'] ?? null;

        if (! is_string($path) || preg_match('#^articles/(body/)?[A-Za-z0-9._-]+$#', $path) !== 1) {
            throw self::invalid('Lokasi gambar tidak valid.');
        }

        $alt = $node['attrs']['alt'] ?? null;

        return ['type' => 'image', 'attrs' => ['path' => $path, 'alt' => is_string($alt) ? mb_substr($alt, 0, 160) : null]];
    }

    private static function invalid(string $message): ValidationException
    {
        return ValidationException::withMessages(['body' => $message]);
    }
}
