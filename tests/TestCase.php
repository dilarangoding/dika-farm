<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Page tests assert Inertia props, not built assets (the manifest may be stale or absent).
        $this->withoutVite();
    }

    /**
     * Refuse to run against anything except the isolated MySQL test schema,
     * before any trait (RefreshDatabase etc.) can touch a database.
     */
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
