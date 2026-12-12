<?php

use App\Support\ArticleDocument;
use Illuminate\Validation\ValidationException;

function doc(array $content): array
{
    return ['type' => 'doc', 'content' => $content];
}

function p(string $text, array $marks = []): array
{
    return ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text] + ($marks ? ['marks' => $marks] : [])]];
}

test('a valid document with all whitelisted nodes normalizes', function () {
    $document = doc([
        ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Judul']]],
        p('Halo', [['type' => 'bold'], ['type' => 'italic']]),
        ['type' => 'bulletList', 'content' => [['type' => 'listItem', 'content' => [p('a')]]]],
        ['type' => 'orderedList', 'attrs' => ['start' => 1], 'content' => [['type' => 'listItem', 'content' => [p('b')]]]],
        ['type' => 'blockquote', 'content' => [p('kutipan')]],
        ['type' => 'image', 'attrs' => ['path' => 'articles/body/abc.jpg', 'alt' => 'x', 'src' => 'http://evil', 'onerror' => 'x']],
    ]);

    $normalized = ArticleDocument::normalize($document);

    expect($normalized['content'][5]['attrs'])->toBe(['path' => 'articles/body/abc.jpg', 'alt' => 'x'])
        ->and($normalized['content'][3])->not->toHaveKey('attrs');
});

test('forbidden nodes, marks, headings and image paths are rejected', function (array $content) {
    expect(fn () => ArticleDocument::normalize(doc($content)))->toThrow(ValidationException::class);
})->with([
    'script node' => [[['type' => 'script', 'content' => []]]],
    'html node' => [[['type' => 'html', 'text' => '<b>x</b>']]],
    'link mark' => [[p('x', [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]])]],
    'h1' => [[['type' => 'heading', 'attrs' => ['level' => 1], 'content' => [['type' => 'text', 'text' => 'x']]]]],
    'image outside articles' => [[['type' => 'image', 'attrs' => ['path' => 'products/a.jpg']]]],
    'image traversal' => [[['type' => 'image', 'attrs' => ['path' => 'articles/../.env']]]],
    'image url' => [[['type' => 'image', 'attrs' => ['path' => 'https://evil.test/a.jpg']]]],
    'text with child' => [[['type' => 'paragraph', 'content' => [['type' => 'image', 'attrs' => ['path' => 'articles/a.jpg']]]]]],
]);

test('empty documents are rejected', function () {
    expect(fn () => ArticleDocument::normalize(['type' => 'doc', 'content' => []]))->toThrow(ValidationException::class);
    expect(fn () => ArticleDocument::normalize(['type' => 'x']))->toThrow(ValidationException::class);
});

test('reading time is max(1, ceil(words / 200))', function () {
    expect(ArticleDocument::readingMinutes(doc([p('satu dua tiga')])))->toBe(1)
        ->and(ArticleDocument::readingMinutes(doc([p(str_repeat('kata ', 201))])))->toBe(2)
        ->and(ArticleDocument::wordCount(doc([p('a b'), p('c')])))->toBe(3);
});

test('image paths are extracted', function () {
    expect(ArticleDocument::imagePaths(doc([['type' => 'image', 'attrs' => ['path' => 'articles/body/a.jpg']]])))->toBe(['articles/body/a.jpg']);
});
