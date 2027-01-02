import { ownerKey } from '../data/journeyStore.js';

/** Saved courses per person: { [ownerKey]: [courseId] }. Older versions kept one list for the whole phone. */
export function readSavedCourses(stored, email, cleanIds) {
  const byOwner = Array.isArray(stored) ? { [ownerKey(email)]: stored } : stored || {};
  return Object.fromEntries(Object.entries(byOwner).map(([owner, ids]) => [owner, cleanIds(ids)]));
}

/** What a guest saved goes to the person who signs in, like guest progress. */
export function moveGuestSaved(byOwner, email) {
  const { guest, ...rest } = byOwner;
  if (!guest) return byOwner;
  const owner = ownerKey(email);
  return { ...rest, [owner]: Array.from(new Set([...guest, ...(rest[owner] || [])])) };
}
