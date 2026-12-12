<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->date('expense_date');
            $table->string('category', 20);
            $table->unsignedBigInteger('amount');
            $table->string('description', 255);
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->dateTime('deleted_at')->nullable();
            $table->foreignId('deleted_by')->nullable()->constrained('users');
            $table->string('deletion_reason', 255)->nullable();
            $table->datetimes();

            $table->index('expense_date');
            $table->index(['category', 'expense_date']);
            $table->index('deleted_at');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE expenses ADD CONSTRAINT expenses_amount_positive CHECK (amount > 0)');
            DB::statement('ALTER TABLE expenses ADD CONSTRAINT expenses_delete_all_or_none CHECK ((deleted_at IS NULL) = (deleted_by IS NULL) AND (deleted_at IS NULL) = (deletion_reason IS NULL))');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};
