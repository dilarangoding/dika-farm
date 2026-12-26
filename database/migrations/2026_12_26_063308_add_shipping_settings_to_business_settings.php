<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('business_settings', function (Blueprint $table) {
            $table->boolean('delivery_enabled')->default(false);
            $table->string('origin_area_id', 50)->nullable();
            $table->string('origin_label', 255)->nullable();
            $table->string('origin_postal_code', 10)->nullable();
            $table->json('courier_codes')->nullable();
        });

        // An online order stores the buyer's address together with the district, city and province.
        Schema::table('transactions', function (Blueprint $table) {
            $table->string('delivery_address', 700)->nullable()->change();
        });
    }

    /** The address column stays wide: narrowing it would fail on stored order addresses. */
    public function down(): void
    {
        Schema::table('business_settings', function (Blueprint $table) {
            $table->dropColumn(['delivery_enabled', 'origin_area_id', 'origin_label', 'origin_postal_code', 'courier_codes']);
        });
    }
};
