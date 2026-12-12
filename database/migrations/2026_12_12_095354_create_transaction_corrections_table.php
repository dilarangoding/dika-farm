<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaction_corrections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained()->restrictOnDelete();
            $table->string('reason', 255);
            $table->json('before_snapshot');
            $table->unsignedBigInteger('before_total');
            $table->unsignedBigInteger('after_total');
            $table->foreignId('corrected_by')->constrained('users')->restrictOnDelete();
            $table->dateTime('created_at');

            $table->index('transaction_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_corrections');
    }
};
