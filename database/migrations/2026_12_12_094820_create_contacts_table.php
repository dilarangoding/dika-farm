<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->string('role', 60)->nullable();
            $table->string('description', 160)->nullable();
            $table->string('whatsapp_number', 15)->nullable()->unique();
            $table->boolean('is_active')->default(false);
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();

            $table->index(['is_active', 'position']);
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE contacts ADD CONSTRAINT contacts_active_has_number CHECK (is_active = 0 OR whatsapp_number IS NOT NULL)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('contacts');
    }
};
