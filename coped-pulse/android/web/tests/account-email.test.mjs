import test from 'node:test';
import assert from 'node:assert/strict';
import { ownerKey } from '../src/data/journeyStore.js';
import { moveAccountEmail } from '../src/utils/accountEmail.js';
import { hashPassword, verifyAccountPassword } from '../src/utils/passwordHash.js';

const ACCOUNTS = 'coped_pulse_accounts_v2';
const PROFILE = 'coped_pulse_profile_v2';

/** In-memory localStorage; `failOn` makes saving one key fail once, like a full device. */
function useStorage(data, failOn = null) {
  const saved = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, JSON.stringify(value)]));
  globalThis.localStorage = {
    get length() { return Object.keys(saved).length; },
    key: (i) => Object.keys(saved)[i],
    getItem: (key) => saved[key] ?? null,
    setItem: (key, value) => {
      if (key === failOn) { failOn = null; throw new Error('full'); }
      saved[key] = value;
    },
  };
  return (key) => JSON.parse(saved[key]);
}
const move = (from, to, profile) => moveAccountEmail({ accountsKey: ACCOUNTS, profileKey: PROFILE, from, to, profile });

test('the new email signs in with the same password and keeps the learner’s data', async () => {
  const read = useStorage({
    [ACCOUNTS]: [{ email: 'Old@b.c', passwordHash: await hashPassword('old@b.c', 'secret1') }, { email: 'x-old@b.c' }],
    [PROFILE]: { name: 'Ali', email: 'Old@b.c' },
    coped_pulse_journey_v1: {
      [ownerKey('new@b.c')]: { leftover: true },
      [ownerKey('old@b.c')]: { courses: { a: 1 } },
      [ownerKey('x-old@b.c')]: { courses: {} },
    },
    coped_pulse_user_sessions_v2: { 'old@b.c': { learnerState: { enrolledIds: ['web-20'] } } },
    coped_pulse_assignments_v1: { submissions: [{ userEmail: 'Old@b.c', text: 'mail old@b.c please' }, { userEmail: 'x-old@b.c' }] },
  });

  assert.equal(move('Old@b.c', 'new@b.c', { name: 'Ali Baru' }), true);

  const [account, other] = read(ACCOUNTS);
  assert.equal(account.email, 'new@b.c');
  assert.equal(await verifyAccountPassword(account, 'secret1'), true);
  assert.equal(await verifyAccountPassword(account, 'wrong'), false);
  assert.equal(other.email, 'x-old@b.c');
  assert.deepEqual(read(PROFILE), { name: 'Ali Baru', email: 'new@b.c' });
  assert.deepEqual(read('coped_pulse_journey_v1'), {
    [ownerKey('new@b.c')]: { courses: { a: 1 } },
    [ownerKey('x-old@b.c')]: { courses: {} },
  });
  assert.deepEqual(read('coped_pulse_user_sessions_v2'), { 'new@b.c': { learnerState: { enrolledIds: ['web-20'] } } });
  assert.deepEqual(read('coped_pulse_assignments_v1').submissions, [
    { userEmail: 'new@b.c', text: 'mail old@b.c please' },
    { userEmail: 'x-old@b.c' },
  ]);
});

test('someone else taking over the old email does not break the first password', async () => {
  const read = useStorage({
    [ACCOUNTS]: [
      { email: 'b@b.c', passwordSalt: 'a@b.c', passwordHash: await hashPassword('a@b.c', 'first11') },
      { email: 'a@b.c', passwordHash: await hashPassword('a@b.c', 'second2') },
    ],
  });

  move('a@b.c', 'c@b.c');

  const [first, second] = read(ACCOUNTS);
  assert.equal(await verifyAccountPassword(first, 'first11'), true);
  assert.equal(second.email, 'c@b.c');
  assert.equal(await verifyAccountPassword(second, 'second2'), true);
});

test('when saving fails, nothing changes', () => {
  const data = { [ACCOUNTS]: [{ email: 'old@b.c' }], [PROFILE]: { email: 'old@b.c' } };
  const read = useStorage(data, PROFILE);

  assert.equal(move('old@b.c', 'new@b.c'), false);
  assert.deepEqual({ [ACCOUNTS]: read(ACCOUNTS), [PROFILE]: read(PROFILE) }, data);
});
