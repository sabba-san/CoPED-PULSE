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
            $table->unsignedSmallInteger('free_modules')->default(0);
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->boolean('has_full_access')->default(true);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('free_modules');
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropColumn('has_full_access');
        });
    }
};
