import { initialState, isValidState, migrate } from "./engine.js";

export const KEY = "little-leaves";

export function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw === null) return { state: initialState(), problem: null };
    const state = migrate(JSON.parse(raw));
    if (isValidState(state)) return { state, problem: null };
  } catch { /* storage blocked or text damaged */ }
  try { if (raw !== null) localStorage.setItem(`${KEY}-damaged`, raw); } catch { /* ignore */ }
  return { state: initialState(), problem: "Saved progress did not load. Restore a backup file in Settings." };
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
