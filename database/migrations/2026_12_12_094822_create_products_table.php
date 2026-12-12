<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('name', 150);
            $table->string('category', 20);
            $table->string('latin_name', 150)->nullable();
            $table->string('age_text', 80)->nullable();
            $table->string('height_text', 80)->nullable();
            $table->string('polybag_size', 60)->nullable();
            $table->string('short_description', 200)->nullable();
            $table->text('description')->nullable();
            $table->text('benefit')->nullable();
            $table->text('traits')->nullable();
            $table->string('unit', 30)->default('polybag');
            $table->unsignedBigInteger('base_price');
            $table->string('availability', 12)->default('tersedia');
            $table->boolean('is_listed')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedSmallInteger('featured_position')->nullable();
            $table->boolean('show_bulk_whatsapp')->default(true);
            $table->foreignId('care_article_id')->nullable()->constrained('articles')->nullOnDelete();
            $table->dateTime('archived_at')->nullable();
            $table->foreignId('archived_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->index(['archived_at', 'is_listed']);
            $table->index(['is_featured', 'featured_position']);
            $table->index('category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
