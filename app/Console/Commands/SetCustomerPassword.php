<?php

namespace App\Console\Commands;

use App\Models\Customer;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

use function Laravel\Prompts\password;

class SetCustomerPassword extends Command
{
    protected $signature = 'dikafarm:set-customer-password {email : Login email of the buyer}';

    protected $description = 'Set a new password for a store buyer (there is no self-service reset)';

    public function handle(): int
    {
        $customer = Customer::query()->where('email', mb_strtolower((string) $this->argument('email')))->first();

        if ($customer === null) {
            $this->error('Akun pembeli tidak ditemukan.');

            return self::FAILURE;
        }

        $password = password('Kata sandi baru (min. 8 karakter)', required: true);

        $validator = Validator::make(
            ['password' => $password],
            ['password' => ['required', 'string', Customer::passwordRule()]],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        // A new remember token ends "stay signed in" on every device; open sessions end on their next request.
        $customer->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
        $this->info("Kata sandi {$customer->email} diganti.");

        return self::SUCCESS;
    }
}
