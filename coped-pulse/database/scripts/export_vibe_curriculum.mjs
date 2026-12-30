/**
 * Rebuilds database/seeders/vibe_curriculum.json from the Android app's Vibe Coding course (web-25).
 * Run it again whenever the app lessons change, then reseed with VibeCodingCourseSeeder:
 *   node database/scripts/export_vibe_curriculum.mjs <path to android/web/src>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const appSrc = resolve(process.argv[2] ?? 'android/web/src');
const data = JSON.parse(readFileSync(`${appSrc}/data/webCourses.json`, 'utf8'));
const course = (Array.isArray(data) ? data : data.courses).find((c) => c.id === 'web-25');
const { VIBE_LABS } = await import(pathToFileURL(`${appSrc}/data/vibeLabs.js`));

// [CHECK] marks steps nobody has tried yet. The app keeps them; the website shows one test-version note instead.
const clean = (text) => text.replace(/[ \t]*\[CHECK\]/g, '');
const minutes = (duration) => parseInt(duration, 10);
const bullets = (lines) => lines.map((line) => `- ${line}`).join('\n');

const question = (q) => ({
    question: q.question,
    options: q.options.map((o) => o.text),
    correct: q.correctKey,
});

/** The app's Lab screen as one reading lesson, because the website has no Lab. */
const labLesson = (module) => {
    const { parts } = VIBE_LABS[module.id];
    const task = parts.find((p) => p.kind === 'task');
    const versions = parts.find((p) => p.id === 'vibeVersions');

    const sections = [`### Copy this prompt\n\n${task.prompt}`, `### Check your work\n\n${bullets(task.done)}`];
    if (versions) {
        const activity = versions.items.map((item) => `**${item.text}**\n\n${bullets(item.options)}\n\nAnswer: **${item.answer}** ${item.why}`);
        sections.push(`### Versions activity\n\n${activity.join('\n\n')}`);
    }
    sections.push(`### Remember\n\n${bullets(module.takeaways)}`);

    return { title: 'Lab', type: 'text', url: null, minutes: 10, content: sections.join('\n\n') };
};

const curriculum = {
    title: course.title,
    description: course.shortDesc,
    academic_year: course.academicYear,
    modules: course.syllabusModules.map((module) => ({
        title: module.title,
        description: module.desc,
        takeaways: module.takeaways,
        lessons: [
            ...module.lessons.map((lesson) => ({
                title: lesson.title,
                type: lesson.contentType === 'video' ? 'video' : 'text',
                url: lesson.contentUrl || null,
                minutes: minutes(lesson.duration),
                content: clean(lesson.content),
            })),
            labLesson(module),
        ],
        quiz: module.quizzes.map(question),
    })),
    final: course.finalAssessments.map(question),
};

const json = JSON.stringify(curriculum, null, 4);
if (json.includes('[CHECK]')) throw new Error('A [CHECK] mark is left in the website copy.');
writeFileSync(new URL('../seeders/vibe_curriculum.json', import.meta.url), `${json}\n`);
console.log(curriculum.modules.map((m) => `${m.title}: ${m.lessons.length} lessons, ${m.quiz.length} questions`).join('\n'));
