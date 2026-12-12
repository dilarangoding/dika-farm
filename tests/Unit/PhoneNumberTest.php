<?php

use App\Support\PhoneNumber;

test('normalizes Indonesian numbers', function (string $input, ?string $expected) {
    expect(PhoneNumber::normalize($input))->toBe($expected);
})->with([
    ['0813 2735 7697', '6281327357697'],
    ['+62 813-2735-7697', '6281327357697'],
    ['0062 813 2735 7697', '6281327357697'],
    ['81327357697', '6281327357697'],
    ['6281327357697', '6281327357697'],
    ['+1 202 555 0143', '12025550143'],
    ['abc', null],
    ['', null],
    ['0123', null],
    ['62123456789', null],
]);

test('formats for display', function () {
    expect(PhoneNumber::display('6281327357697'))->toBe('0813 2735 7697')
        ->and(PhoneNumber::display(null))->toBeNull();
});
