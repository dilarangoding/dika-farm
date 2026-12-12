<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class DeactivateAdmin extends Command
{
    protected $signature = 'dikafarm:deactivate-admin {email : Login email}';

    protected $description = 'Deactivate an administrator (keeps history; refuses to deactivate the last active one)';

    public function handle(): int
    {
        $user = User::query()->where('email', mb_strtolower((string) $this->argument('email')))->first();

        if ($user === null) {
            $this->error('Akun aktif tidak ditemukan.');

            return self::FAILURE;
        }

        if (User::query()->count() <= 1) {
            $this->error('Tidak dapat menonaktifkan administrator aktif terakhir.');

            return self::FAILURE;
        }

        $user->delete();
        $this->info("Administrator {$user->email} dinonaktifkan.");

        return self::SUCCESS;
    }
}
