<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 160)->unique();
            $table->string('title', 160);
            $table->string('category', 30);
            $table->string('summary', 255);
            $table->json('body');
            $table->unsignedSmallInteger('reading_minutes')->default(1);
            $table->string('cover_path', 255)->nullable();
            $table->string('author_name', 80)->default('Tim DikaFarm');
            $table->string('status', 10)->default('draft');
            $table->date('published_on')->nullable();
            $table->boolean('is_featured')->default(false);
            // Foreign key to products is added in a later migration (circular reference).
            $table->unsignedBigInteger('promoted_product_id')->nullable();
            $table->timestamps();

            $table->index(['status', 'published_on']);
            $table->index('is_featured');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE articles ADD CONSTRAINT articles_published_has_date CHECK (status = 'draft' OR published_on IS NOT NULL)");
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};
