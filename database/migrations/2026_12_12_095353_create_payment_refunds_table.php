<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_refunds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->constrained()->restrictOnDelete();
            $table->unsignedBigInteger('amount');
            $table->date('refunded_on');
            $table->string('reason', 255);
            $table->dateTime('voided_at')->nullable();
            $table->foreignId('voided_by')->nullable()->constrained('users');
            $table->string('void_reason', 255)->nullable();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->datetimes();

            $table->index('payment_id');
            $table->index('refunded_on');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE payment_refunds ADD CONSTRAINT payment_refunds_amount_positive CHECK (amount > 0)');
            DB::statement('ALTER TABLE payment_refunds ADD CONSTRAINT payment_refunds_void_all_or_none CHECK ((voided_at IS NULL) = (voided_by IS NULL) AND (voided_at IS NULL) = (void_reason IS NULL))');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_refunds');
    }
};
