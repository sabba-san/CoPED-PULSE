<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Link each existing topic to its practice activity by title.
     */
    public function up(): void
    {
        Schema::table('modules', function (Blueprint $table) {
            $table->string('activity_key')->nullable();
        });

        foreach (config('topic_activities') as $title => $key) {
            DB::table('modules')->where('title', $title)->update(['activity_key' => $key]);

            // CAPM and Tingkatan 5 were seeded with activities off, because the website had none for them.
            if (preg_match('/^m-(capm-\d+|8[1-9]|9[0-6])$/', $key)) {
                DB::table('modules')->where('title', $title)->where('interactive_modes', '[]')->update(['interactive_modes' => null]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('modules', function (Blueprint $table) {
            $table->dropColumn('activity_key');
        });
    }
};
