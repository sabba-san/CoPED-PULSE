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
        Schema::table('courses', function (Blueprint $table) {
            $table->decimal('cover_zoom', 3, 2)->default(1);
            $table->unsignedTinyInteger('cover_x')->default(50);
            $table->unsignedTinyInteger('cover_y')->default(50);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn(['cover_zoom', 'cover_x', 'cover_y']);
        });
    }
};
