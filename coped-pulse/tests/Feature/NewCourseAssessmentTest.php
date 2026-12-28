<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\ModuleCompletion;
use App\Models\User;
use Database\Seeders\CourseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewCourseAssessmentTest extends TestCase
{
    use RefreshDatabase;

    private function learner(): User
    {
        return User::factory()->learner()->create([
            'email' => 'genai_learner_'.uniqid().'@example.com',
        ]);
    }

    public function test_seeded_genai_course_exists_with_video_links_and_articles(): void
    {
        $this->seed(CourseSeeder::class);

        $course = Course::where('title', 'Kecerdasan Buatan Generatif & Kejuruteraan Prompt untuk Profesional')
            ->with(['modules.lessons', 'modules.assessments'])
            ->first();

        $this->assertNotNull($course, 'GenAI flagship course should be seeded.');
        $this->assertSame('published', $course->status);
        $this->assertSame('ai', $course->category_logo);
        $this->assertSame(3, $course->modules->count(), 'Course should have 3 modules.');

        foreach ($course->modules as $module) {
            $this->assertNotEmpty($module->media_url, "Module {$module->title} must have a video/media URL.");
            $this->assertNotEmpty($module->transcript, "Module {$module->title} must have an overview article / transcript.");
            $this->assertGreaterThanOrEqual(2, $module->lessons->count(), "Module {$module->title} must have at least 2 subtopics.");

            foreach ($module->lessons as $lesson) {
                $this->assertNotEmpty($lesson->content_url, "Lesson {$lesson->title} must have a content/video URL.");
                $this->assertNotEmpty($lesson->content, "Lesson {$lesson->title} must have article content for students to read.");
            }
        }
    }

    public function test_genai_course_has_mini_quizzes_for_each_module(): void
    {
        $this->seed(CourseSeeder::class);

        $course = Course::where('title', 'Kecerdasan Buatan Generatif & Kejuruteraan Prompt untuk Profesional')
            ->with('modules')
            ->firstOrFail();

        foreach ($course->modules as $module) {
            $miniQuizzes = $course->assessments()->where('module_id', $module->id)->get();
            $this->assertGreaterThanOrEqual(2, $miniQuizzes->count(), "Module {$module->title} must have mini-quiz assessments.");

            foreach ($miniQuizzes as $quiz) {
                $this->assertNotNull($quiz->module_id);
                $this->assertSame($module->id, $quiz->module_id);
                $this->assertNotEmpty($quiz->question);
                $this->assertNotEmpty($quiz->option_a);
                $this->assertNotEmpty($quiz->option_b);
                $this->assertContains($quiz->correct_option, ['a', 'b', 'c', 'd']);
            }
        }
    }

    public function test_genai_course_has_final_assessments_at_course_level(): void
    {
        $this->seed(CourseSeeder::class);

        $course = Course::where('title', 'Kecerdasan Buatan Generatif & Kejuruteraan Prompt untuk Profesional')->firstOrFail();

        $finalAssessments = $course->assessments()->whereNull('module_id')->get();
        $this->assertSame(5, $finalAssessments->count(), 'Course must have 5 summative final assessment questions.');

        foreach ($finalAssessments as $final) {
            $this->assertNull($final->module_id);
            $this->assertNotEmpty($final->question);
            $this->assertContains($final->correct_option, ['a', 'b', 'c', 'd']);
        }
    }

    public function test_learner_can_access_learning_page_with_course_modules_and_quizzes(): void
    {
        $this->seed(CourseSeeder::class);

        $course = Course::where('title', 'Kecerdasan Buatan Generatif & Kejuruteraan Prompt untuk Profesional')->firstOrFail();
        $learner = $this->learner();
        $learner->enrollments()->create(['course_id' => $course->id]);

        $response = $this->actingAs($learner)
            ->get(route('learner.course.learn', $course));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('design_v1/Learner/Course/Learn')
            ->has('course.modules', 3)
            ->has('course.assessments', 11) // 6 mini-quizzes (2 x 3 modules) + 5 final assessments
            ->where('stats.completed', 0)
            ->has('completedEnrollments', 0)
        );
    }

    public function test_learner_can_pass_final_assessment_and_unlock_certificate(): void
    {
        $this->seed(CourseSeeder::class);

        $course = Course::where('title', 'Kecerdasan Buatan Generatif & Kejuruteraan Prompt untuk Profesional')->firstOrFail();
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);
        foreach ($course->modules as $module) {
            ModuleCompletion::create(['user_id' => $learner->id, 'course_id' => $course->id, 'module_id' => $module->id]);
        }

        $finalAssessments = $course->assessments()->whereNull('module_id')->get();
        $answers = $finalAssessments->mapWithKeys(fn ($a) => [$a->id => $a->correct_option])->all();

        $response = $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [
                'answers' => $answers,
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('assessment_passed', true);
        $response->assertSessionHas('assessment_score', 100);

        $enrollment->refresh();
        $this->assertNotNull($enrollment->completed_at);
        $this->assertEquals(100, $enrollment->progress);

        // Certificate should now be accessible
        $certResponse = $this->actingAs($learner)
            ->get(route('learner.course.certificate', $course));
        $certResponse->assertOk();
    }

    public function test_learner_failing_final_assessment_cannot_unlock_certificate(): void
    {
        $this->seed(CourseSeeder::class);

        $course = Course::where('title', 'Kecerdasan Buatan Generatif & Kejuruteraan Prompt untuk Profesional')->firstOrFail();
        $learner = $this->learner();
        $enrollment = $learner->enrollments()->create(['course_id' => $course->id]);
        foreach ($course->modules as $module) {
            ModuleCompletion::create(['user_id' => $learner->id, 'course_id' => $course->id, 'module_id' => $module->id]);
        }

        $finalAssessments = $course->assessments()->whereNull('module_id')->get();
        // Answer every question with wrong answer
        $answers = $finalAssessments->mapWithKeys(fn ($a) => [$a->id => $a->correct_option === 'a' ? 'b' : 'a'])->all();

        $response = $this->actingAs($learner)
            ->post(route('learner.course.assess', $course), [
                'answers' => $answers,
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('assessment_passed', false);

        $enrollment->refresh();
        $this->assertNull($enrollment->completed_at);

        // Certificate route redirects or returns error if not completed
        $certResponse = $this->actingAs($learner)
            ->get(route('learner.course.certificate', $course));
        $certResponse->assertRedirect();
    }

    public function test_seeded_kssr_primary_mathematics_courses_exist_for_tahun_1_2_and_3(): void
    {
        $this->seed(CourseSeeder::class);

        // title => module count
        $expected = [
            'Matematik Tahun 1 KSSR: Nombor, Tambah & Tolak, Wang, Masa dan Bentuk' => 9,
            'Matematik Tahun 2 KSSR: Nombor Hingga 1 000, Empat Operasi, Pecahan & Ukuran' => 6,
            'Matematik Tahun 3 KSSR: Nombor Hingga 10 000, Operasi, Pecahan, Wang & Data' => 7,
        ];

        foreach ($expected as $title => $moduleCount) {
            $course = Course::where('title', $title)->with('modules.lessons')->first();
            $this->assertNotNull($course, "KSSR course '{$title}' should be seeded.");
            $this->assertSame('published', $course->status);
            $this->assertSame('free', $course->billing_type);
            $this->assertNotEmpty($course->bundle_url, "KSSR course '{$title}' should have a downloadable KPM textbook PDF URL.");
            $this->assertSame($moduleCount, $course->modules->count(), "KSSR course '{$title}' should have {$moduleCount} modules.");

            $finalQuestions = $course->assessments()->whereNull('module_id')->get();
            $this->assertSame(5, $finalQuestions->count(), "KSSR course '{$title}' should have 5 final assessment questions.");
        }
    }

    public function test_reseeding_upgrades_an_old_kssr_course_in_place(): void
    {
        $oldTitle = 'Matematik Tahun 2 KSSR (Jilid 2): Pecahan, Wang, Masa, Ukuran & Bentuk';
        $course = Course::factory()->create(['title' => $oldTitle]);
        $module = $course->modules()->create([
            'title' => 'Unit 3 & 4 - Pecahan, Perpuluhan & Wang Hingga RM100',
            'order' => 1,
            'content_type' => 'link',
        ]);

        $this->seed(CourseSeeder::class);
        $this->seed(CourseSeeder::class);

        $this->assertDatabaseMissing('courses', ['title' => $oldTitle]);
        $this->assertStringStartsWith('Matematik Tahun 2 KSSR: Nombor', $course->fresh()->title);
        $this->assertSame(6, $course->modules()->count());
        $this->assertSame(4, $module->fresh()->order, 'The new units come first; the old module keeps its id.');
        $this->assertSame(5, $course->assessments()->whereNull('module_id')->count());
    }

    public function test_seeding_replaces_the_capm_placeholder_and_keeps_later_final_question_edits(): void
    {
        $course = Course::factory()->create(['title' => CourseSeeder::CAPM_TITLE]);
        $module = $course->modules()->create(['title' => 'Modul 1: Kerangka', 'order' => 1, 'content_type' => 'link', 'media_url' => 'https://example.com/old']);
        $placeholder = $course->assessments()->create([
            'question' => 'Mengikut panduan PMBOK® terkini, apakah perbezaan utama?',
            'option_a' => 'A', 'option_b' => 'B', 'option_c' => 'C', 'option_d' => 'D', 'correct_option' => 'b',
        ]);

        $this->seed(CourseSeeder::class);

        $this->assertSame(5, $course->modules()->count());
        $this->assertStringStartsWith('Domain 1:', $module->fresh()->title);
        $this->assertNull($module->fresh()->media_url);
        $this->assertSame(10, $module->lessons()->count());
        $this->assertModelMissing($placeholder);
        $this->assertSame(10, $course->assessments()->whereNull('module_id')->count());
        $this->assertSame(52, $course->assessments()->whereNotNull('module_id')->count());

        $edited = $course->assessments()->whereNull('module_id')->first();
        $edited->update(['question' => 'Edited by the instructor']);
        $this->seed(CourseSeeder::class);

        $this->assertSame('Edited by the instructor', $edited->fresh()->question);
        $this->assertSame(10, $course->assessments()->whereNull('module_id')->count());
    }

    public function test_seeded_tingkatan_5_courses_have_eight_chapters_with_quizzes(): void
    {
        $this->seed(CourseSeeder::class);

        foreach ([CourseSeeder::KSSM_F5_TITLE, CourseSeeder::KSSM_ADD_F5_TITLE] as $title) {
            $course = Course::where('title', $title)->with('modules')->firstOrFail();

            $this->assertSame('school', $course->course_mode);
            $this->assertSame(8, $course->modules->count());
            foreach ($course->modules as $module) {
                $this->assertSame(3, $course->assessments()->where('module_id', $module->id)->count(), $module->title);
            }
        }
    }
}
