<?php

use App\Support\BusinessDate;

test('cutoff is the start of the next Jakarta day in UTC', function () {
    expect(BusinessDate::cutoff('2026-12-31')->format('Y-m-d H:i:s'))->toBe('2026-12-31 17:00:00');
});

test('weeks start on Monday', function () {
    expect(BusinessDate::startOfWeek('2026-12-12'))->toBe('2026-12-07')
        ->and(BusinessDate::endOfWeek('2026-12-12'))->toBe('2026-12-13');
});

test('a UTC instant maps to the Jakarta date', function () {
    expect(BusinessDate::dateOf('2026-12-08 18:00:00'))->toBe('2026-12-09');
});
