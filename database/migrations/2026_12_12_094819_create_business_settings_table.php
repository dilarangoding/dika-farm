<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_settings', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
            $table->string('tagline', 120)->nullable();
            $table->string('description', 500)->nullable();
            $table->string('location_name', 120)->nullable();
            $table->string('address', 255)->nullable();
            $table->string('hours_text', 120)->nullable();
            $table->string('directions_url', 500)->nullable();
            $table->string('instagram_handle', 60)->nullable();
            $table->string('tiktok_handle', 60)->nullable();
            $table->string('copyright', 160)->nullable();
            $table->string('opening_message_template', 500)->nullable();
            $table->string('order_message_template', 1000)->nullable();
            $table->unsignedInteger('order_min_quantity')->default(1);
            $table->unsignedInteger('order_max_quantity')->nullable();
            $table->unsignedInteger('order_quantity_step')->default(1);
            $table->foreignId('updated_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE business_settings ADD CONSTRAINT business_settings_single_row CHECK (id = 1)');
            DB::statement('ALTER TABLE business_settings ADD CONSTRAINT business_settings_min_quantity CHECK (order_min_quantity >= 1)');
            DB::statement('ALTER TABLE business_settings ADD CONSTRAINT business_settings_max_quantity CHECK (order_max_quantity IS NULL OR order_max_quantity >= order_min_quantity)');
            DB::statement('ALTER TABLE business_settings ADD CONSTRAINT business_settings_quantity_step CHECK (order_quantity_step >= 1)');
        }

        // The single, empty settings row. No presentation fixture data is seeded.
        DB::table('business_settings')->insert(['id' => 1, 'created_at' => now(), 'updated_at' => now()]);
    }

    public function down(): void
    {
        Schema::dropIfExists('business_settings');
    }
};
