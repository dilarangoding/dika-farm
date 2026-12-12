<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Local development convenience only. No account is ever seeded
        // elsewhere; production accounts come from `dikafarm:create-admin`.
        if (! app()->isLocal()) {
            return;
        }

        $this->call(LocalSampleSeeder::class);

        User::factory()->create([
            'name' => 'Admin Lokal',
            'email' => 'admin@dikafarm.test',
        ]);
    }
}
