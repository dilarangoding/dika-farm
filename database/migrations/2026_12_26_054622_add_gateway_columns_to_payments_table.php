<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Money received through a payment gateway has no administrator who recorded it. */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('gateway', 20)->nullable();
            $table->string('gateway_reference', 64)->nullable()->unique();
            $table->unsignedBigInteger('created_by')->nullable()->change();
        });
    }

    /** `created_by` stays nullable: gateway payments have no creator to put back. */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropUnique(['gateway_reference']);
            $table->dropColumn(['gateway', 'gateway_reference']);
        });
    }
};
