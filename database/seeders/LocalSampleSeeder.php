<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

/**
 * Generic sample catalog data for local development only (never production).
 */
class LocalSampleSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->isLocal()) {
            return;
        }

        Product::factory()->count(6)->create();
        Product::factory()->featured()->count(2)->create();
    }
}
