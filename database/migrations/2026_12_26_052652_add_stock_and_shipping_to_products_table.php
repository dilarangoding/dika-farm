<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->bigInteger('stock')->default(0)->after('base_price');
            $table->unsignedInteger('weight_grams')->nullable()->after('stock');
            $table->unsignedSmallInteger('length_cm')->nullable()->after('weight_grams');
            $table->unsignedSmallInteger('width_cm')->nullable()->after('length_cm');
            $table->unsignedSmallInteger('height_cm')->nullable()->after('width_cm');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['stock', 'weight_grams', 'length_cm', 'width_cm', 'height_cm']);
        });
    }
};
