<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

use function Laravel\Prompts\password;
use function Laravel\Prompts\text;

class CreateAdmin extends Command
{
    protected $signature = 'dikafarm:create-admin {--name= : Display name} {--email= : Login email}';

    protected $description = 'Create an administrator account (the only way to provision accounts)';

    public function handle(): int
    {
        $name = $this->option('name') ?: text('Nama', required: true);
        $email = mb_strtolower((string) ($this->option('email') ?: text('Email', required: true)));
        $password = password('Kata sandi (min. 10 karakter, huruf dan angka)', required: true);

        $validator = Validator::make(
            ['name' => $name, 'email' => $email, 'password' => $password],
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:users,email'],
                'password' => ['required', Password::min(10)->letters()->numbers()],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        User::query()->create(['name' => $name, 'email' => $email, 'password' => $password]);
        $this->info("Administrator {$email} dibuat.");

        return self::SUCCESS;
    }
}
