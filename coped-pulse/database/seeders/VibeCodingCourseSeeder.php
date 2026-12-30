<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

/**
 * Vibe Coding, open as a free test version. Can run on its own and more than once:
 *   php artisan db:seed --class=VibeCodingCourseSeeder
 */
class VibeCodingCourseSeeder extends Seeder
{
    public function run(): void
    {
        $curriculum = File::json(__DIR__.'/vibe_curriculum.json', JSON_THROW_ON_ERROR);
        $instructor = User::where('email', 'instruct@gmail.com')->firstOrFail();

        DB::transaction(function () use ($curriculum, $instructor): void {
            $course = Course::updateOrCreate(
                ['title' => $curriculum['title']],
                [
                    'description' => $curriculum['description'],
                    'instructor_id' => $instructor->id,
                    'status' => 'published',
                    'academic_year' => $curriculum['academic_year'],
                    'category_logo' => 'ai',
                    'course_mode' => 'certification',
                    'billing_type' => 'free',
                    'price' => 0,
                    'is_test_version' => true,
                ]
            );

            // Questions hold no learner answers, so replacing them never loses anyone's progress.
            $course->assessments()->delete();

            foreach ($curriculum['modules'] as $moduleIndex => $chapter) {
                $module = $course->modules()->updateOrCreate(
                    ['order' => $moduleIndex + 1],
                    [
                        'title' => $chapter['title'],
                        'description' => $chapter['description'],
                        'duration' => array_sum(array_column($chapter['lessons'], 'minutes')) * 60,
                        'content_type' => 'link',
                        'transcript' => "### Key points\n\n- ".implode("\n- ", $chapter['takeaways']),
                    ]
                );

                foreach ($chapter['lessons'] as $lessonIndex => $lesson) {
                    $module->lessons()->updateOrCreate(
                        ['order' => $lessonIndex + 1],
                        [
                            'title' => $lesson['title'],
                            'content_type' => $lesson['type'],
                            'content_url' => $lesson['url'],
                            'duration' => $lesson['minutes'] * 60,
                            'content' => $lesson['content'],
                        ]
                    );
                }

                $course->assessments()->createMany(array_map(
                    fn (array $question): array => $this->assessment($question) + ['module_id' => $module->id],
                    $chapter['quiz']
                ));
            }

            $course->assessments()->createMany(array_map($this->assessment(...), $curriculum['final']));
        });
    }

    /**
     * @param  array{question: string, options: list<string>, correct: string}  $question
     * @return array<string, string>
     */
    private function assessment(array $question): array
    {
        [$a, $b, $c, $d] = $question['options'];

        return [
            'question' => $question['question'],
            'option_a' => $a,
            'option_b' => $b,
            'option_c' => $c,
            'option_d' => $d,
            'correct_option' => $question['correct'],
        ];
    }
}
