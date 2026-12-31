<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CapmTopicNamesTest extends TestCase
{
    use RefreshDatabase;

    public function test_existing_capm_text_says_topic_unless_an_instructor_edited_it(): void
    {
        $course = Course::factory()->create();
        $seeded = $course->modules()->create(['title' => 'Domain 2: Predictive, Plan-Based Methodologies', 'order' => 1, 'content_type' => 'link']);
        $edited = $course->modules()->create(['title' => 'Domain 3: My own title', 'order' => 2, 'content_type' => 'link']);
        $lesson = Lesson::create([
            'module_id' => $seeded->id,
            'title' => 'Study plan',
            'type' => 'text',
            'order' => 1,
            'content' => "My own first line.\n**Weeks 1 to 4**: study one domain a week and write your own notes.\nIt has seven performance domains.",
        ]);

        $migration = require glob(database_path('migrations/*_rename_capm_domains_to_topics.php'))[0];
        $migration->up();

        $this->assertSame('Topic 2: Predictive, Plan-Based Methodologies', $seeded->fresh()->title);
        $this->assertSame('Domain 3: My own title', $edited->fresh()->title);
        $this->assertSame(
            "My own first line.\n**Weeks 1 to 4**: study one topic a week and write your own notes.\nIt has seven performance domains.",
            $lesson->fresh()->content,
        );
    }
}
