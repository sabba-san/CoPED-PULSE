<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Early installs restricted content_type to an ENUM/CHECK of link,embed, which rejects
     * the file and forum chapter types. Widen it to a plain string on every driver.
     *
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('modules', function (Blueprint $table) {
            $table->string('content_type', 20)->default('link')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('modules', function (Blueprint $table) {
            $table->string('content_type', 20)->default('link')->change();
        });
    }
};
