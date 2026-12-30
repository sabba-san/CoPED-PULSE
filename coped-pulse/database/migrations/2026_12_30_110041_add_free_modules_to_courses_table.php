<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            // Null = the instructor has not chosen, so Course::freeModuleCount() uses the default. 0 = no free modules.
            $table->unsignedSmallInteger('free_modules')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('free_modules');
        });
    }
};
