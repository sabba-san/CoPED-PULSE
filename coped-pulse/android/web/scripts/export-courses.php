<?php

/*
 * Rebuild the school courses in android/web/src/data/webCourses.json from the seeder curriculum files,
 * so the website and the app teach the same thing. Only courses with an 'app' key are written.
 * Existing lesson and question IDs are reused by position. Safe to run again.
 *
 * Run from coped-pulse/:
 *   php android/web/scripts/export-courses.php
 */

use Database\Seeders\CourseSeeder;

require __DIR__.'/../../../vendor/autoload.php';

$path = __DIR__.'/../src/data/webCourses.json';
$courses = json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
$byId = array_column($courses, null, 'id');

$nextId = function (string $prefix) use ($courses): Closure {
    preg_match_all('/"id":"'.$prefix.'-(\d+)"/', json_encode($courses), $m);
    $max = max(array_map('intval', $m[1]));

    return function () use (&$max, $prefix): string {
        return $prefix.'-'.(++$max);
    };
};
$newLesson = $nextId('l');
$newQuestion = $nextId('q');

$questions = fn (array $defs, array $old): array => array_map(function (array $q, int $i) use ($old, $newQuestion): array {
    [$text, $options, $key] = $q;
    $entry = [
        'id' => $old[$i]['id'] ?? $newQuestion(),
        'question' => $text,
        'options' => array_map(fn (string $k, string $t) => ['key' => $k, 'text' => $t], ['a', 'b', 'c', 'd'], $options),
        'correctKey' => $key,
        'correctText' => $options[ord($key) - 97],
    ];

    return isset($q[3]) ? $entry + ['conceptHint' => $q[3]] : $entry;
}, $defs, array_keys($defs));

foreach (CourseSeeder::schoolCurriculum() as $def) {
    if (! isset($def['app'])) {
        continue;
    }
    $app = $def['app'];
    // A new course starts from the Tingkatan 4 card settings; $app overrides what differs.
    $course = $byId[$app['id']] ?? array_replace($byId['web-23'], ['syllabusModules' => [], 'finalAssessments' => [], 'nodes' => [], 'baseReviews' => []]);
    $oldModules = array_column($course['syllabusModules'], null, 'id');
    $oldNodes = array_column($course['nodes'], null, 'id');

    $modules = [];
    foreach ($def['chapters'] as $i => $chapter) {
        $id = "m-{$chapter['id']}";
        $old = $oldModules[$id] ?? [];
        $video = 'https://www.youtube.com/watch?v='.$chapter['v'];
        $lessons = CourseSeeder::chapterLessons($i + 1, $chapter, $chapter['pdf'] ?? $def['pdf']);
        $modules[] = [
            'id' => $id,
            'dbId' => $chapter['id'],
            'order' => $i + 1,
            'title' => $chapter['title'],
            'desc' => $chapter['sub'],
            'duration' => $old['duration'] ?? '25 min',
            'lessonsCount' => count($lessons),
            'videoUrl' => $video,
            'mediaUrl' => $video,
            'transcript' => CourseSeeder::chapterNotes($chapter),
            'interactiveKind' => $old['interactiveKind'] ?? $app['interactiveKind'] ?? $course['interactiveKind'],
            'lessons' => array_map(fn (array $lesson, int $n) => [
                'id' => $old['lessons'][$n]['id'] ?? $newLesson(),
                'title' => $lesson['title'],
                'contentType' => ['video' => 'video', 'text' => 'article', 'pdf' => 'textbook_summary'][$lesson['type']],
                'contentUrl' => $lesson['type'] === 'pdf' ? '' : (string) $lesson['url'],
                'bookRef' => $lesson['type'] === 'pdf' ? basename($lesson['url']) : '',
                'content' => $lesson['content'],
                'transcript' => $lesson['title'],
                'duration' => $old['lessons'][$n]['duration'] ?? '8 min',
            ], $lessons, array_keys($lessons)),
            'quizzes' => $questions($chapter['quiz'], $old['quizzes'] ?? []),
        ];
    }

    $titles = array_column($modules, 'title');
    $hours = array_sum(array_map(fn (array $m) => (int) $m['duration'], $modules)) / 60;
    $course = array_replace($course, $app, [
        'title' => $def['title'],
        'duration' => round($hours, 1).' hrs',
        'academicYear' => $def['academic_year'],
        'certTitle' => $def['cert_title'],
        'shortDesc' => $def['description'],
        'outcomes' => array_slice(array_column($modules, 'desc'), 0, 4),
        'unitCode' => 'Modul 1 · '.($app['courseCode'] ?? $course['courseCode']),
        'unitTitle' => $titles[0],
        'syllabusModules' => $modules,
        'finalAssessments' => $questions($def['final'], $course['finalAssessments']),
        'nodes' => array_map(fn (array $m, int $n) => array_replace(
            ['id' => $m['id'], 'moduleIndex' => $n, 'label' => $m['title'], 'duration' => $m['duration'], 'stage' => 0, 'xp' => 40, 'kind' => 'concept'],
            array_intersect_key($oldNodes[$m['id']] ?? [], ['xp' => 1, 'kind' => 1]),
        ), $modules, array_keys($modules)),
    ]);
    $course['keywords'] = mb_strtolower(implode(' ', [$course['title'], $course['shortDesc'], $course['topic'], $course['badgeCode'], $course['courseCode'], ...$titles]));
    $course['totalQuizzes'] = count($course['finalAssessments']) + array_sum(array_map(fn (array $m) => count($m['quizzes']), $modules));
    $byId[$app['id']] = $course;
}

$json = json_encode(array_values($byId), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
// The file uses two-space indentation; PHP writes four.
file_put_contents($path, preg_replace_callback('/^ +/m', fn (array $m) => str_repeat(' ', intdiv(strlen($m[0]), 2)), $json)."\n");
echo count($byId)." courses written\n";
