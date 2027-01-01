<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Module;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class TopicActivityTest extends TestCase
{
    use RefreshDatabase;

    private const CAPM_TOPIC = 'Topic 1: Project Management Fundamentals & Core Concepts';

    public function test_a_topic_gets_its_activity_by_title_and_keeps_it_after_a_rename(): void
    {
        $course = Course::factory()->create();
        $module = $course->modules()->create(['title' => self::CAPM_TOPIC, 'order' => 1]);
        $other = $course->modules()->create(['title' => 'My own topic', 'order' => 2]);

        $module->update(['title' => 'Renamed']);

        $this->assertSame('m-capm-1', $module->fresh()->activity_key);
        $this->assertNull($other->fresh()->activity_key);
    }

    public function test_every_seeded_topic_in_the_config_has_its_activity_switched_on(): void
    {
        $this->seed(DatabaseSeeder::class);

        $modules = Module::whereNotNull('activity_key')->get();

        $this->assertEqualsCanonicalizing(array_values(config('topic_activities')), $modules->pluck('activity_key')->all());
        $this->assertSame([], $modules->whereStrict('interactive_modes', [])->pluck('title')->all());
    }

    public function test_the_migration_links_existing_topics_and_respects_activities_an_instructor_turned_off(): void
    {
        $course = Course::factory()->create();
        $capm = $course->modules()->create(['title' => self::CAPM_TOPIC, 'order' => 1, 'interactive_modes' => []]);
        $school = $course->modules()->create(['title' => 'Bab 1: Nombor Nisbah', 'order' => 2, 'interactive_modes' => []]);
        $migration = require database_path('migrations/2027_01_01_100000_add_activity_key_to_modules_table.php');

        $migration->down();
        $this->assertFalse(Schema::hasColumn('modules', 'activity_key'));
        $migration->up();

        $this->assertSame('m-capm-1', $capm->fresh()->activity_key);
        $this->assertNull($capm->fresh()->interactive_modes);
        $this->assertNotNull($school->fresh()->activity_key);
        $this->assertSame([], $school->fresh()->interactive_modes);
    }
}
