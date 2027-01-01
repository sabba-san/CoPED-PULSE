<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('module_quizzes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_id')->constrained()->cascadeOnDelete();
            $table->string('title')->nullable();
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();
        });

        Schema::table('assessments', function (Blueprint $table) {
            $table->foreignId('module_quiz_id')->nullable()->constrained('module_quizzes')->cascadeOnDelete();
        });

        $now = now();

        DB::table('modules')->orderBy('id')->each(function ($module) use ($now) {
            $hasQuestions = DB::table('assessments')->where('module_id', $module->id)->exists();

            if (! $hasQuestions && blank($module->quiz_title)) {
                return;
            }

            $quizId = DB::table('module_quizzes')->insertGetId([
                'module_id' => $module->id,
                'title' => $module->quiz_title,
                'order' => 1,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('assessments')->where('module_id', $module->id)->update(['module_quiz_id' => $quizId]);
        });
    }

    public function down(): void
    {
        Schema::table('assessments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('module_quiz_id');
        });

        Schema::dropIfExists('module_quizzes');
    }
};
