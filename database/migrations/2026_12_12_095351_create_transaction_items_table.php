<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaction_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained()->restrictOnDelete();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->string('product_name', 150);
            $table->string('unit', 30);
            $table->unsignedInteger('quantity');
            $table->unsignedBigInteger('unit_price');
            $table->unsignedBigInteger('line_total');
            $table->unsignedTinyInteger('position');
            $table->datetimes();
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE transaction_items ADD CONSTRAINT transaction_items_quantity_positive CHECK (quantity > 0)');
            DB::statement('ALTER TABLE transaction_items ADD CONSTRAINT transaction_items_price_positive CHECK (unit_price > 0)');
            DB::statement('ALTER TABLE transaction_items ADD CONSTRAINT transaction_items_line_total_matches CHECK (line_total = quantity * unit_price)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_items');
    }
};
