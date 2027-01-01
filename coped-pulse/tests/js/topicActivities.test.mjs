import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAPM_LABS } from '../../resources/js/Utils/capmLabs.js';
import { SCHOOL_ACTIVITIES } from '../../resources/js/Utils/schoolActivities.js';

const config = readFileSync(new URL('../../config/topic_activities.php', import.meta.url), 'utf8');
const keys = [...config.matchAll(/=> '([^']+)'/g)].map(([, key]) => key);

test('every topic in the config has an activity', () => {
    assert.ok(keys.length > 0);
    assert.deepEqual(keys.filter((key) => !CAPM_LABS[key] && !SCHOOL_ACTIVITIES[key]), []);
});

test('every activity belongs to a topic', () => {
    assert.deepEqual([...Object.keys(CAPM_LABS), ...Object.keys(SCHOOL_ACTIVITIES)].filter((key) => !keys.includes(key)), []);
});
