<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * TEMPORARY development-only access boundary for the administrative preview
 * pages (`/admin/*`). Authentication and authorization are deferred, so these
 * pages must never be reachable outside the local environment. Like the
 * component playground, the routes are registered only when the environment is
 * `local`, and this middleware re-checks on every request (a route cache built
 * in `local` would otherwise be served elsewhere). This is NOT production
 * authorization: replace it with real authentication and role checks during
 * backend integration.
 */
class EnsureLocalEnvironment
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(app()->environment('local'), 404);

        return $next($request);
    }
}
