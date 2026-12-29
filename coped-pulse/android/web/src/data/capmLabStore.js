import { useSyncExternalStore } from 'react';
import { CAPM_LABS, isLabSolved } from './capmLabs';
import { ownerKey } from './journeyStore';

/** { [ownerKey]: { [moduleId]: { answers, completed } } }, so learners who share a phone keep separate results. */
const STORE_KEY = 'coped_pulse_capm_labs_v1';
const EMPTY = { answers: {}, completed: false };

function read() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

let state = read();
const listeners = new Set();

function commit(next) {
  state = next;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage is full or blocked: the lab still works until the app closes.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useCapmLab(email, moduleId) {
  return useSyncExternalStore(subscribe, () => state[ownerKey(email)]?.[moduleId] || EMPTY);
}

function save(email, moduleId, answers) {
  const owner = ownerKey(email);
  const completed = Boolean(state[owner]?.[moduleId]?.completed) || isLabSolved(CAPM_LABS[moduleId], answers);
  commit({ ...state, [owner]: { ...state[owner], [moduleId]: { answers, completed } } });
}

export function answerCapmLab(email, moduleId, itemId, answer) {
  save(email, moduleId, { ...state[ownerKey(email)]?.[moduleId]?.answers, [itemId]: answer });
}

/** Clears the answers. A lab that was completed once stays completed. */
export function resetCapmLab(email, moduleId) {
  save(email, moduleId, {});
}

/** "Start over" for a guest: forgets their labs in these modules, finished ones too. */
export function clearGuestCapmLabs(moduleIds) {
  if (!state.guest) return;
  commit({ ...state, guest: Object.fromEntries(Object.entries(state.guest).filter(([id]) => !moduleIds.includes(id))) });
}

/** Moves a guest's labs to their new account. The account's own result wins, but "completed" is never lost. */
export function mergeGuestCapmLabs(email) {
  const owner = ownerKey(email);
  const { guest, ...rest } = state;
  if (!guest || owner === 'guest') return;
  const merged = { ...guest, ...rest[owner] };
  for (const [moduleId, lab] of Object.entries(guest)) {
    if (lab.completed) merged[moduleId] = { ...merged[moduleId], completed: true };
  }
  commit({ ...rest, [owner]: merged });
}
