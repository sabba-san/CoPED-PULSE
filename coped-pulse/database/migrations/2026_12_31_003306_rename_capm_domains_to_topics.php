<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * CAPM text that is still exactly as seeded, by table and column. Anything an instructor edited stays.
     *
     * @var list<array{string, string, string, string}>
     */
    private const TEXTS = [
        ['courses', 'description', 'Prepare for the Certified Associate in Project Management (CAPM)® exam. Covers the four domains of the 2023 PMI exam content outline, with worked examples, practice questions and exam technique.', 'Prepare for the Certified Associate in Project Management (CAPM)® exam. Covers the four topics of the 2023 PMI exam content outline (PMI calls them domains), with worked examples, practice questions and exam technique.'],
        ['modules', 'title', 'Domain 1: Project Management Fundamentals & Core Concepts', 'Topic 1: Project Management Fundamentals & Core Concepts'],
        ['modules', 'title', 'Domain 2: Predictive, Plan-Based Methodologies', 'Topic 2: Predictive, Plan-Based Methodologies'],
        ['modules', 'title', 'Domain 3: Agile Frameworks & Methodologies', 'Topic 3: Agile Frameworks & Methodologies'],
        ['modules', 'title', 'Domain 4: Business Analysis Frameworks', 'Topic 4: Business Analysis Frameworks'],
    ];

    private const OLD_STUDY_PLAN = '**Weeks 1 to 4**: study one domain a week and write your own notes.';

    private const NEW_STUDY_PLAN = '**Weeks 1 to 4**: study one topic a week and write your own notes.';

    public function up(): void
    {
        foreach (self::TEXTS as [$table, $column, $old, $new]) {
            $this->replace($table, $column, $old, $new);
        }
        $this->replaceStudyPlan(self::OLD_STUDY_PLAN, self::NEW_STUDY_PLAN);
    }

    public function down(): void
    {
        foreach (self::TEXTS as [$table, $column, $old, $new]) {
            $this->replace($table, $column, $new, $old);
        }
        $this->replaceStudyPlan(self::NEW_STUDY_PLAN, self::OLD_STUDY_PLAN);
    }

    private function replace(string $table, string $column, string $from, string $to): void
    {
        DB::table($table)->where($column, $from)->update([$column => $to]);
    }

    /** The study plan is one line inside a longer lesson. */
    private function replaceStudyPlan(string $from, string $to): void
    {
        DB::table('lessons')->where('content', 'like', "%{$from}%")
            ->update(['content' => DB::raw('REPLACE(content, '.DB::escape($from).', '.DB::escape($to).')')]);
    }
};
