<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Http;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();

        // Shipping and payment providers are always faked.
        Http::preventStrayRequests();
    }

    public function createApplication(): Application
    {
        $app = parent::createApplication();

        $default = $app['config']->get('database.default');
        $database = (string) $app['config']->get("database.connections.{$default}.database");
        $development = (string) env('DB_DATABASE', '');

        if ($default !== 'mysql_testing' || ! str_ends_with($database, '_testing') || $database === $development) {
            throw new RuntimeException(
                "Refusing to run tests: connection [{$default}] database [{$database}] is not an isolated *_testing schema.",
            );
        }

        return $app;
    }
}
