<?php

namespace App\Console\Commands;

use App\Models\Expense;
use Illuminate\Console\Command;

class RestoreExpense extends Command
{
    protected $signature = 'dikafarm:restore-expense {id : Expense id}';

    protected $description = 'Restore a soft-deleted expense (clears deletion metadata)';

    public function handle(): int
    {
        $expense = Expense::onlyTrashed()->find($this->argument('id'));

        if ($expense === null) {
            $this->error('Pengeluaran terhapus tidak ditemukan.');

            return self::FAILURE;
        }

        $expense->forceFill(['deleted_by' => null, 'deletion_reason' => null])->save();
        $expense->restore();
        $this->info("Pengeluaran #{$expense->id} dipulihkan.");

        return self::SUCCESS;
    }
}
