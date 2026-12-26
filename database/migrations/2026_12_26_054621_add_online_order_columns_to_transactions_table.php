<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Online orders live in `transactions` so reports keep one source. Existing rows become
     * `manual` and keep every value they had.
     */
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->string('source', 10)->default('manual')->after('id');
            $table->foreignId('customer_id')->nullable()->after('source')->constrained()->restrictOnDelete();
            $table->string('order_code', 30)->nullable()->unique();
            $table->dateTime('expires_at')->nullable();
            $table->dateTime('paid_at')->nullable();
            $table->string('snap_token', 100)->nullable();
            $table->string('courier_code', 30)->nullable();
            $table->string('courier_service_code', 30)->nullable();
            $table->string('courier_label', 100)->nullable();
            $table->unsignedInteger('shipping_weight_grams')->nullable();
            $table->string('tracking_number', 60)->nullable();
            $table->string('destination_area_id', 50)->nullable();
            $table->string('attention_note', 255)->nullable();

            $table->string('order_status', 20)->default('disiapkan')->change();
            $table->unsignedBigInteger('created_by')->nullable()->change();
        });
    }

    /**
     * `order_status` stays at 20 and `created_by` stays nullable: tightening them again would
     * fail, or alter rows, as soon as one online order exists.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('customer_id');
            $table->dropUnique(['order_code']);
            $table->dropColumn([
                'source', 'order_code', 'expires_at', 'paid_at', 'snap_token', 'courier_code', 'courier_service_code',
                'courier_label', 'shipping_weight_grams', 'tracking_number', 'destination_area_id', 'attention_note',
            ]);
        });
    }
};
