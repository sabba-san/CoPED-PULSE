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
        if (Schema::hasColumn('courses', 'whatsapp_group_url')) {
            Schema::table('courses', function (Blueprint $table) {
                $table->dropColumn('whatsapp_group_url');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasColumn('courses', 'whatsapp_group_url')) {
            Schema::table('courses', function (Blueprint $table) {
                $table->string('whatsapp_group_url', 500)->nullable()->after('bundle_url');
            });
        }
    }
};
