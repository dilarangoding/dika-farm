<?php

namespace App\Support;

use Illuminate\Http\Request;

/**
 * Administrators and buyers share one session, so the remembered URL is only
 * followed when it belongs to the side that is logging in.
 */
final class IntendedUrl
{
    public static function pull(Request $request, bool $forAdmin, string $fallback): string
    {
        $intended = $request->session()->pull('url.intended');

        if (! is_string($intended) || Request::create($intended)->is('admin', 'admin/*') !== $forAdmin) {
            return $fallback;
        }

        return $intended;
    }
}
