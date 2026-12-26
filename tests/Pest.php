<?php

use App\Models\Customer;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

pest()->extend(TestCase::class)
    ->in('Unit/ArticleDocumentTest.php', 'Unit/BusinessDateTest.php');

pest()->extend(TestCase::class)
    ->use(DatabaseMigrations::class)
    ->in('Concurrency');

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

function actingAsAdmin(?User $user = null): User
{
    $user ??= User::factory()->create();
    test()->actingAs($user);

    return $user;
}

function actingAsBuyer(?Customer $customer = null): Customer
{
    $customer ??= Customer::factory()->create();
    test()->actingAs($customer, 'customer');

    return $customer;
}

function sellable(int $stock = 100, int $price = 5000, array $attributes = []): Product
{
    return Product::factory()->create(['stock' => $stock, 'base_price' => $price, ...$attributes]);
}
