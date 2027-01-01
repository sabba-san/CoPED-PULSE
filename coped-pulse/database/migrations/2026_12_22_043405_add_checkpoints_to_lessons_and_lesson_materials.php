<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->json('checkpoints')->nullable();
        });

        Schema::table('lesson_materials', function (Blueprint $table) {
            $table->json('checkpoints')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->dropColumn('checkpoints');
        });

        Schema::table('lesson_materials', function (Blueprint $table) {
            $table->dropColumn('checkpoints');
        });
    }
};
