<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;

test('every admin route except login requires authentication and an active account', function () {
    $open = ['admin.login', 'admin.login.store'];

    $routes = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($route) => str_starts_with((string) $route->getName(), 'admin.') && ! in_array($route->getName(), $open, true));

    expect($routes)->not->toBeEmpty();

    foreach ($routes as $route) {
        expect(Route::gatherRouteMiddleware($route))->toContain('auth:web', 'active');
    }
});

test('guests are redirected to login from every admin GET route', function () {
    $routes = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($route) => str_starts_with((string) $route->getName(), 'admin.')
            && in_array('GET', $route->methods(), true)
            && $route->getName() !== 'admin.login'
            && ! str_contains($route->uri(), '{'));

    foreach ($routes as $route) {
        $this->get('/'.$route->uri())->assertRedirect(route('admin.login'));
    }
});

test('a deactivated administrator is rejected', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $user->delete();

    $this->get(route('admin.dashboard'))->assertRedirect(route('admin.login'));
});

test('the component playground is not reachable outside local', function () {
    $this->get('/dev/components')->assertNotFound();
});
