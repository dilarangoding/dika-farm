<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class ReactivateAdmin extends Command
{
    protected $signature = 'dikafarm:reactivate-admin {email : Login email}';

    protected $description = 'Reactivate a deactivated administrator';

    public function handle(): int
    {
        $user = User::onlyTrashed()->where('email', mb_strtolower((string) $this->argument('email')))->first();

        if ($user === null) {
            $this->error('Akun nonaktif tidak ditemukan.');

            return self::FAILURE;
        }

        $user->restore();
        $this->info("Administrator {$user->email} diaktifkan kembali.");

        return self::SUCCESS;
    }
}
