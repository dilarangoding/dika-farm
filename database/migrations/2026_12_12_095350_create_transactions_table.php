<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->date('transaction_date');
            $table->string('buyer_name', 120);
            $table->string('buyer_phone', 20)->nullable();
            $table->string('receiving_method', 10);
            $table->string('delivery_address', 500)->nullable();
            $table->date('scheduled_date')->nullable();
            $table->unsignedBigInteger('items_total');
            $table->unsignedBigInteger('delivery_charge')->default(0);
            $table->unsignedBigInteger('total_amount');
            $table->string('order_status', 12)->default('disiapkan');
            $table->string('note', 500)->nullable();
            $table->char('submission_token', 36)->nullable()->unique();
            $table->dateTime('cancelled_at')->nullable();
            $table->foreignId('cancelled_by')->nullable()->constrained('users');
            $table->string('cancellation_reason', 255)->nullable();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->datetimes();

            $table->index('transaction_date');
            $table->index(['order_status', 'transaction_date']);
            $table->index('buyer_name');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE transactions ADD CONSTRAINT transactions_total_matches CHECK (total_amount = items_total + delivery_charge)');
            DB::statement("ALTER TABLE transactions ADD CONSTRAINT transactions_cancellation_all_or_none CHECK ((order_status = 'dibatalkan') = (cancelled_at IS NOT NULL AND cancelled_by IS NOT NULL AND cancellation_reason IS NOT NULL))");
            DB::statement('ALTER TABLE transactions ADD CONSTRAINT transactions_cancellation_complete CHECK ((cancelled_at IS NULL) = (cancelled_by IS NULL) AND (cancelled_at IS NULL) = (cancellation_reason IS NULL))');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
